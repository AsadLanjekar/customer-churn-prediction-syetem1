"""
Database Session Generator for FastAPI Dependency Injection
"""

from typing import Generator
from backend.db.database import SessionLocal


def get_db() -> Generator:
    """Yield a database session and safely close it on request completion."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
