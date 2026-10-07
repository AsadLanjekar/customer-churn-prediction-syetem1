"""
Unit Tests for GET /health endpoint
"""

from fastapi.testclient import TestClient
from backend.app import app

client = TestClient(app)


def test_health_check_returns_healthy():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["model_loaded"] is True
