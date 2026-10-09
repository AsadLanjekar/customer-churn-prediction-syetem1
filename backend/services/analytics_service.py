"""
Analytics Service Layer for RetentionAI
Computes real aggregates, distributions, and retention metrics from PostgreSQL.
Gracefully handles zero-record / empty database states.
"""

from typing import Dict
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from backend.db.models import Customer, Prediction
from backend.schemas.analytics import (
    DashboardAnalyticsResponse,
    RiskDistribution,
    AnalyticsOverviewResponse,
    CohortRetentionMetric
)
from backend.schemas.prediction import PredictionRecordResponse


def get_dashboard_analytics(db: Session) -> DashboardAnalyticsResponse:
    """Aggregate high-level overview metrics for the executive dashboard."""
    total_customers = db.query(Customer).count()
    total_predictions = db.query(Prediction).count()

    if total_predictions == 0:
        # Graceful empty state
        return DashboardAnalyticsResponse(
            total_customers=total_customers,
            total_predictions=0,
            high_risk_count=0,
            medium_risk_count=0,
            low_risk_count=0,
            churn_predicted_count=0,
            retain_predicted_count=0,
            avg_churn_probability=0.0,
            risk_distribution=RiskDistribution(low=0, medium=0, high=0),
            contract_distribution={},
            internet_service_distribution={},
            recent_predictions=[]
        )

    # Risk counts
    high_count = db.query(Prediction).filter(Prediction.risk_level == "HIGH").count()
    medium_count = db.query(Prediction).filter(Prediction.risk_level == "MEDIUM").count()
    low_count = db.query(Prediction).filter(Prediction.risk_level == "LOW").count()

    churn_count = db.query(Prediction).filter(Prediction.prediction == 1).count()
    retain_count = db.query(Prediction).filter(Prediction.prediction == 0).count()

    avg_prob = db.query(func.avg(Prediction.churn_probability)).scalar() or 0.0

    # Distributions from Customers
    contract_rows = (
        db.query(Customer.contract, func.count(Customer.id))
        .group_by(Customer.contract)
        .all()
    )
    contract_dist: Dict[str, int] = {c: count for c, count in contract_rows if c}

    internet_rows = (
        db.query(Customer.internet_service, func.count(Customer.id))
        .group_by(Customer.internet_service)
        .all()
    )
    internet_dist: Dict[str, int] = {i: count for i, count in internet_rows if i}

    # Recent 5 predictions
    recent_db = (
        db.query(Prediction)
        .order_by(desc(Prediction.created_at))
        .limit(5)
        .all()
    )
    recent_items = [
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
        for p in recent_db
    ]

    return DashboardAnalyticsResponse(
        total_customers=total_customers,
        total_predictions=total_predictions,
        high_risk_count=high_count,
        medium_risk_count=medium_count,
        low_risk_count=low_count,
        churn_predicted_count=churn_count,
        retain_predicted_count=retain_count,
        avg_churn_probability=round(float(avg_prob), 4),
        risk_distribution=RiskDistribution(low=low_count, medium=medium_count, high=high_count),
        contract_distribution=contract_dist,
        internet_service_distribution=internet_dist,
        recent_predictions=recent_items
    )


