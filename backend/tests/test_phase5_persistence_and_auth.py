"""
Phase 5 Comprehensive Backend Tests: Security Hardening & Persistence
Verifies:
- Database connection & isolation safety gate
- Public registration creates only ANALYST (privilege escalation prevention)
- Rejection of client-supplied role assignment (422)
- Password hashing using bcrypt
- Authentication lifecycle (login, me, invalid/expired tokens)
- Protected endpoints reject unauthenticated requests (including POST /api/predict)
- Customer CRUD operations
- Prediction persistence in PostgreSQL
- Prediction history pagination
- Real Dashboard & Analytics aggregates
"""

import time
import pytest
from fastapi.testclient import TestClient

pytestmark = pytest.mark.integration

from backend.app import app
from backend.db.database import SessionLocal, engine, DATABASE_URL, EXPECTED_DB_NAME
from backend.db.models import User, Customer, Prediction
from backend.db.safety import (
    validate_database_url,
    verify_active_database_connection
)
from backend.services.auth_service import create_access_token
from backend.tests.cleanup_helpers import cleanup_test_records


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(scope="module")
def db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="module")
def auth_token(client):
    """Registers and logs in a test analyst, cleaning up only if this fixture created the user."""
    test_user_payload = {
        "username": "test_analyst_p5",
        "email": "test.analyst.p5@retentionai.internal",
        "password": "Password123!"
    }
    reg_resp = client.post("/api/auth/register", json=test_user_payload)
    created_by_fixture = reg_resp.status_code == 201

    try:
        login_resp = client.post(
            "/api/auth/login",
            json={
                "email": "test.analyst.p5@retentionai.internal",
                "password": "Password123!"
            }
        )
        assert login_resp.status_code == 200
        data = login_resp.json()
        yield data["access_token"]
    finally:
        if created_by_fixture:
            cleanup_db = SessionLocal()
            try:
                cleanup_test_records(
                    cleanup_db,
                    usernames=[test_user_payload["username"]],
                    emails=[test_user_payload["email"]],
                    commit=True,
                )
            finally:
                cleanup_db.close()


def test_database_isolation_safety_gate():
    """Verify that the database safety gate strictly enforces expected DB identity and rejects protected/other targets."""
    # 1. Valid retentionai URL in development
    valid_url = "postgresql+psycopg2://user:secret@localhost:5432/retentionai"
    assert validate_database_url(valid_url, allowed_db_name="retentionai", environment="development") == valid_url

    # 2. Rejects knowrisk explicitly
    knowrisk_url = "postgresql+psycopg2://user:secret@localhost:5432/knowrisk"
    with pytest.raises(RuntimeError, match="CRITICAL ISOLATION VIOLATION"):
        validate_database_url(knowrisk_url, allowed_db_name="retentionai", environment="development")

    # 3. Rejects unexpected database
    other_url = "postgresql+psycopg2://user:secret@localhost:5432/other_db"
    with pytest.raises(RuntimeError, match="CRITICAL ISOLATION ERROR"):
        validate_database_url(other_url, allowed_db_name="retentionai", environment="development")

    # 4. Rejects empty URL
    with pytest.raises(RuntimeError, match="Database URL is not configured"):
        validate_database_url("", allowed_db_name="retentionai", environment="development")

    # 5. Live connection verification on actual engine
    with engine.connect() as conn:
        connected_db = verify_active_database_connection(conn, expected_db_name=EXPECTED_DB_NAME)
        assert connected_db == EXPECTED_DB_NAME


def test_public_registration_creates_only_analyst(client, db_session):
    """Verify public registration enforces ANALYST role server-side."""
    reg_payload = {
        "username": f"analyst_reg_{int(time.time())}",
        "email": f"analyst_{int(time.time())}@retentionai.internal",
        "password": "StrongPassword123!"
    }
    resp = client.post("/api/auth/register", json=reg_payload)
    created_by_test = resp.status_code == 201
    try:
        assert resp.status_code == 201
        data = resp.json()
        assert data["role"] == "ANALYST"

        # Verify directly in database that password is a bcrypt hash
        user_row = db_session.query(User).filter(User.username == reg_payload["username"]).first()
        assert user_row is not None
        assert user_row.role == "ANALYST"
        assert user_row.password_hash.startswith("$2b$")
        assert user_row.password_hash != reg_payload["password"]
    finally:
        if created_by_test:
            cleanup_test_records(
                db_session,
                usernames=[reg_payload["username"]],
                emails=[reg_payload["email"]],
                commit=True,
            )


def test_public_registration_forbids_client_supplied_role(client):
    """Verify that client attempting to supply 'role': 'ADMIN' is rejected with 422."""
    malicious_payload = {
        "username": f"fake_admin_{int(time.time())}",
        "email": f"fake_admin_{int(time.time())}@retentionai.internal",
        "password": "StrongPassword123!",
        "role": "ADMIN"
    }
    resp = client.post("/api/auth/register", json=malicious_payload)
    assert resp.status_code == 422


