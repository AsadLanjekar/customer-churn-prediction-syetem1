"""
Unit tests for centralized database safety, import isolation, and environment precedence.
Runs completely offline without TEST_DATABASE_URL, DATABASE_URL, or PostgreSQL connections.
"""

import os
import subprocess
import sys
from unittest.mock import MagicMock
import pytest

from backend.db.safety import (
    get_allowed_database_name,
    get_environment,
    is_protected_database_name,
    resolve_database_url,
    validate_database_url,
    verify_active_database_connection,
    verify_dbapi_connection,
)


@pytest.fixture(autouse=True)
def block_real_postgres_connections(monkeypatch):
    """Instrument psycopg2.connect and sqlalchemy.create_engine to prove zero DB connections."""
    import psycopg2
    import sqlalchemy

    def fail_connect(*args, **kwargs):
        raise AssertionError("Offline safety unit tests must never attempt a PostgreSQL connection!")

    monkeypatch.setattr(psycopg2, "connect", fail_connect)
    monkeypatch.setattr(sqlalchemy, "create_engine", fail_connect)


def test_import_isolation_does_not_initialize_engine_or_require_urls():
    """Importing backend.db.safety in a clean interpreter without DB URLs must not import backend.db.database or create an engine."""
    clean_env = {k: v for k, v in os.environ.items() if k not in ("DATABASE_URL", "TEST_DATABASE_URL")}
    clean_env["ENVIRONMENT"] = "testing"
    proc = subprocess.run(
        [
            sys.executable,
            "-c",
            (
                "import sys; "
                "import backend.db.safety as s; "
                "assert 'backend.db.database' not in sys.modules; "
                "assert s.is_protected_database_name('knowrisk') is True"
            ),
        ],
        env=clean_env,
        capture_output=True,
        text=True,
    )
    assert proc.returncode == 0, proc.stderr


def test_missing_database_url_fails_closed(monkeypatch, tmp_path):
    monkeypatch.setenv("ENVIRONMENT", "development")
    monkeypatch.delenv("DATABASE_URL", raising=False)
    empty_env = tmp_path / ".env"
    empty_env.write_text("", encoding="utf-8")
    with pytest.raises(RuntimeError, match="DATABASE_URL is not configured"):
        resolve_database_url(env_paths=[empty_env])


def test_missing_test_database_url_fails_closed_without_fallback(monkeypatch):
    monkeypatch.setenv("ENVIRONMENT", "testing")
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg2://user:secret@localhost:5432/retentionai")
    monkeypatch.delenv("TEST_DATABASE_URL", raising=False)
    with pytest.raises(RuntimeError, match="requires an explicit TEST_DATABASE_URL"):
        resolve_database_url()


def test_malformed_database_url_rejected():
    with pytest.raises(RuntimeError, match="Malformed database connection URL"):
        validate_database_url("not-a-valid-url", allowed_db_name="retentionai", environment="development")


@pytest.mark.parametrize("db_name", [
    "postgres",
    "template0",
    "template1",
    "knowrisk",
    "Postgres",
    "TEMPLATE0",
    "Template1",
    "KnowRisk",
    "KNOWRISK",
    "knowrisk_dev",
    "my_knowrisk_db",
])
def test_protected_database_names_and_case_variations_rejected(db_name):
    assert is_protected_database_name(db_name) is True
    url = f"postgresql+psycopg2://user:secret@localhost:5432/{db_name}"
    with pytest.raises(RuntimeError, match="CRITICAL ISOLATION VIOLATION"):
        validate_database_url(url, allowed_db_name="retentionai", environment="development")
    with pytest.raises(RuntimeError, match="CRITICAL ISOLATION VIOLATION"):
        validate_database_url(url, environment="testing")


@pytest.mark.parametrize("bad_dev_db", ["other_db", "retentionai_prod", "retentionai2"])
def test_unexpected_development_database_name_rejected(bad_dev_db):
    url = f"postgresql+psycopg2://user:secret@localhost:5432/{bad_dev_db}"
    with pytest.raises(RuntimeError, match="CRITICAL ISOLATION ERROR"):
        validate_database_url(url, allowed_db_name="retentionai", environment="development")


