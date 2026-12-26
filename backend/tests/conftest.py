"""
Pytest configuration and test environment isolation for RetentionAI.
Forces ENVIRONMENT=testing before any database-related module is imported.
"""

import os

# Enforce testing mode before backend.db.database or backend.app is imported
os.environ["ENVIRONMENT"] = "testing"


def pytest_configure(config):
    """Register custom pytest markers."""
    config.addinivalue_line(
        "markers",
        "integration: tests requiring an explicitly configured isolated PostgreSQL test database (TEST_DATABASE_URL)"
    )
