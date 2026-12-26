"""
Offline unit tests for test-owned database cleanup helpers and prediction instrumentation.
Uses lightweight model doubles and mocked sessions — zero PostgreSQL connections,
zero backend.db.database imports, and zero TEST_DATABASE_URL required.
"""

import sys
from unittest.mock import MagicMock
import pytest

from backend.tests.cleanup_helpers import cleanup_test_records


@pytest.fixture(autouse=True)
def block_real_postgres_connections(monkeypatch):
    import psycopg2

    def fail_connect(*args, **kwargs):
        raise AssertionError("Offline cleanup tests must never connect to PostgreSQL!")

    monkeypatch.setattr(psycopg2, "connect", fail_connect)


class _ColumnStub:
    def __init__(self, name: str):
        self.name = name

    def in_(self, values):
        return (self.name, list(values))


class FakePredictionModel:
    customer_id = _ColumnStub("customer_id")


class FakeCustomerModel:
    customer_id = _ColumnStub("customer_id")

    def __init__(self, customer_id: str):
        self.customer_id = customer_id


class FakeUserModel:
    username = _ColumnStub("username")
    email = _ColumnStub("email")


class FakeTableStore:
    """In-memory mock store tracking deletions and preserving unrelated records."""

    def __init__(self):
        self.delete_order = []
        self.predictions = [
            {"id": 1, "customer_id": "EXISTING-CUST-1"},
            {"id": 2, "customer_id": "TEST-CUST-1"},
            {"id": 3, "customer_id": "TEST-CUST-1"},
        ]
        self.customers = [
            {"customer_id": "EXISTING-CUST-1"},
            {"customer_id": "TEST-CUST-1"},
        ]
        self.users = [
            {"username": "existing_admin", "email": "admin@retentionai.internal"},
            {"username": "test_analyst_p5", "email": "test.analyst.p5@retentionai.internal"},
        ]


class FakeQuery:
    def __init__(self, store: FakeTableStore, model):
        self.store = store
        self.model = model
        self._col = None
        self._ids = []

    def filter(self, criterion):
        self._col, self._ids = criterion
        return self

    def delete(self, synchronize_session=False):
        self.store.delete_order.append((self.model, self._col, list(self._ids)))
        if self.model is FakePredictionModel:
            before = len(self.store.predictions)
            self.store.predictions = [
                p for p in self.store.predictions if p["customer_id"] not in self._ids
            ]
            return before - len(self.store.predictions)
        if self.model is FakeCustomerModel:
            before = len(self.store.customers)
            self.store.customers = [
                c for c in self.store.customers if c["customer_id"] not in self._ids
            ]
            return before - len(self.store.customers)
        if self.model is FakeUserModel:
            before = len(self.store.users)
            self.store.users = [
                u for u in self.store.users if u[self._col] not in self._ids
            ]
            return before - len(self.store.users)
        return 0


class FakeSession:
    def __init__(self, store: FakeTableStore):
        self.store = store
        self.committed = 0
        self.rolled_back = 0

    def query(self, model):
        return FakeQuery(self.store, model)

    def commit(self):
        self.committed += 1

    def rollback(self):
        self.rolled_back += 1


def _run_cleanup(db, **kwargs):
    return cleanup_test_records(
        db,
        prediction_model=FakePredictionModel,
        customer_model=FakeCustomerModel,
        user_model=FakeUserModel,
        **kwargs,
    )


def test_offline_isolation_does_not_import_database_engine():
    assert "backend.db.database" not in sys.modules


def test_cleanup_deletes_only_owned_records_in_fk_order():
    store = FakeTableStore()
    db = FakeSession(store)

    _run_cleanup(
        db,
        customer_ids=["TEST-CUST-1"],
        usernames=["test_analyst_p5"],
        emails=["test.analyst.p5@retentionai.internal"],
        commit=True,
    )

    models_deleted = [m for m, _, _ in store.delete_order]
    assert models_deleted.index(FakePredictionModel) < models_deleted.index(FakeCustomerModel)
    assert store.predictions == [{"id": 1, "customer_id": "EXISTING-CUST-1"}]
    assert store.customers == [{"customer_id": "EXISTING-CUST-1"}]
    assert store.users == [{"username": "existing_admin", "email": "admin@retentionai.internal"}]
    assert db.committed == 1


def test_cleanup_is_idempotent_when_repeated():
    store = FakeTableStore()
    db = FakeSession(store)

    _run_cleanup(db, customer_ids=["TEST-CUST-1"], usernames=["test_analyst_p5"], commit=True)
    _run_cleanup(db, customer_ids=["TEST-CUST-1"], usernames=["test_analyst_p5"], commit=True)

    assert store.customers == [{"customer_id": "EXISTING-CUST-1"}]
    assert store.users == [{"username": "existing_admin", "email": "admin@retentionai.internal"}]


def test_cleanup_noop_when_no_owned_ids():
    db = MagicMock()
    _run_cleanup(db)
    db.query.assert_not_called()
    db.commit.assert_not_called()


def test_cleanup_default_commit_false_leaves_transaction_to_caller():
    store = FakeTableStore()
    db = FakeSession(store)

    _run_cleanup(db, customer_ids=["TEST-CUST-1"])

    assert store.customers == [{"customer_id": "EXISTING-CUST-1"}]
    assert db.committed == 0
    assert db.rolled_back == 0


def test_cleanup_reraises_errors_and_rolls_back_only_when_commit_true():
    db = MagicMock()
    db.query.side_effect = RuntimeError("Simulated DB delete failure")

    with pytest.raises(RuntimeError, match="Simulated DB delete failure"):
        _run_cleanup(db, customer_ids=["TEST-CUST-1"], commit=False)
    db.rollback.assert_not_called()

    with pytest.raises(RuntimeError, match="Simulated DB delete failure"):
        _run_cleanup(db, customer_ids=["TEST-CUST-1"], commit=True)
    db.rollback.assert_called_once()


def test_monkeypatch_context_restores_only_target_patch_and_preserves_unrelated_patches(monkeypatch):
    class TargetSession:
        added = []

        def add(self, obj):
            self.added.append(obj)

    monkeypatch.setenv("UNRELATED_TEST_VAR", "keep_me")
    captured = []
    orig_add = TargetSession.add

    def tracking_add(self, obj):
        if isinstance(obj, FakeCustomerModel):
            captured.append(obj.customer_id)
        return orig_add(self, obj)

    with pytest.raises(AssertionError):
        with monkeypatch.context() as mp:
            mp.setattr(TargetSession, "add", tracking_add)
            sess = TargetSession()
            sess.add(FakeCustomerModel("PRED-123"))
            sess.add("unrelated_object")
            assert False, "Simulated assertion failure"

    import os
    assert captured == ["PRED-123"]
    assert TargetSession.add is orig_add
    assert os.environ.get("UNRELATED_TEST_VAR") == "keep_me"