def get_analytics_overview(db: Session) -> AnalyticsOverviewResponse:
    """Detailed analytics breakdown for /analytics page."""
    total_customers = db.query(Customer).count()
    if total_customers == 0:
        return AnalyticsOverviewResponse(
            total_evaluated=0,
            overall_churn_rate=0.0,
            avg_tenure_months=0.0,
            avg_monthly_charges=0.0,
            total_monthly_revenue_at_risk=0.0,
            contract_churn_breakdown=[],
            internet_service_breakdown=[],
            tenure_cohorts=[]
        )

    avg_tenure = db.query(func.avg(Customer.tenure)).scalar() or 0.0
    avg_charges = db.query(func.avg(Customer.monthly_charges)).scalar() or 0.0

    # Churn rate from predictions
    total_predictions = db.query(Prediction).count()
    churn_predictions = db.query(Prediction).filter(Prediction.prediction == 1).count()
    overall_churn_rate = (churn_predictions / total_predictions) if total_predictions > 0 else 0.0

    # Revenue at risk: monthly charges for customers whose latest prediction is Churn
    # Query customers with their latest prediction
    churn_customers = (
        db.query(Customer.monthly_charges)
        .join(Prediction, Customer.customer_id == Prediction.customer_id)
        .filter(Prediction.prediction == 1)
        .all()
    )
    revenue_at_risk = sum(c[0] for c in churn_customers) if churn_customers else 0.0

    # Contract breakdown
    contract_breakdown = []
    for contract_type in ["Month-to-month", "One year", "Two year"]:
        custs = db.query(Customer).filter(Customer.contract == contract_type).all()
        if custs:
            c_ids = [c.customer_id for c in custs]
            c_preds = db.query(Prediction).filter(Prediction.customer_id.in_(c_ids)).all()
            c_churn = sum(1 for p in c_preds if p.prediction == 1)
            c_rate = (c_churn / len(c_preds)) if c_preds else 0.0
            avg_m = sum(c.monthly_charges for c in custs) / len(custs)
            contract_breakdown.append(
                CohortRetentionMetric(
                    cohort=contract_type,
                    total=len(custs),
                    churn_rate=round(c_rate, 4),
                    avg_monthly_charges=round(avg_m, 2)
                )
            )

    # Internet Service breakdown
    internet_breakdown = []
    for inet_type in ["Fiber optic", "DSL", "No"]:
        custs = db.query(Customer).filter(Customer.internet_service == inet_type).all()
        if custs:
            c_ids = [c.customer_id for c in custs]
            c_preds = db.query(Prediction).filter(Prediction.customer_id.in_(c_ids)).all()
            c_churn = sum(1 for p in c_preds if p.prediction == 1)
            c_rate = (c_churn / len(c_preds)) if c_preds else 0.0
            avg_m = sum(c.monthly_charges for c in custs) / len(custs)
            internet_breakdown.append(
                CohortRetentionMetric(
                    cohort=inet_type,
                    total=len(custs),
                    churn_rate=round(c_rate, 4),
                    avg_monthly_charges=round(avg_m, 2)
                )
            )

    # Tenure cohorts
    tenure_cohorts = []
    ranges = [
        ("0-12 Mos", 0, 12),
        ("13-24 Mos", 13, 24),
        ("25-48 Mos", 25, 48),
        ("49-72 Mos", 49, 72)
    ]
    for label, min_t, max_t in ranges:
        custs = db.query(Customer).filter(Customer.tenure >= min_t, Customer.tenure <= max_t).all()
        if custs:
            c_ids = [c.customer_id for c in custs]
            c_preds = db.query(Prediction).filter(Prediction.customer_id.in_(c_ids)).all()
            c_churn = sum(1 for p in c_preds if p.prediction == 1)
            c_rate = (c_churn / len(c_preds)) if c_preds else 0.0
            avg_m = sum(c.monthly_charges for c in custs) / len(custs)
            tenure_cohorts.append(
                CohortRetentionMetric(
                    cohort=label,
                    total=len(custs),
                    churn_rate=round(c_rate, 4),
                    avg_monthly_charges=round(avg_m, 2)
                )
            )

    return AnalyticsOverviewResponse(
        total_evaluated=total_customers,
        overall_churn_rate=round(overall_churn_rate, 4),
        avg_tenure_months=round(float(avg_tenure), 1),
        avg_monthly_charges=round(float(avg_charges), 2),
        total_monthly_revenue_at_risk=round(revenue_at_risk, 2),
        contract_churn_breakdown=contract_breakdown,
        internet_service_breakdown=internet_breakdown,
        tenure_cohorts=tenure_cohorts
    )
