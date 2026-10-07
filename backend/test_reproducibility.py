"""
Standalone Reproducibility & Pipeline Integrity Test
Customer Churn Prediction & Retention System (Phase 1)
"""

import os
import json
import joblib
import pandas as pd
import numpy as np

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DATA_PATH = os.path.join(PROJECT_ROOT, "Telco-Customer-Churn.csv")
ARTIFACTS_DIR = os.path.join(PROJECT_ROOT, "backend", "artifacts")
PIPELINE_PATH = os.path.join(ARTIFACTS_DIR, "churn_pipeline.joblib")
SCHEMA_PATH = os.path.join(ARTIFACTS_DIR, "feature_schema.json")
METADATA_PATH = os.path.join(ARTIFACTS_DIR, "model_metadata.json")


def run_tests():
    print("=" * 60)
    print("RUNNING PHASE 1 REPRODUCIBILITY & VALIDATION SUITE")
    print("=" * 60)

    # 1. Check Artifact Files Exist
    for path, name in [(PIPELINE_PATH, "Model Pipeline"), (SCHEMA_PATH, "Feature Schema"), (METADATA_PATH, "Metadata")]:
        assert os.path.exists(path), f"Missing artifact: {name} at {path}"
        print(f"[PASS] Artifact exists: {name} ({os.path.getsize(path)} bytes)")

    # 2. Load Artifacts
    pipeline = joblib.load(PIPELINE_PATH)
    with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
        schema = json.load(f)
    with open(METADATA_PATH, "r", encoding="utf-8") as f:
        metadata = json.load(f)

    print(f"[PASS] Pipeline loaded successfully (Type: {type(pipeline).__name__})")
    print(f"[PASS] Schema loaded: {schema['feature_count']} features registered")
    print(f"[PASS] Metadata loaded: Model version {metadata['model_version']}")

    # 3. Verify Schema Integrity
    expected_num = ["tenure", "MonthlyCharges", "TotalCharges"]
    assert set(schema["numerical_features"]) == set(expected_num), "Numerical features mismatch in schema!"
    assert schema["feature_count"] == 19, f"Expected 19 features, got {schema['feature_count']}"
    print("[PASS] Schema contracts match expected 19 Telco features")

    # 4. Load Raw Data & Prepare Test Samples
    df = pd.read_csv(DATA_PATH)
    df["TotalCharges"] = pd.to_numeric(df["TotalCharges"], errors="coerce")
    df = df.dropna(subset=["TotalCharges"]).copy()
    df["Churn"] = df["Churn"].map({"No": 0, "Yes": 1})

    feature_cols = [f["name"] for f in schema["features"]]

    # Pick 5 non-churn and 5 churn customers
    sample_non_churn = df[df["Churn"] == 0][feature_cols].iloc[0:5]
    sample_churn = df[df["Churn"] == 1][feature_cols].iloc[0:5]

    rec_threshold = metadata["retention_optimized_threshold"]["recommended_threshold"]
    print(f"\nEvaluating with Recommended Retention Threshold: {rec_threshold}")

    # Non-churn batch inference
    probas_nc = pipeline.predict_proba(sample_non_churn)[:, 1]
    for i, p in enumerate(probas_nc):
        assert 0.0 <= p <= 1.0, f"Probability out of bounds: {p}"
        flag = "Churn Risk" if p >= rec_threshold else "Low Risk"
        print(f"  Non-Churn Sample {i+1}: P(Churn) = {p:.4f} -> {flag}")

    # Churn batch inference
    probas_c = pipeline.predict_proba(sample_churn)[:, 1]
    for i, p in enumerate(probas_c):
        assert 0.0 <= p <= 1.0, f"Probability out of bounds: {p}"
        flag = "Churn Risk" if p >= rec_threshold else "Low Risk"
        print(f"  Churn Sample {i+1}:     P(Churn) = {p:.4f} -> {flag}")

    # 5. Determinism test: Predict twice, verify exact bitwise match
    p1 = pipeline.predict_proba(sample_churn)[:, 1]
    p2 = pipeline.predict_proba(sample_churn)[:, 1]
    np.testing.assert_array_equal(p1, p2, err_msg="Model predictions are non-deterministic!")
    print("\n[PASS] Model execution is 100% deterministic")

    # 6. Evaluation Artifacts Existence
    eval_files = [
        "model_comparison.png",
        "confusion_matrix.png",
        "roc_curve.png",
        "precision_recall_curve.png",
        "threshold_analysis.png",
        "feature_importance.png"
    ]
    eval_dir = os.path.join(ARTIFACTS_DIR, "evaluation")
    for ef in eval_files:
        ef_path = os.path.join(eval_dir, ef)
        assert os.path.exists(ef_path) and os.path.getsize(ef_path) > 0, f"Evaluation chart missing: {ef}"
        print(f"[PASS] Evaluation chart verified: {ef} ({os.path.getsize(ef_path)} bytes)")

    print("\n" + "=" * 60)
    print("ALL REPRODUCIBILITY & PIPELINE CHECKS PASSED")
    print("=" * 60)


if __name__ == "__main__":
    run_tests()
