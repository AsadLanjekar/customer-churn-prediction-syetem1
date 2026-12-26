"""
Database Isolation & Safety Gate for RetentionAI
Centralizes environment resolution, URL validation, protected-name enforcement,
and live connection identity verification. Fails closed on any ambiguity.
"""

import os
from pathlib import Path
from typing import Iterable, Optional, Tuple
from urllib.parse import urlparse
from sqlalchemy import text

SUPPORTED_ENVIRONMENTS = frozenset({"development", "testing", "production"})
PROTECTED_DATABASE_NAMES = frozenset({"postgres", "template0", "template1", "knowrisk"})
DEFAULT_DEV_DATABASE_NAME = "retentionai"
DEFAULT_TEST_DATABASE_NAME = "retentionai_test"


def load_local_env(candidate_paths: Optional[Iterable[Path]] = None) -> None:
    """
    Lightweight .env loader using standard library.
    Loads environment variables from backend/.env or root .env into os.environ
    if they are not already set (process environment takes precedence).
    Never loads .env when ENVIRONMENT=testing is already set in the process.
    """
    if os.getenv("ENVIRONMENT", "").strip().lower() == "testing":
        return

    if candidate_paths is None:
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


def get_environment() -> str:
    """Resolve and validate the active runtime environment."""
    raw = os.getenv("ENVIRONMENT")
    env = "development" if raw is None else raw.strip().lower()
    if env not in SUPPORTED_ENVIRONMENTS:
        raise RuntimeError(
            f"CRITICAL DATABASE SAFETY ERROR: Unsupported ENVIRONMENT '{env}'. "
            f"Must be one of: {', '.join(sorted(SUPPORTED_ENVIRONMENTS))}."
        )
    return env


def is_protected_database_name(db_name: str) -> bool:
    """
    Check whether a database name is protected by immutable policy.
    Protected names cannot be overridden by ALLOWED_DATABASE_NAME or any env var.
    """
    clean = (db_name or "").strip().lower()
    if not clean:
        return True
    if clean in PROTECTED_DATABASE_NAMES:
        return True
    if "knowrisk" in clean:
        return True
    return False


def _extract_database_name(database_url: str) -> str:
    """Parse and return the normalized database name from a connection URL without exposing credentials."""
    if not database_url or not database_url.strip():
        raise RuntimeError(
            "CRITICAL DATABASE SAFETY ERROR: Database URL is not configured or empty."
        )

    parsed = urlparse(database_url.strip())
    if not parsed.scheme or not parsed.netloc:
        raise RuntimeError(
            "CRITICAL DATABASE SAFETY ERROR: Malformed database connection URL."
        )

    db_name = parsed.path.lstrip("/").split("?")[0].strip().lower()
    if not db_name:
        raise RuntimeError(
            "CRITICAL DATABASE SAFETY ERROR: Unable to parse database name from connection URL."
        )
    return db_name


def get_allowed_database_name(environment: Optional[str] = None) -> str:
    """
    Determine the expected database name for the active environment.
    - testing: fixed to 'retentionai_test'; ALLOWED_DATABASE_NAME cannot override it.
    - production: requires explicit ALLOWED_DATABASE_NAME.
    - development: defaults to 'retentionai' unless ALLOWED_DATABASE_NAME is set.
    Protected names are always rejected regardless of ALLOWED_DATABASE_NAME.
    """
    env = environment.strip().lower() if environment is not None else get_environment()
    if env not in SUPPORTED_ENVIRONMENTS:
        raise RuntimeError(
            f"CRITICAL DATABASE SAFETY ERROR: Unsupported ENVIRONMENT '{env}'."
        )

    if env == "testing":
        return DEFAULT_TEST_DATABASE_NAME

    if env == "production":
        allowed = os.getenv("ALLOWED_DATABASE_NAME", "").strip().lower()
        if not allowed:
            raise RuntimeError(
                "CRITICAL DATABASE SAFETY ERROR: Production requires an explicit ALLOWED_DATABASE_NAME."
            )
        if is_protected_database_name(allowed):
            raise RuntimeError(
                f"CRITICAL ISOLATION VIOLATION: Protected database '{allowed}' cannot be allowed."
            )
        return allowed

    # development
    allowed = os.getenv("ALLOWED_DATABASE_NAME", DEFAULT_DEV_DATABASE_NAME).strip().lower()
    if not allowed:
        raise RuntimeError(
            "CRITICAL DATABASE SAFETY ERROR: ALLOWED_DATABASE_NAME cannot be empty."
        )
    if is_protected_database_name(allowed):
        raise RuntimeError(
            f"CRITICAL ISOLATION VIOLATION: Protected database '{allowed}' cannot be allowed."
        )
    return allowed