def test_auth_registration_duplicate_rejected(client, db_session):
    """Verify duplicate username and duplicate email are rejected with 409 Conflict."""
    unique_user = {
        "username": "duplicate_check_user",
        "email": "duplicate.check@retentionai.internal",
        "password": "SecurePassword123!"
    }
    resp1 = client.post("/api/auth/register", json=unique_user)
    try:
        assert resp1.status_code in [201, 409]

        # Duplicate submission
        resp2 = client.post("/api/auth/register", json=unique_user)
        assert resp2.status_code == 409
    finally:
        if resp1.status_code == 201:
            cleanup_test_records(
                db_session,
                usernames=[unique_user["username"]],
                emails=[unique_user["email"]],
                commit=True,
            )


def test_auth_login_invalid_credentials(client):
    """Verify 401 on incorrect password or nonexistent email."""
    resp = client.post(
        "/api/auth/login",
        json={"email": "nonexistent@retentionai.internal", "password": "wrongpassword"}
    )
    assert resp.status_code == 401
    assert "Invalid email or password" in resp.json()["detail"]


def test_auth_me_protected(client, auth_token):
    """Verify /api/auth/me returns current user profile with token and rejects without token."""
    # Unauthenticated
    unauth_resp = client.get("/api/auth/me")
    assert unauth_resp.status_code == 401

    # Authenticated
    auth_resp = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {auth_token}"}
    )
    assert auth_resp.status_code == 200
    profile = auth_resp.json()
    assert profile["email"] == "test.analyst.p5@retentionai.internal"
    assert profile["role"] == "ANALYST"


def test_protected_endpoints_reject_invalid_or_expired_token(client):
    """Verify 401 on malformed or expired JWT tokens."""
    # 1. Malformed token
    resp_malformed = client.get(
        "/api/auth/me",
        headers={"Authorization": "Bearer not-a-valid-jwt-token"}
    )
    assert resp_malformed.status_code == 401

    # 2. Expired token (delta = -10 minutes)
    import datetime
    expired_token = create_access_token(
        data={"sub": "1", "role": "ANALYST"},
        expires_delta=datetime.timedelta(minutes=-10)
    )
    resp_expired = client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {expired_token}"}
    )
    assert resp_expired.status_code == 401
    assert "expired" in resp_expired.json()["detail"].lower()


def test_predict_endpoint_requires_authentication(client):
    """Verify that unauthenticated POST /api/predict is rejected with 401."""
    sample_payload = {
        "gender": "Female",
        "SeniorCitizen": 0,
        "Partner": "No",
        "Dependents": "No",
        "tenure": 12,
        "PhoneService": "Yes",
        "MultipleLines": "No",
        "InternetService": "Fiber optic",
        "OnlineSecurity": "No",
        "OnlineBackup": "No",
        "DeviceProtection": "No",
        "TechSupport": "No",
        "StreamingTV": "Yes",
        "StreamingMovies": "No",
        "Contract": "Month-to-month",
        "PaperlessBilling": "Yes",
        "PaymentMethod": "Electronic check",
        "MonthlyCharges": 79.85,
        "TotalCharges": 958.20
    }
    resp = client.post("/api/predict", json=sample_payload)
    assert resp.status_code == 401


def test_customer_management_lifecycle(client, auth_token, db_session):
    """Verify authenticated customer create, get, list, update, and delete."""
    headers = {"Authorization": f"Bearer {auth_token}"}
    cust_id = f"TEST-{int(time.time())}"

    try:
        # 1. Create
        customer_payload = {
            "customer_id": cust_id,
            "gender": "Male",
            "SeniorCitizen": 0,
            "Partner": "No",
            "Dependents": "No",
            "tenure": 12,
            "PhoneService": "Yes",
            "MultipleLines": "No",
            "InternetService": "DSL",
            "OnlineSecurity": "Yes",
            "OnlineBackup": "No",
            "DeviceProtection": "No",
            "TechSupport": "No",
            "StreamingTV": "No",
            "StreamingMovies": "No",
            "Contract": "One year",
            "PaperlessBilling": "No",
            "PaymentMethod": "Mailed check",
            "MonthlyCharges": 45.00,
            "TotalCharges": 540.00
        }
        create_resp = client.post("/api/customers", json=customer_payload, headers=headers)
        assert create_resp.status_code == 201
        assert create_resp.json()["customer_id"] == cust_id

        # 2. Get single
        get_resp = client.get(f"/api/customers/{cust_id}", headers=headers)
        assert get_resp.status_code == 200
        assert get_resp.json()["tenure"] == 12

        # 3. List
        list_resp = client.get(f"/api/customers?search={cust_id}", headers=headers)
        assert list_resp.status_code == 200
        assert list_resp.json()["total"] >= 1

        # 4. Update
        update_resp = client.put(
            f"/api/customers/{cust_id}",
            json={"tenure": 14, "MonthlyCharges": 80.00},
            headers=headers
        )
        assert update_resp.status_code == 200
        assert update_resp.json()["tenure"] == 14

        # 5. Delete
        del_resp = client.delete(f"/api/customers/{cust_id}", headers=headers)
        assert del_resp.status_code == 204
    finally:
        cleanup_test_records(db_session, customer_ids=[cust_id], commit=True)


