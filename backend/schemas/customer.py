"""
Pydantic Schemas for Customer Management
"""

from datetime import datetime
from typing import Optional, List, Literal
from pydantic import BaseModel, Field, ConfigDict


class CustomerCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    customer_id: str = Field(..., min_length=3, max_length=64, description="Unique customer ID (e.g. 7590-VHVEG)")
    gender: Literal["Female", "Male"]
    SeniorCitizen: Literal[0, 1]
    Partner: Literal["No", "Yes"]
    Dependents: Literal["No", "Yes"]
    tenure: int = Field(..., ge=1, le=72)
    PhoneService: Literal["No", "Yes"]
    MultipleLines: Literal["No", "No phone service", "Yes"]
    InternetService: Literal["DSL", "Fiber optic", "No"]
    OnlineSecurity: Literal["No", "No internet service", "Yes"]
    OnlineBackup: Literal["No", "No internet service", "Yes"]
    DeviceProtection: Literal["No", "No internet service", "Yes"]
    TechSupport: Literal["No", "No internet service", "Yes"]
    StreamingTV: Literal["No", "No internet service", "Yes"]
    StreamingMovies: Literal["No", "No internet service", "Yes"]
    Contract: Literal["Month-to-month", "One year", "Two year"]
    PaperlessBilling: Literal["No", "Yes"]
    PaymentMethod: Literal[
        "Bank transfer (automatic)",
        "Credit card (automatic)",
        "Electronic check",
        "Mailed check"
    ]
    MonthlyCharges: float = Field(..., ge=18.25, le=118.75)
    TotalCharges: float = Field(..., ge=18.80, le=8684.80)


class CustomerUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    gender: Optional[Literal["Female", "Male"]] = None
    SeniorCitizen: Optional[Literal[0, 1]] = None
    Partner: Optional[Literal["No", "Yes"]] = None
    Dependents: Optional[Literal["No", "Yes"]] = None
    tenure: Optional[int] = Field(None, ge=1, le=72)
    PhoneService: Optional[Literal["No", "Yes"]] = None
    MultipleLines: Optional[Literal["No", "No phone service", "Yes"]] = None
    InternetService: Optional[Literal["DSL", "Fiber optic", "No"]] = None
    OnlineSecurity: Optional[Literal["No", "No internet service", "Yes"]] = None
    OnlineBackup: Optional[Literal["No", "No internet service", "Yes"]] = None
    DeviceProtection: Optional[Literal["No", "No internet service", "Yes"]] = None
    TechSupport: Optional[Literal["No", "No internet service", "Yes"]] = None
    StreamingTV: Optional[Literal["No", "No internet service", "Yes"]] = None
    StreamingMovies: Optional[Literal["No", "No internet service", "Yes"]] = None
    Contract: Optional[Literal["Month-to-month", "One year", "Two year"]] = None
    PaperlessBilling: Optional[Literal["No", "Yes"]] = None
    PaymentMethod: Optional[Literal[
        "Bank transfer (automatic)",
        "Credit card (automatic)",
        "Electronic check",
        "Mailed check"
    ]] = None
    MonthlyCharges: Optional[float] = Field(None, ge=18.25, le=118.75)
    TotalCharges: Optional[float] = Field(None, ge=18.80, le=8684.80)


class CustomerPredictionBrief(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    churn_probability: float
    prediction: int
    prediction_label: str
    risk_level: str
    created_at: datetime


class CustomerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: str
    gender: str
    SeniorCitizen: int = Field(alias="senior_citizen")
    Partner: str = Field(alias="partner")
    Dependents: str = Field(alias="dependents")
    tenure: int
    PhoneService: str = Field(alias="phone_service")
    MultipleLines: str = Field(alias="multiple_lines")
    InternetService: str = Field(alias="internet_service")
    OnlineSecurity: str = Field(alias="online_security")
    OnlineBackup: str = Field(alias="online_backup")
    DeviceProtection: str = Field(alias="device_protection")
    TechSupport: str = Field(alias="tech_support")
    StreamingTV: str = Field(alias="streaming_tv")
    StreamingMovies: str = Field(alias="streaming_movies")
    Contract: str = Field(alias="contract")
    PaperlessBilling: str = Field(alias="paperless_billing")
    PaymentMethod: str = Field(alias="payment_method")
    MonthlyCharges: float = Field(alias="monthly_charges")
    TotalCharges: float = Field(alias="total_charges")
    created_at: datetime
    updated_at: datetime
    latest_prediction: Optional[CustomerPredictionBrief] = None


class CustomerListResponse(BaseModel):
    items: List[CustomerResponse]
    total: int
    page: int
    page_size: int
    pages: int
