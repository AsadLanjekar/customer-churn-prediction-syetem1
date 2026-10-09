"""
Database Isolation & Safety Gate for RetentionAI
Strictly guarantees that all operations target ONLY 'retentionai'
and never touch 'knowrisk' or any other database on the PostgreSQL instance.
"""

import os
from pathlib import Path
from urllib.parse import urlparse
from sqlalchemy import text


def load_local_env() -> None:
    """
    Lightweight .env loader using standard library.
    Loads environment variables from backend/.env or root .env into os.environ
    if they are not already set. Avoids hardcoding credentials in source code.
    """
    base_dir = Path(__file__).resolve().parent.parent.parent
    candidate_paths = [
        base_dir / "backend" / ".env",
        base_dir / ".env",
    ]
    for env_path in candidate_paths:
        if env_path.exists() and env_path.is_file():
            try:
                with open(env_path, "r", encoding="utf-8") as f:
                    for line in f:
                        line = line.strip()
                        if line and not line.startswith("#") and "=" in line:
                            k, v = line.split("=", 1)
                            k = k.strip()
                            v = v.strip().strip("'\"")
                            os.environ.setdefault(k, v)
            except Exception:
                pass


def validate_database_url(database_url: str) -> str:
    """
    Validate that the connection string strictly targets 'retentionai'.
    Fails closed if the target is ambiguous, missing, or points to any other database.
    Never exposes credentials in exceptions or error logs.
    """
    if not database_url or not database_url.strip():
        raise RuntimeError(
            "CRITICAL DATABASE SAFETY ERROR: DATABASE_URL is not configured or empty. "
            "RetentionAI requires an explicit DATABASE_URL targeting 'retentionai'."
        )

    parsed = urlparse(database_url)
    db_name = parsed.path.lstrip("/").split("?")[0].lower()

    if not db_name:
        raise RuntimeError(
            "CRITICAL DATABASE SAFETY ERROR: Unable to parse database name from DATABASE_URL."
        )

    # Reject any reference to knowrisk
    if "knowrisk" in db_name:
        raise RuntimeError(
            "CRITICAL ISOLATION VIOLATION: DATABASE_URL targets 'knowrisk'! "
            "RetentionAI operations are strictly forbidden on the KnowRisk database. "
            "Fail-closed abort."
        )

    # Must be strictly 'retentionai'
    if db_name != "retentionai":
        raise RuntimeError(
            f"CRITICAL ISOLATION ERROR: Target database '{db_name}' is not allowed. "
            "RetentionAI is strictly isolated to 'retentionai'."
        )

    return database_url


def verify_active_database_connection(connection) -> str:
    """
    Execute read-only SELECT current_database() on an active DB connection.
    Fails closed if the connected database is not 'retentionai'.
    """
    try:
        active_db = connection.execute(text("SELECT current_database()")).scalar()
    except Exception as exc:
        raise RuntimeError(
            f"CRITICAL SAFETY CHECK FAILED: Unable to query current_database(): {exc}"
        ) from exc

    if not active_db:
        raise RuntimeError(
            "CRITICAL SAFETY CHECK FAILED: current_database() returned an empty result."
        )

    active_db_clean = str(active_db).strip().lower()

    if "knowrisk" in active_db_clean:
        raise RuntimeError(
            "CRITICAL ISOLATION VIOLATION: Live PostgreSQL connection is attached to 'knowrisk'! "
            "RetentionAI operations cannot proceed. Fail-closed abort."
        )

    if active_db_clean != "retentionai":
        raise RuntimeError(
            f"CRITICAL ISOLATION ERROR: Live connection is attached to database '{active_db_clean}'. "
            "Expected strictly 'retentionai'. Fail-closed abort."
        )

    return active_db_clean
