"""
Database Engine & Configuration for RetentionAI
Uses centralized fail-closed database resolution and connection identity checks.
"""

import logging
from sqlalchemy import create_engine, event
from sqlalchemy.orm import declarative_base, sessionmaker

from backend.db.safety import (
    resolve_database_url,
    verify_dbapi_connection,
)

logger = logging.getLogger("churn_api")

# Resolve and validate database URL before creating engine or SessionLocal
DATABASE_URL, EXPECTED_DB_NAME, ACTIVE_ENVIRONMENT = resolve_database_url()

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20
)


@event.listens_for(engine, "connect")
def on_connect_verify_database(dbapi_connection, connection_record):
    """Verify on every raw DB connection that the connected database matches EXPECTED_DB_NAME."""
    verify_dbapi_connection(dbapi_connection, expected_db_name=EXPECTED_DB_NAME)


SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()
