"""
SQLAlchemy Declarative Models for RetentionAI
Defines users, customers, and predictions schema.
"""

from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
    Index,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from backend.db.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), unique=True, index=True, nullable=False)
    email = Column(String(128), unique=True, index=True, nullable=False)
    password_hash = Column(String(256), nullable=False)
    role = Column(String(32), default="ANALYST", nullable=False)  # ADMIN or ANALYST
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(String(64), unique=True, index=True, nullable=False)
    gender = Column(String(16), nullable=False)
    senior_citizen = Column(Integer, nullable=False)
    partner = Column(String(16), nullable=False)
    dependents = Column(String(16), nullable=False)
    tenure = Column(Integer, nullable=False)
    phone_service = Column(String(16), nullable=False)
    multiple_lines = Column(String(32), nullable=False)
    internet_service = Column(String(32), nullable=False)
    online_security = Column(String(32), nullable=False)
    online_backup = Column(String(32), nullable=False)
    device_protection = Column(String(32), nullable=False)
    tech_support = Column(String(32), nullable=False)
    streaming_tv = Column(String(32), nullable=False)
    streaming_movies = Column(String(32), nullable=False)
    contract = Column(String(32), nullable=False)
    paperless_billing = Column(String(16), nullable=False)
    payment_method = Column(String(64), nullable=False)
    monthly_charges = Column(Float, nullable=False)
    total_charges = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationship to historical predictions
    predictions = relationship(
        "Prediction",
        back_populates="customer",
        cascade="all, delete-orphan",
        order_by="desc(Prediction.created_at)"
    )


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(
        String(64),
        ForeignKey("customers.customer_id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    churn_probability = Column(Float, nullable=False)
    prediction = Column(Integer, nullable=False)  # 0 or 1
    prediction_label = Column(String(16), nullable=False)  # "Churn" or "Retain"
    risk_level = Column(String(16), nullable=False)  # "LOW", "MEDIUM", "HIGH"
    threshold = Column(Float, nullable=False, default=0.35)
    model_name = Column(String(128), nullable=False)
    model_version = Column(String(32), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    customer = relationship("Customer", back_populates="predictions")

    __table_args__ = (
        Index("idx_predictions_created_at", "created_at"),
        Index("idx_predictions_risk_level", "risk_level"),
    )
