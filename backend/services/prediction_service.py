"""
Prediction Service Module
Customer Churn Prediction & Retention System
Handles model artifact loading, schema validation, and inference execution.
"""

import os
import json
import logging
from typing import Dict, Any, Tuple, Optional, List
import pandas as pd
import joblib

logger = logging.getLogger("churn_service")

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.abspath(os.path.join(CURRENT_DIR, ".."))
DEFAULT_ARTIFACTS_DIR = os.path.join(BACKEND_DIR, "artifacts")

ARTIFACTS_DIR = os.getenv("ARTIFACTS_DIR", DEFAULT_ARTIFACTS_DIR)
PIPELINE_PATH = os.getenv("PIPELINE_PATH", os.path.join(ARTIFACTS_DIR, "churn_pipeline.joblib"))
METADATA_PATH = os.getenv("METADATA_PATH", os.path.join(ARTIFACTS_DIR, "model_metadata.json"))
SCHEMA_PATH = os.getenv("SCHEMA_PATH", os.path.join(ARTIFACTS_DIR, "feature_schema.json"))

# Cached singleton artifacts
_model = None
_metadata = None
_schema = None
_feature_names: Optional[List[str]] = None


def load_artifacts() -> Tuple[Any, Dict[str, Any], Dict[str, Any]]:
    """
    Load and cache the trained ML pipeline, model metadata, and feature schema contract.
    Ensures artifacts are loaded once and shared across requests.
    """
    global _model, _metadata, _schema, _feature_names

    if _model is None:
        if not os.path.exists(PIPELINE_PATH):
            logger.error("Model pipeline artifact not found at %s", PIPELINE_PATH)
            raise FileNotFoundError(f"Model pipeline artifact not found at {PIPELINE_PATH}")
        try:
            _model = joblib.load(PIPELINE_PATH)
            logger.info("Successfully loaded ML pipeline artifact: %s", PIPELINE_PATH)
        except Exception as exc:
            logger.error("Failed to deserialize model artifact: %s", exc)
            raise RuntimeError(f"Failed to deserialize model artifact: {exc}") from exc

    if _metadata is None:
        if not os.path.exists(METADATA_PATH):
            logger.error("Model metadata file not found at %s", METADATA_PATH)
            raise FileNotFoundError(f"Model metadata file not found at {METADATA_PATH}")
        with open(METADATA_PATH, "r", encoding="utf-8") as f:
            _metadata = json.load(f)
        logger.info("Loaded model metadata version %s", _metadata.get("model_version"))

    if _schema is None:
        if not os.path.exists(SCHEMA_PATH):
            logger.error("Feature schema file not found at %s", SCHEMA_PATH)
            raise FileNotFoundError(f"Feature schema file not found at {SCHEMA_PATH}")
        with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
            _schema = json.load(f)
        _feature_names = [feat["name"] for feat in _schema.get("features", [])]
        logger.info("Loaded feature schema with %d features", len(_feature_names))

    return _model, _metadata, _schema


def is_model_loaded() -> bool:
    """Check if model and metadata are successfully loaded in memory, loading if necessary."""
    global _model, _metadata, _schema
    if _model is None or _metadata is None or _schema is None:
        try:
            load_artifacts()
        except Exception:
            return False
    return _model is not None and _metadata is not None and _schema is not None


def determine_risk_level(probability: float) -> str:
    """
    Map churn probability to operational risk level.
    Business tiers:
      - LOW: proba < 0.35
      - MEDIUM: 0.35 <= proba < 0.65
      - HIGH: proba >= 0.65
    """
    if probability < 0.35:
        return "LOW"
    elif probability < 0.65:
        return "MEDIUM"
    else:
        return "HIGH"


def predict_single_customer(customer_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Execute real ML inference for a single customer payload.
    - Constructs DataFrame with exact 19 feature names from schema
    - Passes raw features directly into the saved sklearn ColumnTransformer + XGBoost pipeline
    - Extracts predict_proba()
    - Applies frozen threshold (0.35)
    - Returns structured response
    """
    model, metadata, schema = load_artifacts()

    threshold = metadata.get("retention_optimized_threshold", {}).get("recommended_threshold", 0.35)
    model_name = metadata.get("model_name", "XGBoost Classifier")
    model_version = metadata.get("model_version", "1.0.0")

    expected_features = [feat["name"] for feat in schema.get("features", [])]

    # Validate all expected features exist in the customer_data dictionary
    ordered_row = {col: customer_data[col] for col in expected_features}
    df_input = pd.DataFrame([ordered_row], columns=expected_features)

    # ML Inference via saved Pipeline (handles StandardScaler & OneHotEncoder internally)
    probas = model.predict_proba(df_input)[:, 1]
    churn_proba = float(probas[0])

    is_churn = int(churn_proba >= threshold)
    label = "Churn" if is_churn == 1 else "Retain"
    risk_level = determine_risk_level(churn_proba)

    return {
        "churn_probability": round(churn_proba, 4),
        "prediction": is_churn,
        "prediction_label": label,
        "risk_level": risk_level,
        "threshold": threshold,
        "model_name": model_name,
        "model_version": model_version
    }


def get_model_information() -> Dict[str, Any]:
    """Retrieve structured model metrics and metadata from model_metadata.json."""
    _, metadata, schema = load_artifacts()

    test_metrics = metadata.get("final_untouched_test_metrics", {}).get("selected_threshold_applied_once", {})
    data_split = metadata.get("data_split", {})

    return {
        "model_name": metadata.get("model_name", "XGBoost Customer Churn Classifier (Tuned)"),
        "model_version": metadata.get("model_version", "1.0.0"),
        "dataset_name": metadata.get("dataset_name", "IBM Telco Customer Churn"),
        "training_samples": data_split.get("train_samples", 5625),
        "test_samples": data_split.get("test_samples", 1407),
        "feature_count": schema.get("feature_count", 19),
        "accuracy": test_metrics.get("accuracy", 0.7768),
        "precision": test_metrics.get("precision", 0.5615),
        "recall": test_metrics.get("recall", 0.7326),
        "f1_score": test_metrics.get("f1", 0.6357),
        "roc_auc": test_metrics.get("roc_auc", 0.8396),
        "threshold": metadata.get("retention_optimized_threshold", {}).get("recommended_threshold", 0.35),
        "training_date": metadata.get("training_date_utc", "")
    }


def get_feature_importances() -> Dict[str, Any]:
    """Retrieve top 10 churn drivers documented in model metadata."""
    _, metadata, _ = load_artifacts()
    return {
        "model_name": metadata.get("model_name", "XGBoost Customer Churn Classifier (Tuned)"),
        "model_version": metadata.get("model_version", "1.0.0"),
        "top_churn_drivers": metadata.get("top_10_churn_drivers", [])
    }
