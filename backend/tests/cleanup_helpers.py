"""
Explicit, identifier-scoped cleanup helpers for database-writing backend tests.
Never truncates tables, drops schemas, or deletes records without exact test-owned IDs.
"""

from typing import Any, Iterable
from sqlalchemy.orm import Session


def cleanup_test_records(
    db: Session,
    *,
    customer_ids: Iterable[str] = (),
    usernames: Iterable[str] = (),
    emails: Iterable[str] = (),
    commit: bool = False,
    prediction_model: Any = None,
    customer_model: Any = None,
    user_model: Any = None,
) -> None:
    """
    Delete only explicitly owned test records in foreign-key-safe order:
    1. Predictions referencing owned customer_ids
    2. Customers matching owned customer_ids
    3. Users matching owned usernames or emails

    Defaults to commit=False so caller-owned transactions are never silently committed
    or rolled back. Set commit=True only when the caller owns the session lifecycle.
    """
    cids = [cid for cid in dict.fromkeys(customer_ids) if cid]
    unames = [u for u in dict.fromkeys(usernames) if u]
    uemails = [e for e in dict.fromkeys(emails) if e]

    if not cids and not unames and not uemails:
        return

    if prediction_model is None or customer_model is None or user_model is None:
        from backend.db.models import Customer, Prediction, User

        prediction_model = prediction_model or Prediction
        customer_model = customer_model or Customer
        user_model = user_model or User

    try:
        if cids:
            db.query(prediction_model).filter(
                prediction_model.customer_id.in_(cids)
            ).delete(synchronize_session=False)
            db.query(customer_model).filter(
                customer_model.customer_id.in_(cids)
            ).delete(synchronize_session=False)
        if unames:
            db.query(user_model).filter(user_model.username.in_(unames)).delete(
                synchronize_session=False
            )
        if uemails:
            db.query(user_model).filter(user_model.email.in_(uemails)).delete(
                synchronize_session=False
            )
        if commit:
            db.commit()
    except Exception:
        if commit:
            db.rollback()
        raise
