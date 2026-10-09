"""
Prediction History API Endpoints for RetentionAI
"""

from typing import Optional
from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

from backend.db.session import get_db
from backend.db.models import Prediction, Customer, User
from backend.schemas.prediction import (
    PredictionRecordResponse,
    PredictionListResponse,
)
from backend.services.auth_service import get_current_user

router = APIRouter(tags=["Predictions"])


@router.get(
    "/api/predictions",
    response_model=PredictionListResponse,
    summary="List historical predictions with pagination and filters"
)
def get_prediction_history(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(15, ge=1, le=100, description="Items per page"),
    customer_id: Optional[str] = Query(None, description="Filter by customer ID"),
    risk_level: Optional[str] = Query(None, description="Filter by risk tier (LOW, MEDIUM, HIGH)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve paginated, newest-first prediction records from PostgreSQL."""
    query = db.query(Prediction)

    if customer_id:
        query = query.filter(Prediction.customer_id.ilike(f"%{customer_id.strip()}%"))
    if risk_level:
        query = query.filter(Prediction.risk_level == risk_level.upper().strip())

    total = query.count()
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    records = (
        query.order_by(desc(Prediction.created_at))
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    items = [
        PredictionRecordResponse(
            id=p.id,
            customer_id=p.customer_id,
            churn_probability=p.churn_probability,
            prediction=p.prediction,
            prediction_label=p.prediction_label,
            risk_level=p.risk_level,
            threshold=p.threshold,
            model_name=p.model_name,
            model_version=p.model_version,
            created_at=p.created_at
        )
        for p in records
    ]

    return PredictionListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        pages=total_pages
    )


@router.get(
    "/api/predictions/{prediction_id}",
    response_model=PredictionRecordResponse,
    summary="Get single prediction by ID"
)
def get_single_prediction(
    prediction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve specific prediction assessment record."""
    pred = db.query(Prediction).filter(Prediction.id == prediction_id).first()
    if not pred:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Prediction with ID {prediction_id} not found."
        )
    return PredictionRecordResponse(
        id=pred.id,
        customer_id=pred.customer_id,
        churn_probability=pred.churn_probability,
        prediction=pred.prediction,
        prediction_label=pred.prediction_label,
        risk_level=pred.risk_level,
        threshold=pred.threshold,
        model_name=pred.model_name,
        model_version=pred.model_version,
        created_at=pred.created_at
    )


@router.get(
    "/api/customers/{customer_id}/predictions",
    response_model=PredictionListResponse,
    summary="Get all predictions for a customer"
)
def get_customer_predictions(
    customer_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(15, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve chronologically ordered prediction history for a customer."""
    customer = db.query(Customer).filter(Customer.customer_id == customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with ID '{customer_id}' not found."
        )

    query = db.query(Prediction).filter(Prediction.customer_id == customer_id)
    total = query.count()
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    records = (
        query.order_by(desc(Prediction.created_at))
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    items = [
        PredictionRecordResponse(
            id=p.id,
            customer_id=p.customer_id,
            churn_probability=p.churn_probability,
            prediction=p.prediction,
            prediction_label=p.prediction_label,
            risk_level=p.risk_level,
            threshold=p.threshold,
            model_name=p.model_name,
            model_version=p.model_version,
            created_at=p.created_at
        )
        for p in records
    ]

    return PredictionListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        pages=total_pages
    )
