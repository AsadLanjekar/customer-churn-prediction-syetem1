"""
Pydantic Schemas for Dashboard & Portfolio Analytics
"""

from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field, ConfigDict
from backend.schemas.prediction import PredictionRecordResponse


class RiskDistribution(BaseModel):
    low: int = 0
    medium: int = 0
    high: int = 0


class DashboardAnalyticsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    total_customers: int = 0
    total_predictions: int = 0
    high_risk_count: int = 0
    medium_risk_count: int = 0
    low_risk_count: int = 0
    churn_predicted_count: int = 0
    retain_predicted_count: int = 0
    avg_churn_probability: float = 0.0
    risk_distribution: RiskDistribution = Field(default_factory=RiskDistribution)
    contract_distribution: Dict[str, int] = Field(default_factory=dict)
    internet_service_distribution: Dict[str, int] = Field(default_factory=dict)
    recent_predictions: List[PredictionRecordResponse] = Field(default_factory=list)


class CohortRetentionMetric(BaseModel):
    cohort: str
    total: int
    churn_rate: float
    avg_monthly_charges: float


class AnalyticsOverviewResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    total_evaluated: int = 0
    overall_churn_rate: float = 0.0
    avg_tenure_months: float = 0.0
    avg_monthly_charges: float = 0.0
    total_monthly_revenue_at_risk: float = 0.0
    contract_churn_breakdown: List[CohortRetentionMetric] = Field(default_factory=list)
    internet_service_breakdown: List[CohortRetentionMetric] = Field(default_factory=list)
    tenure_cohorts: List[CohortRetentionMetric] = Field(default_factory=list)
