"""
Unit Tests for POST /api/predict inference endpoint
"""

from datetime import datetime, timezone
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from backend.app import app
from backend.db.database import SessionLocal
from backend.db.models import Customer, User
from backend.services.auth_service import get_current_user
from backend.tests.cleanup_helpers import cleanup_test_records


@pytest.fixture
def cleanup_predict_customer(monkeypatch):
    """Capture exact Customer IDs created during a prediction test and clean them up."""
    captured_cids = []
    original_add = Session.add

    def tracking_add(self, instance, *args, **kwargs):
        if isinstance(instance, Customer) and instance.customer_id:
            if instance.customer_id not in captured_cids:
                captured_cids.append(instance.customer_id)
        return original_add(self, instance, *args, **kwargs)

    with monkeypatch.context() as mp:
        mp.setattr(Session, "add", tracking_add)
        try:
            yield captured_cids
        finally:
            pass

    if captured_cids:
        db = SessionLocal()
        try:
            cleanup_test_records(db, customer_ids=captured_cids, commit=True)
        finally:
            db.close()

@pytest.fixture(autouse=True)
def auth_mock_override():
    """Mock authentication for Phase 2 inference unit tests, cleanly restored afterwards."""
    app.dependency_overrides[get_current_user] = lambda: User(
        id=999,
        username="test_inference_user",
        email="test.inference@retentionai.internal",
        role="ANALYST",
        is_active=True,
        created_at=datetime.now(timezone.utc)
    )
    yield
    app.dependency_overrides.pop(get_current_user, None)

client = TestClient(app)

VALID_CUSTOMER_PAYLOAD = {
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

LOW_RISK_CUSTOMER_PAYLOAD = {
    "tenure": 70,
    "MonthlyCharges": 20.00,
    "TotalCharges": 1400.00,
    "gender": "Male",
    "SeniorCitizen": 0,
    "Partner": "Yes",
    "Dependents": "Yes",
    "PhoneService": "Yes",
    "MultipleLines": "No",
    "InternetService": "No",
    "OnlineSecurity": "No internet service",
    "OnlineBackup": "No internet service",
    "DeviceProtection": "No internet service",
    "TechSupport": "No internet service",
    "StreamingTV": "No internet service",
    "StreamingMovies": "No internet service",
    "Contract": "Two year",
    "PaperlessBilling": "No",
    "PaymentMethod": "Credit card (automatic)"
}


def test_predict_valid_customer_success(cleanup_predict_customer):
    """Verify that a valid customer payload returns HTTP 200 and all required schema fields."""
    response = client.post("/api/predict", json=VALID_CUSTOMER_PAYLOAD)
    assert response.status_code == 200
    data = response.json()

    assert "churn_probability" in data
    assert "prediction" in data
    assert "prediction_label" in data
    assert "risk_level" in data
    assert "threshold" in data
    assert "model_name" in data
    assert "model_version" in data

    # Assert probability bounds
    assert 0.0 <= data["churn_probability"] <= 1.0

    # Assert threshold mapping consistency
    assert data["threshold"] == 0.35
    if data["churn_probability"] >= 0.35:
        assert data["prediction"] == 1
        assert data["prediction_label"] == "Churn"
    else:
        assert data["prediction"] == 0
        assert data["prediction_label"] == "Retain"

    # Assert risk level consistency
    if data["churn_probability"] < 0.35:
        assert data["risk_level"] == "LOW"
    elif data["churn_probability"] < 0.65:
        assert data["risk_level"] == "MEDIUM"
    else:
        assert data["risk_level"] == "HIGH"


def test_predict_low_risk_customer(cleanup_predict_customer):
    """Verify a high-tenure, two-year contract customer produces a low churn probability."""
    response = client.post("/api/predict", json=LOW_RISK_CUSTOMER_PAYLOAD)
    assert response.status_code == 200
    data = response.json()
    assert data["churn_probability"] < 0.35
    assert data["prediction"] == 0
    assert data["prediction_label"] == "Retain"
    assert data["risk_level"] == "LOW"


def test_predict_invalid_numeric_range_tenure():
    """Verify tenure < 1 returns HTTP 422."""
    bad_payload = VALID_CUSTOMER_PAYLOAD.copy()
    bad_payload["tenure"] = 0  # Allowed is 1 - 72
    response = client.post("/api/predict", json=bad_payload)
    assert response.status_code == 422
    data = response.json()
    assert "errors" in data or "detail" in data


def test_predict_invalid_numeric_range_monthly_charges():
    """Verify MonthlyCharges > 118.75 returns HTTP 422."""
    bad_payload = VALID_CUSTOMER_PAYLOAD.copy()
    bad_payload["MonthlyCharges"] = 500.0  # Allowed max is 118.75
    response = client.post("/api/predict", json=bad_payload)
    assert response.status_code == 422


def test_predict_invalid_categorical_value():
    """Verify invalid contract option returns HTTP 422."""
    bad_payload = VALID_CUSTOMER_PAYLOAD.copy()
    bad_payload["Contract"] = "Five year"
    response = client.post("/api/predict", json=bad_payload)
    assert response.status_code == 422


def test_predict_missing_required_field():
    """Verify payload missing required TotalCharges returns HTTP 422."""
    bad_payload = VALID_CUSTOMER_PAYLOAD.copy()
    del bad_payload["TotalCharges"]
    response = client.post("/api/predict", json=bad_payload)
    assert response.status_code == 422


def test_predict_unsupported_extra_field():
    """Verify unknown extra field is rejected by strict schema validation."""
    bad_payload = VALID_CUSTOMER_PAYLOAD.copy()
    bad_payload["unknown_feature"] = 123
    response = client.post("/api/predict", json=bad_payload)
    assert response.status_code == 422


def test_predict_empty_payload():
    """Verify empty payload returns HTTP 422."""
    response = client.post("/api/predict", json={})
    assert response.status_code == 422
