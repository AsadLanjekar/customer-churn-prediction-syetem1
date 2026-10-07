"""
Customer Churn Prediction & Retention System
Inference Module & Script Wrapper
Exposes service methods from backend.services.prediction_service
"""

import sys
import json
from typing import Dict, Any

from backend.services.prediction_service import (
    load_artifacts,
    predict_single_customer,
    get_model_information,
    get_feature_importances,
    is_model_loaded
)


def predict_single(customer_data: Dict[str, Any]) -> Dict[str, Any]:
    """Compatibility wrapper for single customer prediction."""
    return predict_single_customer(customer_data)


if __name__ == "__main__":
    print("Testing backend.predict module...")
    model, meta, schema = load_artifacts()
    print(f"Model loaded: {type(model).__name__}")
    print(f"Model Name: {meta.get('model_name')}")
    print(f"Model Version: {meta.get('model_version')}")
    print(f"Threshold: {meta.get('retention_optimized_threshold', {}).get('recommended_threshold')}")
    print(f"Schema feature count: {schema.get('feature_count')}")

    sample_customer = {
        "tenure": 2,
        "MonthlyCharges": 85.50,
        "TotalCharges": 171.00,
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
        "StreamingTV": "No",
        "StreamingMovies": "No",
        "Contract": "Month-to-month",
        "PaperlessBilling": "Yes",
        "PaymentMethod": "Electronic check"
    }

    result = predict_single(sample_customer)
    print("Inference Test Result:")
    print(json.dumps(result, indent=2))
