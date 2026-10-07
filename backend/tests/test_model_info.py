"""
Unit Tests for GET /api/model-info and GET /api/model/feature-importance
"""

from fastapi.testclient import TestClient
from backend.app import app

client = TestClient(app)


def test_model_info_returns_valid_metadata():
    """Verify that model-info returns real Phase 1 metrics."""
    response = client.get("/api/model-info")
    assert response.status_code == 200
    data = response.json()

    assert data["model_name"] == "XGBoost Customer Churn Classifier (Tuned)"
    assert data["model_version"] == "1.0.0"
    assert "IBM Telco" in data["dataset_name"]
    assert data["training_samples"] == 5625
    assert data["test_samples"] == 1407
    assert data["feature_count"] == 19
    assert data["threshold"] == 0.35

    # Check that real metrics from Phase 1 are exposed
    assert round(data["accuracy"], 4) == 0.7768
    assert round(data["precision"], 4) == 0.5615
    assert round(data["recall"], 4) == 0.7326
    assert round(data["f1_score"], 4) == 0.6357
    assert round(data["roc_auc"], 4) == 0.8396
    assert data["training_date"] != ""


def test_feature_importance_returns_top_drivers():
    """Verify that feature-importance returns top 10 ranked drivers."""
    response = client.get("/api/model/feature-importance")
    assert response.status_code == 200
    data = response.json()

    assert "top_churn_drivers" in data
    drivers = data["top_churn_drivers"]
    assert len(drivers) == 10

    # Verify rank 1 is Month-to-month contract
    assert drivers[0]["rank"] == 1
    assert "Month-to-month" in drivers[0]["feature"]
    assert drivers[0]["importance"] > 0.0
