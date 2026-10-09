"""
Pydantic Request and Response Schemas
Customer Churn Prediction & Retention System
Strictly maps to Phase 1 feature_schema.json contract
"""

from datetime import datetime
from typing import Literal, List, Dict, Any, Optional
from enum import Enum
from pydantic import BaseModel, Field, ConfigDict


class RiskLevelEnum(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"


class PredictionLabelEnum(str, Enum):
    CHURN = "Churn"
    RETAIN = "Retain"


class CustomerChurnRequest(BaseModel):
    """
    Input schema for customer churn prediction.
    Strictly enforces the 19 IBM Telco predictive features identified in Phase 1.
    """
    model_config = ConfigDict(
        extra="forbid",
        json_schema_extra={
            "example": {
                "tenure": 12,
                "MonthlyCharges": 70.35,
                "TotalCharges": 844.20,
                "gender": "Female",
                "SeniorCitizen": 0,
                "Partner": "No",
                "Dependents": "No",
                "PhoneService": "Yes",
                "MultipleLines": "No",
                "InternetService": "Fiber optic",
                "OnlineSecurity": "No",
                "OnlineBackup": "No",
                "DeviceProtection": "No",
                "TechSupport": "No",
                "StreamingTV": "Yes",
                "StreamingMovies": "No",
                "Contract": "Month-to-month",
                "PaperlessBilling": "Yes",
                "PaymentMethod": "Electronic check"
            }
        }
    )

    # Numerical features
    tenure: int = Field(
        ...,
        ge=1,
        le=72,
        description="Number of months the customer has stayed with the company (1 - 72)"
    )
    MonthlyCharges: float = Field(
        ...,
        ge=18.25,
        le=118.75,
        description="The amount charged to the customer monthly (18.25 - 118.75 USD)"
    )
    TotalCharges: float = Field(
        ...,
        ge=18.80,
        le=8684.80,
        description="The total amount charged to the customer (18.80 - 8684.80 USD)"
    )

    # Categorical features
    gender: Literal["Female", "Male"] = Field(
        ...,
        description="Customer gender ('Female' or 'Male')"
    )
    SeniorCitizen: Literal[0, 1] = Field(
        ...,
        description="Whether customer is a senior citizen (0 = No, 1 = Yes)"
    )
    Partner: Literal["No", "Yes"] = Field(
        ...,
        description="Whether the customer has a partner ('No' or 'Yes')"
    )
    Dependents: Literal["No", "Yes"] = Field(
        ...,
        description="Whether the customer has dependents ('No' or 'Yes')"
    )
    PhoneService: Literal["No", "Yes"] = Field(
        ...,
        description="Whether the customer has phone service ('No' or 'Yes')"
    )
    MultipleLines: Literal["No", "No phone service", "Yes"] = Field(
        ...,
        description="Whether customer has multiple phone lines ('No', 'No phone service', 'Yes')"
    )
    InternetService: Literal["DSL", "Fiber optic", "No"] = Field(
        ...,
        description="Customer's internet service provider ('DSL', 'Fiber optic', 'No')"
    )
    OnlineSecurity: Literal["No", "No internet service", "Yes"] = Field(
        ...,
        description="Whether customer has online security add-on ('No', 'No internet service', 'Yes')"
    )
    OnlineBackup: Literal["No", "No internet service", "Yes"] = Field(
        ...,
        description="Whether customer has online backup add-on ('No', 'No internet service', 'Yes')"
    )
    DeviceProtection: Literal["No", "No internet service", "Yes"] = Field(
        ...,
        description="Whether customer has device protection add-on ('No', 'No internet service', 'Yes')"
    )
    TechSupport: Literal["No", "No internet service", "Yes"] = Field(
        ...,
        description="Whether customer has tech support add-on ('No', 'No internet service', 'Yes')"
    )
    StreamingTV: Literal["No", "No internet service", "Yes"] = Field(
        ...,
        description="Whether customer has streaming TV service ('No', 'No internet service', 'Yes')"
    )
    StreamingMovies: Literal["No", "No internet service", "Yes"] = Field(
        ...,
        description="Whether customer has streaming movies service ('No', 'No internet service', 'Yes')"
    )
    Contract: Literal["Month-to-month", "One year", "Two year"] = Field(
        ...,
        description="Customer contract terms ('Month-to-month', 'One year', 'Two year')"
    )
    PaperlessBilling: Literal["No", "Yes"] = Field(
        ...,
        description="Whether customer has paperless billing ('No' or 'Yes')"
    )
    PaymentMethod: Literal[
        "Bank transfer (automatic)",
        "Credit card (automatic)",
        "Electronic check",
        "Mailed check"
    ] = Field(
        ...,
        description="Customer payment method ('Bank transfer (automatic)', 'Credit card (automatic)', 'Electronic check', 'Mailed check')"
    )


class PredictionResponse(BaseModel):
    """
    Response schema returned by the POST /api/predict inference endpoint.
    """
    churn_probability: float = Field(
        ...,
        ge=0.0,
        le=1.0,
        description="Calculated probability of churn (0.0 to 1.0)"
    )
    prediction: int = Field(
        ...,
        ge=0,
        le=1,
        description="Binary churn prediction (0 = Retain, 1 = Churn Risk)"
    )
    prediction_label: PredictionLabelEnum = Field(
        ...,
        description="Human-readable classification label ('Churn' or 'Retain')"
    )
    risk_level: RiskLevelEnum = Field(
        ...,
        description="Categorical retention risk tier: LOW (< 0.35), MEDIUM (0.35 - 0.65), HIGH (>= 0.65)"
    )
    threshold: float = Field(
        ...,
        description="Decision threshold applied to probabilities (0.35 from Phase 1)"
    )
    model_name: str = Field(
        ...,
        description="Name of the underlying ML estimator"
    )
    model_version: str = Field(
        ...,
        description="Version string of the loaded model artifact"
    )


class ModelInfoResponse(BaseModel):
    """
    Response schema for GET /api/model-info exposing model metadata.
    """
    model_name: str
    model_version: str
    dataset_name: str
    training_samples: int
    test_samples: int
    feature_count: int
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    roc_auc: float
    threshold: float
    training_date: str


class ChurnDriver(BaseModel):
    rank: int
    feature: str
    importance: float


class FeatureImportanceResponse(BaseModel):
    """
    Response schema for GET /api/model/feature-importance.
    """
    model_name: str
    model_version: str
    top_churn_drivers: List[ChurnDriver]


class HealthResponse(BaseModel):
    """
    Response schema for GET /health endpoint.
    """
    status: Literal["healthy", "degraded", "unhealthy"]
    model_loaded: bool


class PredictionRecordResponse(BaseModel):
    """
    Persistent prediction record schema.
    """
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: str
    churn_probability: float
    prediction: int
    prediction_label: str
    risk_level: str
    threshold: float
    model_name: str
    model_version: str
    created_at: datetime


class PredictionListResponse(BaseModel):
    """
    Paginated prediction history response.
    """
    items: List[PredictionRecordResponse]
    total: int
    page: int
    page_size: int
    pages: int