def test_testing_ignores_allowed_database_name_custom_override(monkeypatch):
    """Testing mode with ALLOWED_DATABASE_NAME=custom_shared_db and matching custom URL must fail."""
    monkeypatch.setenv("ENVIRONMENT", "testing")
    monkeypatch.setenv("ALLOWED_DATABASE_NAME", "custom_shared_db")
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.setenv("TEST_DATABASE_URL", "postgresql+psycopg2://user:secret@localhost:5432/custom_shared_db")
    assert get_allowed_database_name("testing") == "retentionai_test"
    with pytest.raises(RuntimeError, match="CRITICAL ISOLATION ERROR"):
        resolve_database_url()


def test_testing_rejects_allowed_database_name_retentionai(monkeypatch):
    """Testing mode with ALLOWED_DATABASE_NAME=retentionai must fail."""
    monkeypatch.setenv("ENVIRONMENT", "testing")
    monkeypatch.setenv("ALLOWED_DATABASE_NAME", "retentionai")
    monkeypatch.setenv("TEST_DATABASE_URL", "postgresql+psycopg2://user:secret@localhost:5432/retentionai")
    with pytest.raises(RuntimeError, match="CRITICAL ISOLATION VIOLATION"):
        resolve_database_url()


def test_testing_without_database_url_rejects_arbitrary_test_url(monkeypatch):
    """Testing mode without DATABASE_URL but with an arbitrary test URL must fail."""
    monkeypatch.setenv("ENVIRONMENT", "testing")
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.setenv("TEST_DATABASE_URL", "postgresql+psycopg2://user:secret@localhost:5432/arbitrary_db")
    with pytest.raises(RuntimeError, match="CRITICAL ISOLATION ERROR"):
        resolve_database_url()


def test_testing_accepts_exact_retentionai_test(monkeypatch):
    monkeypatch.setenv("ENVIRONMENT", "testing")
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg2://user:secret@localhost:5432/retentionai")
    monkeypatch.setenv("TEST_DATABASE_URL", "postgresql+psycopg2://user:secret@localhost:5432/retentionai_test")
    url, expected_db, env = resolve_database_url()
    assert env == "testing"
    assert expected_db == "retentionai_test"
    assert url.endswith("/retentionai_test")


def test_testing_rejects_retentionai_even_when_all_vars_manipulated(monkeypatch):
    monkeypatch.setenv("ENVIRONMENT", "testing")
    monkeypatch.setenv("ALLOWED_DATABASE_NAME", "retentionai")
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg2://user:secret@localhost:5432/other_dev")
    monkeypatch.setenv("TEST_DATABASE_URL", "postgresql+psycopg2://user:secret@localhost:5432/retentionai")
    with pytest.raises(RuntimeError, match="CRITICAL ISOLATION VIOLATION"):
        resolve_database_url()


def test_env_precedence_testing_in_dotenv_without_process_env(monkeypatch, tmp_path):
    """ENVIRONMENT=testing in a temporary .env resolves testing mode and requires TEST_DATABASE_URL."""
    monkeypatch.delenv("ENVIRONMENT", raising=False)
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.delenv("TEST_DATABASE_URL", raising=False)
    env_file = tmp_path / ".env"
    env_file.write_text(
        "ENVIRONMENT=testing\n"
        "DATABASE_URL=postgresql+psycopg2://user:secret@localhost:5432/retentionai\n"
        "TEST_DATABASE_URL=postgresql+psycopg2://user:secret@localhost:5432/retentionai_test\n",
        encoding="utf-8",
    )
    url, expected_db, env = resolve_database_url(env_paths=[env_file])
    assert env == "testing"
    assert expected_db == "retentionai_test"
    assert url.endswith("/retentionai_test")


def test_env_precedence_testing_process_env_does_not_load_dotenv(monkeypatch, tmp_path):
    """Process ENVIRONMENT=testing must NOT load .env."""
    monkeypatch.setenv("ENVIRONMENT", "testing")
    monkeypatch.delenv("TEST_DATABASE_URL", raising=False)
    env_file = tmp_path / ".env"
    env_file.write_text(
        "TEST_DATABASE_URL=postgresql+psycopg2://user:secret@localhost:5432/retentionai_test\n",
        encoding="utf-8",
    )
    with pytest.raises(RuntimeError, match="requires an explicit TEST_DATABASE_URL"):
        resolve_database_url(env_paths=[env_file])