def test_predict_persistence_and_history(client, auth_token, db_session):
    """Verify that authenticated POST /api/predict writes to PostgreSQL and is queryable in prediction history."""
    headers = {"Authorization": f"Bearer {auth_token}"}
    sample_cid = f"PRED-{int(time.time())}"

    predict_payload = {
        "tenure": 2,
        "MonthlyCharges": 85.50,
        "TotalCharges": 171.00,
        "gender": "Male",
        "SeniorCitizen": 0,
        "Partner": "No",
        "Dependents": "No",
        "PhoneService": "Yes",
        "MultipleLines": "No",
        "InternetService": "Fiber optic",
        "OnlineSecurity": "No",
        "OnlineBackup": "No",
        "DeviceProtection": "No",
        "TechSupport": "No",
        "StreamingTV": "Yes",
        "StreamingMovies": "No",
        "Contract": "Month-to-month",
        "PaperlessBilling": "Yes",
        "PaymentMethod": "Electronic check"
    }

    try:
        resp = client.post(
            f"/api/predict?customer_id={sample_cid}",
            json=predict_payload,
            headers=headers
        )
        assert resp.status_code == 200
        data = resp.json()
        assert "churn_probability" in data
        assert "prediction" in data
        assert data["threshold"] == 0.35

        # Check that prediction was persisted in prediction history
        hist_resp = client.get(f"/api/predictions?customer_id={sample_cid}", headers=headers)
        assert hist_resp.status_code == 200
        hist_data = hist_resp.json()
        assert hist_data["total"] >= 1
        assert hist_data["items"][0]["customer_id"] == sample_cid
    finally:
        cleanup_test_records(db_session, customer_ids=[sample_cid], commit=True)


def test_dashboard_and_overview_analytics(client, auth_token):
    """Verify aggregated dashboard metrics and cohort overview endpoints."""
    headers = {"Authorization": f"Bearer {auth_token}"}

    # Dashboard metrics
    dash_resp = client.get("/api/analytics/dashboard", headers=headers)
    assert dash_resp.status_code == 200
    dash_data = dash_resp.json()
    assert "total_customers" in dash_data
    assert "total_predictions" in dash_data
    assert "risk_distribution" in dash_data
    assert isinstance(dash_data["avg_churn_probability"], float)

    # Overview cohort analysis
    over_resp = client.get("/api/analytics/overview", headers=headers)
    assert over_resp.status_code == 200
    over_data = over_resp.json()
    assert "total_evaluated" in over_data
    assert "overall_churn_rate" in over_data
    assert "contract_churn_breakdown" in over_data


def test_predict_persistence_failure_returns_500_and_rolls_back(client, auth_token, monkeypatch, db_session):
    """Verify that if database persistence fails, an HTTP 500 error is returned and transaction is rolled back."""
    from sqlalchemy.orm import Session
    rollback_called = False

    def mock_commit(self):
        raise RuntimeError("Simulated database write failure")

    original_rollback = Session.rollback

    def mock_rollback(self):
        nonlocal rollback_called
        rollback_called = True
        return original_rollback(self)

    monkeypatch.setattr(Session, "commit", mock_commit)
    monkeypatch.setattr(Session, "rollback", mock_rollback)

    headers = {"Authorization": f"Bearer {auth_token}"}
    sample_cid = f"FAIL-ROLLBACK-{int(time.time())}"
    predict_payload = {
        "tenure": 12,
        "MonthlyCharges": 70.35,
        "TotalCharges": 844.20,
        "gender": "Female",
        "SeniorCitizen": 0,
        "Partner": "No",
        "Dependents": "No",
        "PhoneService": "Yes",
        "MultipleLines": "No",
        "InternetService": "Fiber optic",
        "OnlineSecurity": "No",
        "OnlineBackup": "No",
        "DeviceProtection": "No",
        "TechSupport": "No",
        "StreamingTV": "Yes",
        "StreamingMovies": "No",
        "Contract": "Month-to-month",
        "PaperlessBilling": "Yes",
        "PaymentMethod": "Electronic check"
    }

    try:
        resp = client.post(
            f"/api/predict?customer_id={sample_cid}",
            json=predict_payload,
            headers=headers
        )
        assert resp.status_code == 500
        assert rollback_called is True
        data = resp.json()
        assert "Prediction persistence error" in data["detail"]
    finally:
        monkeypatch.undo()
        cleanup_test_records(db_session, customer_ids=[sample_cid], commit=True)
    assert "correlation_id" in data["detail"]
    assert "Simulated database write" not in data["detail"]
    assert "password" not in data["detail"].lower()
