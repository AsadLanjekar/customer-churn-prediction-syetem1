"""
Customer Churn Prediction & Retention System
FastAPI Backend Application & ML Inference Service (Phase 5 Enterprise Engine)
"""

import os
import uuid
import logging
from contextlib import asynccontextmanager
from typing import List, Optional

from fastapi import FastAPI, HTTPException, Request, Depends, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy.orm import Session

from backend.db.session import get_db
from backend.services.auth_service import get_current_user
from backend.db.models import User, Customer, Prediction
from backend.schemas.prediction import (
    CustomerChurnRequest,
    PredictionResponse,
    ModelInfoResponse,
    FeatureImportanceResponse,
    HealthResponse
)
from backend.services.prediction_service import (
    load_artifacts,
    is_model_loaded,
    predict_single_customer,
    get_model_information,
    get_feature_importances
)
from backend.routes import (
    auth_router,
    customer_router,
    prediction_router,
    analytics_router
)

# Logging configuration
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger("churn_api")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan manager.
    Pre-loads the serialized ML pipeline and metadata on startup.
    """
    logger.info("Initializing Customer Churn Prediction API & Database...")
    try:
        load_artifacts()
        logger.info("ML pipeline artifacts loaded successfully into memory.")
    except Exception as exc:
        logger.error("Failed to load ML artifacts during startup: %s", exc)
    yield
    logger.info("Shutting down Customer Churn Prediction API.")


# Initialize FastAPI app
app = FastAPI(
    title="RetentionAI — Enterprise Churn Engine API",
    description="Production-grade ML inference, PostgreSQL persistence, and retention management service.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Configure CORS for local Next.js frontend
default_origins = "http://localhost:3000,http://127.0.0.1:3000"
allowed_origins_env = os.getenv("BACKEND_ALLOWED_ORIGINS", default_origins)
origins: List[str] = [origin.strip() for origin in allowed_origins_env.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Include Phase 5 API routers
app.include_router(auth_router)
app.include_router(customer_router)
app.include_router(prediction_router)
app.include_router(analytics_router)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Handle Pydantic schema validation errors cleanly without stack trace leakage."""
    errors = []
    for err in exc.errors():
        field_path = " -> ".join(str(loc) for loc in err.get("loc", []))
        errors.append({
            "field": field_path,
            "message": err.get("msg"),
            "type": err.get("type")
        })
    logger.warning("Request validation failure on %s: %s", request.url.path, errors)
    return JSONResponse(
        status_code=422,
        content={
            "detail": "Input validation error. Please verify the customer features submitted.",
            "errors": errors
        }
    )


@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    """Global catch-all exception handler to prevent leaking internal tracebacks."""
    logger.error("Unhandled error on %s: %s", request.url.path, exc, exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "An internal error occurred while processing the request."
        }
    )


@app.get(
    "/health",
    response_model=HealthResponse,
    tags=["System"],
    summary="Health check endpoint",
    description="Returns backend operational status and ML model availability."
)
def health_check():
    """Verify backend health and model readiness."""
    loaded = is_model_loaded()
    return HealthResponse(
        status="healthy" if loaded else "degraded",
        model_loaded=loaded
    )


@app.post(
    "/api/predict",
    response_model=PredictionResponse,
    tags=["Inference"],
    summary="Predict customer churn risk and persist result",
    description="Calculates churn probability and retention risk level for a single customer, then records result in PostgreSQL."
)
def predict_churn(
    customer: CustomerChurnRequest,
    customer_id: Optional[str] = Query(None, description="Optional customer ID to associate with prediction"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Accepts 19 Telco customer features, runs inference through the trained pipeline,
    records the prediction to PostgreSQL, and returns authoritative probability, decision at threshold 0.35, and operational risk tier.
    """
    try:
        result = predict_single_customer(customer.model_dump())
    except FileNotFoundError as fnf_err:
        logger.error("Model artifact missing: %s", fnf_err)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="ML model artifact is currently unavailable."
        ) from fnf_err
    except Exception as exc:
        logger.error("Inference execution failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to execute model inference on input features."
        ) from exc

    # Persist prediction in PostgreSQL
    correlation_id = f"pred-{uuid.uuid4().hex[:12]}"
    try:
        target_cid = customer_id or f"CUST-{uuid.uuid4().hex[:8].upper()}"
        cust_obj = db.query(Customer).filter(Customer.customer_id == target_cid).first()
        if not cust_obj:
            c_dict = customer.model_dump()
            cust_obj = Customer(
                customer_id=target_cid,
                gender=c_dict["gender"],
                senior_citizen=c_dict["SeniorCitizen"],
                partner=c_dict["Partner"],
                dependents=c_dict["Dependents"],
                tenure=c_dict["tenure"],
                phone_service=c_dict["PhoneService"],
                multiple_lines=c_dict["MultipleLines"],
                internet_service=c_dict["InternetService"],
                online_security=c_dict["OnlineSecurity"],
                online_backup=c_dict["OnlineBackup"],
                device_protection=c_dict["DeviceProtection"],
                tech_support=c_dict["TechSupport"],
                streaming_tv=c_dict["StreamingTV"],
                streaming_movies=c_dict["StreamingMovies"],
                contract=c_dict["Contract"],
                paperless_billing=c_dict["PaperlessBilling"],
                payment_method=c_dict["PaymentMethod"],
                monthly_charges=c_dict["MonthlyCharges"],
                total_charges=c_dict["TotalCharges"]
            )
            db.add(cust_obj)
            db.flush()

        pred_record = Prediction(
            customer_id=cust_obj.customer_id,
            churn_probability=result["churn_probability"],
            prediction=result["prediction"],
            prediction_label=result["prediction_label"],
            risk_level=result["risk_level"],
            threshold=result["threshold"],
            model_name=result["model_name"],
            model_version=result["model_version"]
        )
        db.add(pred_record)
        db.commit()
    except Exception as db_err:
        db.rollback()
        logger.error(
            "Prediction persistence failed [correlation_id=%s]: %s",
            correlation_id,
            type(db_err).__name__
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction persistence error (correlation_id: {correlation_id}). Transaction rolled back."
        ) from None

    return PredictionResponse(**result)


@app.get(
    "/api/model-info",
    response_model=ModelInfoResponse,
    tags=["Model Info"],
    summary="Get model metrics and metadata",
    description="Returns versioned model metrics, parameters, and decision thresholds derived from Phase 1."
)
def model_info():
    """Expose validated Phase 1 model metadata to API clients."""
    try:
        info = get_model_information()
        return ModelInfoResponse(**info)
    except Exception as exc:
        logger.error("Failed to retrieve model info: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve model metadata."
        ) from exc


@app.get(
    "/api/model/feature-importance",
    response_model=FeatureImportanceResponse,
    tags=["Model Info"],
    summary="Get top churn drivers",
    description="Returns the top 10 feature importance rankings from the trained model."
)
def feature_importance():
    """Expose top 10 predictive churn drivers from model metadata."""
    try:
        drivers_data = get_feature_importances()
        return FeatureImportanceResponse(**drivers_data)
    except Exception as exc:
        logger.error("Failed to retrieve feature importance: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve feature importance."
        ) from exc
