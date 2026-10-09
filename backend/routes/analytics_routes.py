"""
Analytics API Endpoints for RetentionAI
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.db.session import get_db
from backend.db.models import User
from backend.schemas.analytics import (
    DashboardAnalyticsResponse,
    AnalyticsOverviewResponse,
)
from backend.services.auth_service import get_current_user
from backend.services.analytics_service import (
    get_dashboard_analytics,
    get_analytics_overview,
)

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get(
    "/dashboard",
    response_model=DashboardAnalyticsResponse,
    summary="Get aggregated executive dashboard metrics"
)
def get_dashboard_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve database-derived metrics, risk distributions, and recent predictions."""
    return get_dashboard_analytics(db)


@router.get(
    "/overview",
    response_model=AnalyticsOverviewResponse,
    summary="Get cohort and revenue risk analytics"
)
def get_analytics_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve detailed churn rates and breakdown across contracts, services, and tenure."""
    return get_analytics_overview(db)
