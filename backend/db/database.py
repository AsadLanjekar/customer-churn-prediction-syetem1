"""
Database Engine & Configuration for RetentionAI
Strictly isolated to PostgreSQL database: 'retentionai'
"""

import os
import logging
from sqlalchemy import create_engine, event
from sqlalchemy.orm import declarative_base, sessionmaker

from backend.db.safety import (
    load_local_env,
    validate_database_url,
    verify_active_database_connection
)

logger = logging.getLogger("churn_api")

# Ensure local environment variables are loaded
load_local_env()

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError(
        "DATABASE_URL environment variable is missing. "
        "RetentionAI requires an explicit DATABASE_URL targeting 'retentionai'."
    )

# Strict fail-closed isolation check on connection string
validate_database_url(DATABASE_URL)

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20
)

# Enforce fail-closed check on actual connected PostgreSQL database
@event.listens_for(engine, "connect")
def on_connect_verify_database(dbapi_connection, connection_record):
    """Verify on every raw DB connection that the database is strictly 'retentionai'."""
    cursor = dbapi_connection.cursor()
    try:
        cursor.execute("SELECT current_database();")
        row = cursor.fetchone()
        db_name = row[0].strip().lower() if row else ""
        if "knowrisk" in db_name:
            raise RuntimeError(
                "CRITICAL ISOLATION VIOLATION: Connected to 'knowrisk'! "
                "RetentionAI operations are forbidden on the KnowRisk database. Aborting."
            )
        if db_name != "retentionai":
            raise RuntimeError(
                f"CRITICAL ISOLATION ERROR: Connected to '{db_name}'. "
                "RetentionAI is strictly isolated to 'retentionai'. Aborting."
            )
    finally:
        cursor.close()

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()