def validate_database_url(
    database_url: str,
    allowed_db_name: Optional[str] = None,
    environment: Optional[str] = None,
) -> str:
    """
    Validate that the connection string targets the exact allowed database
    and never targets protected or cross-environment databases.
    Never exposes credentials in exceptions or error logs.
    """
    env = environment.strip().lower() if environment is not None else get_environment()
    expected_db = (
        DEFAULT_TEST_DATABASE_NAME
        if env == "testing"
        else (
            allowed_db_name.strip().lower()
            if allowed_db_name is not None
            else get_allowed_database_name(env)
        )
    )

    if is_protected_database_name(expected_db):
        raise RuntimeError(
            f"CRITICAL ISOLATION VIOLATION: Protected database '{expected_db}' is forbidden."
        )

    db_name = _extract_database_name(database_url)

    if is_protected_database_name(db_name):
        raise RuntimeError(
            f"CRITICAL ISOLATION VIOLATION: Database '{db_name}' is protected and strictly forbidden."
        )

    if env == "testing" and db_name == DEFAULT_DEV_DATABASE_NAME:
        raise RuntimeError(
            f"CRITICAL ISOLATION VIOLATION: Testing environment cannot connect to development database '{DEFAULT_DEV_DATABASE_NAME}'."
        )

    if db_name != expected_db:
        raise RuntimeError(
            f"CRITICAL ISOLATION ERROR: Target database '{db_name}' does not match expected '{expected_db}' for environment '{env}'."
        )

    return database_url


def resolve_database_url(env_paths: Optional[Iterable[Path]] = None) -> Tuple[str, str, str]:
    """
    Centralized database URL resolver with deterministic environment precedence:
    1. If process ENVIRONMENT is explicitly set:
       - 'testing': does NOT load .env; requires TEST_DATABASE_URL targeting 'retentionai_test'.
       - 'development'/'production': loads .env (process env takes precedence), then validates DATABASE_URL.
       - unsupported value: fails closed immediately.
    2. If process ENVIRONMENT is unset:
       - loads local .env (which may specify ENVIRONMENT), then resolves the effective environment.
       - if effective environment is 'testing': requires TEST_DATABASE_URL targeting 'retentionai_test'.
       - otherwise validates DATABASE_URL for development/production.
    Returns (validated_url, expected_db_name, environment).
    """
    raw_process_env = os.getenv("ENVIRONMENT")
    if raw_process_env is not None:
        env = get_environment()
        if env != "testing":
            load_local_env(candidate_paths=env_paths)
    else:
        load_local_env(candidate_paths=env_paths)
        env = get_environment()

    if env == "testing":
        test_url = os.getenv("TEST_DATABASE_URL", "").strip()
        if not test_url:
            raise RuntimeError(
                "CRITICAL DATABASE SAFETY ERROR: ENVIRONMENT=testing requires an explicit TEST_DATABASE_URL. "
                "Fallback to DATABASE_URL is strictly forbidden."
            )
        expected_db = get_allowed_database_name("testing")
        validate_database_url(test_url, allowed_db_name=expected_db, environment="testing")

        dev_url = os.getenv("DATABASE_URL", "").strip()
        if dev_url:
            try:
                dev_db = _extract_database_name(dev_url)
                test_db = _extract_database_name(test_url)
                if test_db == dev_db:
                    raise RuntimeError(
                        f"CRITICAL ISOLATION VIOLATION: TEST_DATABASE_URL target '{test_db}' matches development DATABASE_URL target."
                    )
            except RuntimeError as exc:
                if "CRITICAL ISOLATION VIOLATION" in str(exc):
                    raise

        return test_url, expected_db, env

    db_url = os.getenv("DATABASE_URL", "").strip()
    if not db_url:
        raise RuntimeError(
            f"CRITICAL DATABASE SAFETY ERROR: DATABASE_URL is not configured for environment '{env}'."
        )
    expected_db = get_allowed_database_name(env)
    validate_database_url(db_url, allowed_db_name=expected_db, environment=env)
    return db_url, expected_db, env


def _verify_database_identity(active_db: Optional[str], expected_db_name: Optional[str] = None) -> str:
    """Shared identity check for both SQLAlchemy and raw DBAPI connections."""
    if not active_db or not str(active_db).strip():
        raise RuntimeError(
            "CRITICAL SAFETY CHECK FAILED: current_database() returned an empty result."
        )

    active_db_clean = str(active_db).strip().lower()
    expected = (
        expected_db_name.strip().lower()
        if expected_db_name is not None
        else get_allowed_database_name()
    )

    if is_protected_database_name(active_db_clean):
        raise RuntimeError(
            f"CRITICAL ISOLATION VIOLATION: Live connection is attached to protected database '{active_db_clean}'. Aborting."
        )

    if active_db_clean != expected:
        raise RuntimeError(
            f"CRITICAL ISOLATION ERROR: Live connection is attached to '{active_db_clean}', expected '{expected}'. Fail-closed abort."
        )

    return active_db_clean


def verify_active_database_connection(connection, expected_db_name: Optional[str] = None) -> str:
    """
    Execute read-only SELECT current_database() on an active SQLAlchemy connection.
    Fails closed if the connected database does not match the expected identity.
    """
    try:
        active_db = connection.execute(text("SELECT current_database()")).scalar()
    except Exception as exc:
        raise RuntimeError(
            f"CRITICAL SAFETY CHECK FAILED: Unable to query current_database(): {type(exc).__name__}"
        ) from exc

    return _verify_database_identity(active_db, expected_db_name=expected_db_name)


def verify_dbapi_connection(dbapi_connection, expected_db_name: Optional[str] = None) -> str:
    """Verify database identity on a raw DBAPI connection during engine connect events."""
    cursor = dbapi_connection.cursor()
    try:
        cursor.execute("SELECT current_database();")
        row = cursor.fetchone()
        active_db = row[0] if row else None
    finally:
        cursor.close()

    return _verify_database_identity(active_db, expected_db_name=expected_db_name)