def test_env_precedence_development_loaded_from_dotenv(monkeypatch, tmp_path):
    """Development environment and DATABASE_URL loaded from temporary .env when process env unset."""
    monkeypatch.delenv("ENVIRONMENT", raising=False)
    monkeypatch.delenv("DATABASE_URL", raising=False)
    monkeypatch.delenv("ALLOWED_DATABASE_NAME", raising=False)
    env_file = tmp_path / ".env"
    env_file.write_text(
        "ENVIRONMENT=development\n"
        "DATABASE_URL=postgresql+psycopg2://user:secret@localhost:5432/retentionai\n",
        encoding="utf-8",
    )
    url, expected_db, env = resolve_database_url(env_paths=[env_file])
    assert env == "development"
    assert expected_db == "retentionai"
    assert url.endswith("/retentionai")


def test_env_precedence_process_env_overrides_dotenv(monkeypatch, tmp_path):
    """Explicit process ENVIRONMENT overrides .env ENVIRONMENT."""
    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.setenv("ALLOWED_DATABASE_NAME", "prod_churn")
    monkeypatch.setenv("DATABASE_URL", "postgresql+psycopg2://user:secret@localhost:5432/prod_churn")
    env_file = tmp_path / ".env"
    env_file.write_text(
        "ENVIRONMENT=development\n"
        "DATABASE_URL=postgresql+psycopg2://user:secret@localhost:5432/retentionai\n",
        encoding="utf-8",
    )
    url, expected_db, env = resolve_database_url(env_paths=[env_file])
    assert env == "production"
    assert expected_db == "prod_churn"
    assert url.endswith("/prod_churn")


def test_unsupported_or_empty_environment_rejected(monkeypatch):
    for bad_env in ("staging", "", "qa"):
        monkeypatch.setenv("ENVIRONMENT", bad_env)
        with pytest.raises(RuntimeError, match="Unsupported ENVIRONMENT"):
            get_environment()


def test_production_requires_explicit_allowed_database_name(monkeypatch):
    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.delenv("ALLOWED_DATABASE_NAME", raising=False)
    with pytest.raises(RuntimeError, match="Production requires an explicit ALLOWED_DATABASE_NAME"):
        get_allowed_database_name("production")


@pytest.mark.parametrize("protected_override", ["postgres", "template0", "template1", "knowrisk", "KnowRisk_Prod"])
def test_allowed_database_name_cannot_override_protected_names(monkeypatch, protected_override):
    monkeypatch.setenv("ENVIRONMENT", "development")
    monkeypatch.setenv("ALLOWED_DATABASE_NAME", protected_override)
    with pytest.raises(RuntimeError, match="CRITICAL ISOLATION VIOLATION"):
        get_allowed_database_name("development")


def test_live_connection_mismatch_fails_closed():
    mock_conn = MagicMock()
    mock_conn.execute.return_value.scalar.return_value = "wrong_db"
    with pytest.raises(RuntimeError, match="CRITICAL ISOLATION ERROR"):
        verify_active_database_connection(mock_conn, expected_db_name="retentionai_test")

    mock_conn.execute.return_value.scalar.return_value = "knowrisk"
    with pytest.raises(RuntimeError, match="CRITICAL ISOLATION VIOLATION"):
        verify_active_database_connection(mock_conn, expected_db_name="retentionai_test")


def test_dbapi_connection_verification_delegates_and_validates():
    mock_dbapi = MagicMock()
    mock_cursor = MagicMock()
    mock_dbapi.cursor.return_value = mock_cursor

    mock_cursor.fetchone.return_value = ("retentionai_test",)
    assert verify_dbapi_connection(mock_dbapi, expected_db_name="retentionai_test") == "retentionai_test"
    mock_cursor.close.assert_called_once()

    mock_cursor.fetchone.return_value = ("postgres",)
    with pytest.raises(RuntimeError, match="CRITICAL ISOLATION VIOLATION"):
        verify_dbapi_connection(mock_dbapi, expected_db_name="retentionai_test")


def test_error_messages_do_not_leak_credentials():
    secret_url = "postgresql+psycopg2://admin_user:SuperSecretPass123!@db.example.com:5432/knowrisk"
    with pytest.raises(RuntimeError) as exc_info:
        validate_database_url(secret_url, allowed_db_name="retentionai", environment="development")
    msg = str(exc_info.value)
    assert "SuperSecretPass123!" not in msg
    assert "admin_user" not in msg
