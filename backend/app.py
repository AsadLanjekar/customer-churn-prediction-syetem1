"""
Customer Churn Prediction & Retention System
FastAPI Backend Application & ML Inference Service
"""

import os
import logging
from contextlib import asynccontextmanager
from typing import List

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError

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
    logger.info("Initializing Customer Churn Prediction API...")
    try:
        load_artifacts()
        logger.info("ML pipeline artifacts loaded successfully into memory.")
    except Exception as exc:
        logger.error("Failed to load ML artifacts during startup: %s", exc)
    yield
    logger.info("Shutting down Customer Churn Prediction API.")


# Initialize FastAPI app
app = FastAPI(
    title="Customer Churn Prediction & Retention API",
    description="Production-grade ML inference service powering churn risk scoring and retention decisions.",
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
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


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
            "detail": "An internal error occurred while processing the prediction request."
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
    summary="Predict customer churn risk",
    description="Calculates churn probability and retention risk level for a single customer payload."
)
def predict_churn(customer: CustomerChurnRequest):
    """
    Accepts 19 Telco customer features, runs inference through the trained pipeline,
    and returns probability, decision at threshold 0.35, and operational risk tier.
    """
    try:
        result = predict_single_customer(customer.model_dump())
        return PredictionResponse(**result)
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
