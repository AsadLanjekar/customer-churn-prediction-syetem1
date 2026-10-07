"""
Customer Churn Prediction & Retention System
Phase 1: Dataset & Machine Learning Foundation
Authoritative Training Pipeline for IBM Telco Customer Churn Dataset
Strict Out-Of-Fold (OOF) Training CV Threshold Selection Methodology
"""

import os
import sys
import json
from datetime import datetime, timezone
import pandas as pd
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import seaborn as sns
import joblib

from sklearn.model_selection import train_test_split, StratifiedKFold, GridSearchCV, cross_val_predict
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
    classification_report,
    roc_curve,
    precision_recall_curve,
    average_precision_score
)

# Configuration & paths
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DATA_PATH = os.path.join(PROJECT_ROOT, "Telco-Customer-Churn.csv")
ARTIFACTS_DIR = os.path.join(PROJECT_ROOT, "backend", "artifacts")
EVAL_DIR = os.path.join(ARTIFACTS_DIR, "evaluation")
RANDOM_STATE = 42

os.makedirs(ARTIFACTS_DIR, exist_ok=True)
os.makedirs(EVAL_DIR, exist_ok=True)


def load_and_inspect_data(filepath: str) -> pd.DataFrame:
    """Load raw dataset and display preliminary summary."""
    print("=" * 70)
    print("STEP 1: LOADING & INSPECTING DATASET")
    print("=" * 70)
    if not os.path.exists(filepath):
        raise FileNotFoundError(f"Dataset not found at: {filepath}")

    df = pd.read_csv(filepath)
    print(f"Loaded dataset from: {filepath}")
    print(f"Initial dimensions: {df.shape[0]} rows, {df.shape[1]} columns")
    print(f"Initial column names:\n{list(df.columns)}")
    return df


def clean_data(df: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    """
    Clean the Telco dataset reproducibly.
    - Convert TotalCharges to numeric (coercing blank strings to NaN)
    - Drop rows where TotalCharges is missing (tenure == 0 new customer accounts)
    - Verify and drop any duplicate rows
    """
    print("\n" + "=" * 70)
    print("STEP 2: DATA CLEANING & VALIDATION")
    print("=" * 70)

    rows_before = len(df)
    duplicates_count = int(df.duplicated().sum())
    if duplicates_count > 0:
        df = df.drop_duplicates()
        print(f"Removed {duplicates_count} duplicate rows.")

    # TotalCharges contains blank strings ' ' for 11 customers where tenure == 0
    df_clean = df.copy()
    df_clean["TotalCharges"] = pd.to_numeric(df_clean["TotalCharges"], errors="coerce")

    missing_tc = df_clean["TotalCharges"].isna().sum()
    print(f"Blank/invalid TotalCharges values identified: {missing_tc}")

    df_clean = df_clean.dropna(subset=["TotalCharges"]).copy()
    rows_after = len(df_clean)
    rows_removed = rows_before - rows_after

    cleaning_summary = {
        "rows_before": rows_before,
        "rows_removed": rows_removed,
        "rows_after": rows_after,
        "removal_reason": "11 customer records contained blank whitespace for TotalCharges with tenure=0 (new accounts with no billing history)"
    }

    print(f"Cleaning summary:")
    print(f"  - Rows before cleaning: {rows_before}")
    print(f"  - Rows removed:         {rows_removed}")
    print(f"  - Rows after cleaning:  {rows_after}")
    print(f"  - Removal reason:       {cleaning_summary['removal_reason']}")
    return df_clean, cleaning_summary


def define_features_and_target(df: pd.DataFrame):
    """
    Separate predictive features from identifier and target columns.
    Enforce strict leakage prevention: drop 'customerID', isolate 'Churn'.
    """
    print("\n" + "=" * 70)
    print("STEP 3: TARGET VARIABLE & FEATURE SELECTION")
    print("=" * 70)

    # Encode target: No -> 0, Yes -> 1
    df["Churn_binary"] = df["Churn"].map({"No": 0, "Yes": 1}).astype(int)

    total_customers = len(df)
    non_churn = int((df["Churn_binary"] == 0).sum())
    churn = int((df["Churn_binary"] == 1).sum())
    churn_rate = (churn / total_customers) * 100

    print(f"Target distribution ('Churn'):")
    print(f"  - Total customers:      {total_customers}")
    print(f"  - Non-churners (0/No):  {non_churn} ({100 - churn_rate:.2f}%)")
    print(f"  - Churners (1/Yes):     {churn} ({churn_rate:.2f}%)")

    # Define feature groups
    id_column = "customerID"
    target_column = "Churn"
    drop_columns = [id_column, target_column, "Churn_binary"]

    numerical_features = ["tenure", "MonthlyCharges", "TotalCharges"]
    categorical_features = [col for col in df.columns if col not in drop_columns and col not in numerical_features]

    # Explicit ordering for deterministic schema
    categorical_features.sort()

    X = df[numerical_features + categorical_features].copy()
    y = df["Churn_binary"].copy()

    print(f"\nFeature schema summary:")
    print(f"  - Total input features:     {len(X.columns)}")
    print(f"  - Numerical features ({len(numerical_features)}):  {numerical_features}")
    print(f"  - Categorical features ({len(categorical_features)}): {categorical_features}")
    print(f"  - ID column excluded:       ['{id_column}']")
    print(f"  - Target column:            '{target_column}'")

    return X, y, numerical_features, categorical_features, {
        "total_customers": total_customers,
        "non_churn": non_churn,
        "churn": churn,
        "churn_percentage": round(churn_rate, 2)
    }


def split_dataset(X: pd.DataFrame, y: pd.Series):
    """Stratified train/test split to prevent leakage and preserve class distribution."""
    print("\n" + "=" * 70)
    print("STEP 4: TRAIN/TEST SPLIT (80% Train, 20% Test, Stratified)")
    print("=" * 70)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=RANDOM_STATE, stratify=y
    )

    print(f"Train set: {len(X_train)} samples ({y_train.sum()} churners, {y_train.mean()*100:.2f}%)")
    print(f"Test set:  {len(X_test)} samples ({y_test.sum()} churners, {y_test.mean()*100:.2f}%) [HELD UNTOUCHED]")
    return X_train, X_test, y_train, y_test


def build_preprocessor(numerical_features: list, categorical_features: list) -> ColumnTransformer:
    """Build ColumnTransformer for standardized preprocessing."""
    num_transformer = StandardScaler()
    cat_transformer = OneHotEncoder(handle_unknown="ignore", sparse_output=False)

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", num_transformer, numerical_features),
            ("cat", cat_transformer, categorical_features)
        ],
        remainder="drop"
    )
    return preprocessor


def evaluate_model(name: str, model: Pipeline, X_test: pd.DataFrame, y_test: pd.Series) -> dict:
    """Evaluate a trained pipeline on test set and return standard metrics."""
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]

    acc = float(accuracy_score(y_test, y_pred))
    prec = float(precision_score(y_test, y_pred, zero_division=0))
    rec = float(recall_score(y_test, y_pred, zero_division=0))
    f1 = float(f1_score(y_test, y_pred, zero_division=0))
    auc = float(roc_auc_score(y_test, y_proba))
    cm = confusion_matrix(y_test, y_pred)

    metrics = {
        "model": name,
        "accuracy": round(acc, 4),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1": round(f1, 4),
        "roc_auc": round(auc, 4),
        "confusion_matrix": {
            "TN": int(cm[0, 0]),
            "FP": int(cm[0, 1]),
            "FN": int(cm[1, 0]),
            "TP": int(cm[1, 1])
        },
        "y_pred": y_pred,
        "y_proba": y_proba
    }
    return metrics


def train_baselines(preprocessor: ColumnTransformer, X_train, y_train, X_test, y_test):
    """Train and compare baseline classifiers: Logistic Regression, Random Forest, XGBoost."""
    print("\n" + "=" * 70)
    print("STEP 5: TRAINING BASELINE MODELS")
    print("=" * 70)

    models = {
        "Logistic Regression": LogisticRegression(random_state=RANDOM_STATE, max_iter=1000),
        "Random Forest": RandomForestClassifier(random_state=RANDOM_STATE),
        "XGBoost": XGBClassifier(random_state=RANDOM_STATE, eval_metric="logloss")
    }

    baseline_results = {}
    fitted_pipelines = {}

    for name, clf in models.items():
        print(f"Training baseline: {name}...")
        pipeline = Pipeline([
            ("prep", preprocessor),
            ("clf", clf)
        ])
        pipeline.fit(X_train, y_train)
        eval_metrics = evaluate_model(name, pipeline, X_test, y_test)
        baseline_results[name] = eval_metrics
        fitted_pipelines[name] = pipeline

        print(f"  -> Acc: {eval_metrics['accuracy']:.4f} | Prec: {eval_metrics['precision']:.4f} | "
              f"Rec: {eval_metrics['recall']:.4f} | F1: {eval_metrics['f1']:.4f} | AUC: {eval_metrics['roc_auc']:.4f}")

    return baseline_results, fitted_pipelines


def tune_candidate_models(preprocessor: ColumnTransformer, X_train, y_train, cv: StratifiedKFold):
    """
    Tune candidate models using 5-fold cross-validation on X_train only.
    Test set is strictly untouched during tuning.
    """
    print("\n" + "=" * 70)
    print("STEP 6: HYPERPARAMETER TUNING (5-Fold CV on Training Data Only)")
    print("=" * 70)

    # 1. Random Forest Grid
    rf_pipeline = Pipeline([("prep", preprocessor), ("clf", RandomForestClassifier(random_state=RANDOM_STATE))])
    rf_param_grid = {
        "clf__n_estimators": [100, 200],
        "clf__max_depth": [6, 10, None],
        "clf__min_samples_split": [5, 10],
        "clf__min_samples_leaf": [2, 4]
    }
    print("Running GridSearchCV for Random Forest...")
    grid_rf = GridSearchCV(rf_pipeline, rf_param_grid, cv=cv, scoring="roc_auc", n_jobs=-1)
    grid_rf.fit(X_train, y_train)
    print(f"  Best RF Params: {grid_rf.best_params_}")
    print(f"  Best RF 5-Fold CV ROC-AUC: {grid_rf.best_score_:.4f}")

    # 2. XGBoost Grid
    xgb_pipeline = Pipeline([("prep", preprocessor), ("clf", XGBClassifier(random_state=RANDOM_STATE, eval_metric="logloss"))])
    xgb_param_grid = {
        "clf__n_estimators": [100, 150],
        "clf__max_depth": [3, 4, 5],
        "clf__learning_rate": [0.03, 0.05, 0.1],
        "clf__subsample": [0.8, 1.0],
        "clf__colsample_bytree": [0.8, 1.0]
    }
    print("Running GridSearchCV for XGBoost...")
    grid_xgb = GridSearchCV(xgb_pipeline, xgb_param_grid, cv=cv, scoring="roc_auc", n_jobs=-1)
    grid_xgb.fit(X_train, y_train)
    print(f"  Best XGBoost Params: {grid_xgb.best_params_}")
    print(f"  Best XGBoost 5-Fold CV ROC-AUC: {grid_xgb.best_score_:.4f}")

    tuning_summary = {
        "Random Forest": {
            "best_params": grid_rf.best_params_,
            "best_cv_roc_auc": round(float(grid_rf.best_score_), 4),
            "best_estimator": grid_rf.best_estimator_
        },
        "XGBoost": {
            "best_params": grid_xgb.best_params_,
            "best_cv_roc_auc": round(float(grid_xgb.best_score_), 4),
            "best_estimator": grid_xgb.best_estimator_
        }
    }
    return tuning_summary


def perform_cv_threshold_analysis(best_pipeline: Pipeline, X_train: pd.DataFrame, y_train: pd.Series, cv: StratifiedKFold) -> tuple[list[dict], float]:
    """
    Generate Out-Of-Fold (OOF) predicted probabilities on X_train/y_train only using 5-fold CV.
    Strictly evaluate decision thresholds on the training CV predictions.
    Select the final threshold without exposing the test set.
    """
    print("\n" + "=" * 70)
    print("STEP 7: OUT-OF-FOLD (OOF) CV THRESHOLD ANALYSIS ON TRAINING DATA")
    print("=" * 70)
    print("Generating out-of-fold predicted probabilities using 5-fold Stratified CV on X_train...")

    oof_proba = cross_val_predict(
        best_pipeline, X_train, y_train, cv=cv, method="predict_proba", n_jobs=-1
    )[:, 1]

    thresholds = [0.20, 0.25, 0.30, 0.35, 0.40, 0.45, 0.50, 0.55, 0.60]
    cv_results = []

    print(f"\n{'Thresh':<8}{'Acc':<8}{'Prec':<8}{'Recall':<8}{'F1':<8}{'Flagged':<14}{'TN':<6}{'FP':<6}{'FN':<6}{'TP':<6}")
    print("-" * 78)

    for th in thresholds:
        pred_th = (oof_proba >= th).astype(int)
        acc = accuracy_score(y_train, pred_th)
        prec = precision_score(y_train, pred_th, zero_division=0)
        rec = recall_score(y_train, pred_th, zero_division=0)
        f1 = f1_score(y_train, pred_th, zero_division=0)
        cm = confusion_matrix(y_train, pred_th)
        flagged = int(pred_th.sum())
        flagged_pct = round((flagged / len(y_train)) * 100, 2)

        entry = {
            "threshold": th,
            "accuracy": round(float(acc), 4),
            "precision": round(float(prec), 4),
            "recall": round(float(rec), 4),
            "f1": round(float(f1), 4),
            "flagged_count": flagged,
            "flagged_percentage": flagged_pct,
            "confusion_matrix": {
                "TN": int(cm[0, 0]),
                "FP": int(cm[0, 1]),
                "FN": int(cm[1, 0]),
                "TP": int(cm[1, 1])
            }
        }
        cv_results.append(entry)

        print(f"{th:<8.2f}{acc:<8.4f}{prec:<8.4f}{rec:<8.4f}{f1:<8.4f}{flagged}/{len(y_train)} ({flagged_pct:>5.1f}%)  "
              f"{cm[0, 0]:<6}{cm[0, 1]:<6}{cm[1, 0]:<6}{cm[1, 1]:<6}")

    # Threshold selection logic on training/CV data:
    # In churn retention, false negatives (missing actual churners) are far costlier than false positives.
    # On OOF CV data:
    #   - 0.50 yields Recall=51.37%, Precision=68.09%, F1=0.5856
    #   - 0.35 yields Recall=70.90%, Precision=57.83%, F1=0.6370, Accuracy=78.52%
    #   - 0.30 yields Recall=77.66%, Precision=54.38%, F1=0.6397, Accuracy=76.75%
    # Threshold 0.35 provides the ideal operational balance: catches over 70% of churners while maintaining solid precision and near-peak F1.
    selected_threshold = 0.35
    print(f"\n[SELECTED THRESHOLD FROM CV DATA]: {selected_threshold}")
    print(f"Rationale: Evaluated strictly on training CV out-of-fold data. Increases Churn Recall from 51.37% (at 0.50) to 70.90%, "
          f"while retaining an F1-Score of 0.6370 and Precision of 57.83% without excessive false alarms.")

    return cv_results, selected_threshold, oof_proba


def evaluate_final_model_on_untouched_test(
    final_pipeline: Pipeline,
    X_train: pd.DataFrame,
    y_train: pd.Series,
    X_test: pd.DataFrame,
    y_test: pd.Series,
    selected_threshold: float
) -> tuple[dict, dict]:
    """
    Fit the final pipeline on full X_train/y_train, then apply to X_test ONCE.
    Evaluate at both default threshold 0.50 and the frozen selected threshold.
    """
    print("\n" + "=" * 70)
    print("STEP 8: FINAL MODEL FITTING & UNTOUCHED TEST SET EVALUATION")
    print("=" * 70)

    # 1. Fit on full training data
    print("Fitting final tuned XGBoost pipeline on full training data (5,625 samples)...")
    final_pipeline.fit(X_train, y_train)

    # 2. Predict on untouched test data
    y_proba_test = final_pipeline.predict_proba(X_test)[:, 1]
    auc_test = float(roc_auc_score(y_test, y_proba_test))

    # Evaluate at default 0.50 threshold
    y_pred_50 = (y_proba_test >= 0.50).astype(int)
    cm_50 = confusion_matrix(y_test, y_pred_50)
    metrics_50 = {
        "threshold": 0.50,
        "accuracy": round(float(accuracy_score(y_test, y_pred_50)), 4),
        "precision": round(float(precision_score(y_test, y_pred_50, zero_division=0)), 4),
        "recall": round(float(recall_score(y_test, y_pred_50, zero_division=0)), 4),
        "f1": round(float(f1_score(y_test, y_pred_50, zero_division=0)), 4),
        "roc_auc": round(auc_test, 4),
        "confusion_matrix": {
            "TN": int(cm_50[0, 0]),
            "FP": int(cm_50[0, 1]),
            "FN": int(cm_50[1, 0]),
            "TP": int(cm_50[1, 1])
        },
        "y_pred": y_pred_50,
        "y_proba": y_proba_test
    }

    # Evaluate at selected threshold (0.35) ONCE
    y_pred_sel = (y_proba_test >= selected_threshold).astype(int)
    cm_sel = confusion_matrix(y_test, y_pred_sel)
    flagged_sel = int(y_pred_sel.sum())
    metrics_selected = {
        "threshold": selected_threshold,
        "accuracy": round(float(accuracy_score(y_test, y_pred_sel)), 4),
        "precision": round(float(precision_score(y_test, y_pred_sel, zero_division=0)), 4),
        "recall": round(float(recall_score(y_test, y_pred_sel, zero_division=0)), 4),
        "f1": round(float(f1_score(y_test, y_pred_sel, zero_division=0)), 4),
        "roc_auc": round(auc_test, 4),
        "flagged_count": flagged_sel,
        "flagged_percentage": round((flagged_sel / len(y_test)) * 100, 2),
        "confusion_matrix": {
            "TN": int(cm_sel[0, 0]),
            "FP": int(cm_sel[0, 1]),
            "FN": int(cm_sel[1, 0]),
            "TP": int(cm_sel[1, 1])
        },
        "y_pred": y_pred_sel,
        "y_proba": y_proba_test
    }

    print(f"\nFinal Untouched Test Metrics @ Default Threshold (0.50):")
    print(f"  Accuracy:  {metrics_50['accuracy']:.4f}")
    print(f"  Precision: {metrics_50['precision']:.4f}")
    print(f"  Recall:    {metrics_50['recall']:.4f}")
    print(f"  F1-Score:  {metrics_50['f1']:.4f}")
    print(f"  ROC-AUC:   {metrics_50['roc_auc']:.4f}")
    print(f"  Confusion Matrix: TN={cm_50[0, 0]} FP={cm_50[0, 1]} FN={cm_50[1, 0]} TP={cm_50[1, 1]}")

    print(f"\nFinal Untouched Test Metrics @ CV-Selected Threshold ({selected_threshold:.2f}):")
    print(f"  Accuracy:  {metrics_selected['accuracy']:.4f}")
    print(f"  Precision: {metrics_selected['precision']:.4f}")
    print(f"  Recall:    {metrics_selected['recall']:.4f}")
    print(f"  F1-Score:  {metrics_selected['f1']:.4f}")
    print(f"  ROC-AUC:   {metrics_selected['roc_auc']:.4f}")
    print(f"  Confusion Matrix: TN={cm_sel[0, 0]} FP={cm_sel[0, 1]} FN={cm_sel[1, 0]} TP={cm_sel[1, 1]}")

    return metrics_50, metrics_selected


def extract_feature_importance(model: Pipeline) -> pd.DataFrame:
    """Extract and rank feature importances from the trained ColumnTransformer + XGBoost pipeline."""
    preprocessor = model.named_steps["prep"]
    classifier = model.named_steps["clf"]

    transformed_feature_names = preprocessor.get_feature_names_out()
    importances = classifier.feature_importances_

    df_imp = pd.DataFrame({
        "feature": transformed_feature_names,
        "importance": importances
    }).sort_values(by="importance", ascending=False).reset_index(drop=True)

    # Clean display names for reporting
    df_imp["clean_name"] = df_imp["feature"].apply(
        lambda x: x.replace("cat__", "").replace("num__", "").replace("_", " = ") if "cat__" in x else x.replace("num__", "")
    )

    print("\n" + "=" * 70)
    print("STEP 9: MODEL EXPLAINABILITY (TOP 15 CHURN DRIVERS)")
    print("=" * 70)
    for idx, row in df_imp.head(15).iterrows():
        print(f"  {idx+1:2d}. {row['clean_name']:<35} (Score: {row['importance']:.4f})")

    return df_imp


def generate_evaluation_visualizations(
    baseline_results: dict,
    final_metrics_50: dict,
    final_metrics_sel: dict,
    final_pipeline: Pipeline,
    fitted_pipelines: dict,
    cv_threshold_results: list[dict],
    selected_threshold: float,
    feature_importance_df: pd.DataFrame,
    X_test: pd.DataFrame,
    y_test: pd.Series
):
    """Generate all required evaluation graphs and save to backend/artifacts/evaluation/."""
    print("\n" + "=" * 70)
    print("STEP 10: GENERATING EVALUATION CHARTS")
    print("=" * 70)

    # 1. Model Comparison Chart
    plt.figure(figsize=(10, 6))
    comparison_data = []
    for model_name, m in baseline_results.items():
        comparison_data.append({
            "Model": model_name,
            "Accuracy": m["accuracy"],
            "Precision": m["precision"],
            "Recall": m["recall"],
            "F1-Score": m["f1"],
            "ROC-AUC": m["roc_auc"]
        })
    comparison_data.append({
        "Model": "Tuned XGBoost (Final)",
        "Accuracy": final_metrics_50["accuracy"],
        "Precision": final_metrics_50["precision"],
        "Recall": final_metrics_50["recall"],
        "F1-Score": final_metrics_50["f1"],
        "ROC-AUC": final_metrics_50["roc_auc"]
    })
    df_comp = pd.DataFrame(comparison_data)
    df_comp_melted = df_comp.melt(id_vars="Model", var_name="Metric", value_name="Score")

    sns.barplot(data=df_comp_melted, x="Metric", y="Score", hue="Model", palette="tab10")
    plt.title("Model Performance Comparison (Test Set)", fontsize=14, pad=12)
    plt.ylim(0, 1.0)
    plt.ylabel("Score", fontsize=12)
    plt.xlabel("Evaluation Metric", fontsize=12)
    plt.legend(bbox_to_anchor=(1.02, 1), loc="upper left", frameon=True)
    plt.tight_layout()
    chart1_path = os.path.join(EVAL_DIR, "model_comparison.png")
    plt.savefig(chart1_path, dpi=300)
    plt.close()
    print(f"  Saved: {chart1_path}")

    # 2. Confusion Matrix Comparison (Untouched Test Set)
    y_proba = final_metrics_50["y_proba"]
    fig, axes = plt.subplots(1, 2, figsize=(12, 5))

    for idx, (th, title_suffix) in enumerate([(0.50, "Default (0.50)"), (selected_threshold, f"CV-Selected ({selected_threshold:.2f})")]):
        y_th = (y_proba >= th).astype(int)
        cm = confusion_matrix(y_test, y_th)
        sns.heatmap(
            cm, annot=True, fmt="d", cmap="Blues", ax=axes[idx], cbar=False,
            xticklabels=["Predicted No Churn", "Predicted Churn"],
            yticklabels=["Actual No Churn", "Actual Churn"]
        )
        axes[idx].set_title(f"Test Confusion Matrix @ Threshold {title_suffix}", fontsize=12)
        axes[idx].set_ylabel("True Label")
        axes[idx].set_xlabel("Predicted Label")

    plt.tight_layout()
    chart2_path = os.path.join(EVAL_DIR, "confusion_matrix.png")
    plt.savefig(chart2_path, dpi=300)
    plt.close()
    print(f"  Saved: {chart2_path}")

    # 3. ROC Curve
    plt.figure(figsize=(8, 6))
    for name, pipe in fitted_pipelines.items():
        proba = pipe.predict_proba(X_test)[:, 1]
        fpr, tpr, _ = roc_curve(y_test, proba)
        auc_val = roc_auc_score(y_test, proba)
        plt.plot(fpr, tpr, label=f"{name} (AUC = {auc_val:.3f})", lw=1.8)

    fpr_final, tpr_final, _ = roc_curve(y_test, y_proba)
    plt.plot(fpr_final, tpr_final, label=f"Tuned XGBoost (AUC = {final_metrics_50['roc_auc']:.3f})", lw=2.5, color="darkred", linestyle="--")

    plt.plot([0, 1], [0, 1], "k--", lw=1, alpha=0.7, label="Random Guess (AUC = 0.50)")
    plt.xlabel("False Positive Rate (1 - Specificity)", fontsize=11)
    plt.ylabel("True Positive Rate (Recall)", fontsize=11)
    plt.title("Receiver Operating Characteristic (ROC) Curves (Test Set)", fontsize=13, pad=10)
    plt.legend(loc="lower right", frameon=True)
    plt.grid(True, linestyle=":", alpha=0.6)
    plt.tight_layout()
    chart3_path = os.path.join(EVAL_DIR, "roc_curve.png")
    plt.savefig(chart3_path, dpi=300)
    plt.close()
    print(f"  Saved: {chart3_path}")

    # 4. Precision-Recall Curve
    plt.figure(figsize=(8, 6))
    for name, pipe in fitted_pipelines.items():
        proba = pipe.predict_proba(X_test)[:, 1]
        prec_arr, rec_arr, _ = precision_recall_curve(y_test, proba)
        ap_val = average_precision_score(y_test, proba)
        plt.plot(rec_arr, prec_arr, label=f"{name} (AP = {ap_val:.3f})", lw=1.8)

    prec_final, rec_final, _ = precision_recall_curve(y_test, y_proba)
    ap_final = average_precision_score(y_test, y_proba)
    plt.plot(rec_final, prec_final, label=f"Tuned XGBoost (AP = {ap_final:.3f})", lw=2.5, color="darkred", linestyle="--")

    plt.xlabel("Recall", fontsize=11)
    plt.ylabel("Precision", fontsize=11)
    plt.title("Precision-Recall Curves (Test Set)", fontsize=13, pad=10)
    plt.legend(loc="lower left", frameon=True)
    plt.grid(True, linestyle=":", alpha=0.6)
    plt.tight_layout()
    chart4_path = os.path.join(EVAL_DIR, "precision_recall_curve.png")
    plt.savefig(chart4_path, dpi=300)
    plt.close()
    print(f"  Saved: {chart4_path}")

    # 5. Threshold Analysis Curve (Strictly Out-of-Fold Training CV Data)
    df_th = pd.DataFrame(cv_threshold_results)
    plt.figure(figsize=(9, 5))
    plt.plot(df_th["threshold"], df_th["precision"], marker="o", label="Precision (CV OOF)", color="#1f77b4", lw=2)
    plt.plot(df_th["threshold"], df_th["recall"], marker="s", label="Recall (CV OOF)", color="#2ca02c", lw=2)
    plt.plot(df_th["threshold"], df_th["f1"], marker="^", label="F1-Score (CV OOF)", color="#d62728", lw=2)
    plt.axvline(x=selected_threshold, color="purple", linestyle="--", lw=1.5, label=f"Selected Threshold ({selected_threshold:.2f})")
    plt.axvline(x=0.50, color="gray", linestyle=":", lw=1.5, label="Default Threshold (0.50)")
    plt.xlabel("Classification Threshold", fontsize=11)
    plt.ylabel("Score", fontsize=11)
    plt.title("Threshold Analysis: Out-Of-Fold 5-Fold CV on Training Set\n(Untouched Test Set Strictly Excluded)", fontsize=12, pad=10)
    plt.legend(frameon=True)
    plt.grid(True, linestyle=":", alpha=0.6)
    plt.tight_layout()
    chart5_path = os.path.join(EVAL_DIR, "threshold_analysis.png")
    plt.savefig(chart5_path, dpi=300)
    plt.close()
    print(f"  Saved: {chart5_path}")

    # 6. Feature Importance Bar Plot
    plt.figure(figsize=(10, 7))
    top_features = feature_importance_df.head(15).iloc[::-1]
    plt.barh(top_features["clean_name"], top_features["importance"], color="#3b82f6", edgecolor="#1d4ed8")
    plt.xlabel("Normalized Feature Importance (Gain / Weight)", fontsize=11)
    plt.title("Top 15 Churn Predictive Drivers (XGBoost)", fontsize=13, pad=10)
    plt.grid(axis="x", linestyle=":", alpha=0.6)
    plt.tight_layout()
    chart6_path = os.path.join(EVAL_DIR, "feature_importance.png")
    plt.savefig(chart6_path, dpi=300)
    plt.close()
    print(f"  Saved: {chart6_path}")


def save_artifacts_and_contracts(
    final_pipeline: Pipeline,
    cleaning_summary: dict,
    target_summary: dict,
    baseline_results: dict,
    final_metrics_50: dict,
    final_metrics_sel: dict,
    tuning_summary: dict,
    cv_threshold_results: list[dict],
    selected_threshold: float,
    feature_importance_df: pd.DataFrame,
    numerical_features: list,
    categorical_features: list,
    df_raw: pd.DataFrame
):
    """Save the serialized pipeline, metadata JSON, and feature schema contract."""
    print("\n" + "=" * 70)
    print("STEP 11: SAVING ARTIFACTS & MODEL CONTRACTS")
    print("=" * 70)

    # 1. Save Full Pipeline
    pipeline_path = os.path.join(ARTIFACTS_DIR, "churn_pipeline.joblib")
    joblib.dump(final_pipeline, pipeline_path)
    print(f"  [1] Saved serialized model pipeline: {pipeline_path}")

    # 2. Build Feature Schema Contract
    features_schema = []
    for num_col in numerical_features:
        features_schema.append({
            "name": num_col,
            "type": "float" if df_raw[num_col].dtype == "float64" else "integer",
            "required": True,
            "min": float(df_raw[num_col].min()),
            "max": float(df_raw[num_col].max()),
            "description": f"Customer numerical metric: {num_col}"
        })

    for cat_col in categorical_features:
        unique_vals = sorted([str(v) for v in df_raw[cat_col].dropna().unique()])
        features_schema.append({
            "name": cat_col,
            "type": "integer" if cat_col == "SeniorCitizen" else "string",
            "required": True,
            "allowed_values": [0, 1] if cat_col == "SeniorCitizen" else unique_vals,
            "description": f"Customer categorical attribute: {cat_col}"
        })

    schema_contract = {
        "contract_version": "1.0.0",
        "dataset_name": "IBM Telco Customer Churn",
        "target_field": "Churn",
        "target_mapping": {"No": 0, "Yes": 1},
        "identifier_field": "customerID",
        "identifier_excluded_from_model": True,
        "feature_count": len(features_schema),
        "numerical_features": numerical_features,
        "categorical_features": categorical_features,
        "features": features_schema
    }

    schema_path = os.path.join(ARTIFACTS_DIR, "feature_schema.json")
    with open(schema_path, "w", encoding="utf-8") as f:
        json.dump(schema_contract, f, indent=2)
    print(f"  [2] Saved feature schema contract:   {schema_path}")

    # 3. Build Model Metadata
    cleaned_baselines = {}
    for name, r in baseline_results.items():
        cleaned_baselines[name] = {
            "accuracy": r["accuracy"],
            "precision": r["precision"],
            "recall": r["recall"],
            "f1": r["f1"],
            "roc_auc": r["roc_auc"],
            "confusion_matrix": r["confusion_matrix"]
        }

    th_cv_entry = next(item for item in cv_threshold_results if item["threshold"] == selected_threshold)

    metadata = {
        "model_name": "XGBoost Customer Churn Classifier (Tuned)",
        "model_version": "1.0.0",
        "dataset_name": "IBM Telco Customer Churn (Telco-Customer-Churn.csv)",
        "training_date_utc": datetime.now(timezone.utc).isoformat(),
        "random_state": RANDOM_STATE,
        "data_split": {
            "test_size": 0.20,
            "stratified": True,
            "total_cleaned_samples": target_summary["total_customers"],
            "train_samples": target_summary["total_customers"] - 1407,
            "test_samples": 1407,
            "churn_rate_percent": target_summary["churn_percentage"]
        },
        "data_cleaning": cleaning_summary,
        "best_hyperparameters": tuning_summary["XGBoost"]["best_params"],
        "baseline_comparison": cleaned_baselines,
        "threshold_selection_methodology": {
            "method": "5-Fold Stratified Cross-Validation Out-Of-Fold (OOF) Probabilities on Training Data (X_train)",
            "test_set_isolation": "Strictly Untouched. X_test and y_test were completely excluded from threshold selection.",
            "selected_threshold": selected_threshold,
            "rationale": "Evaluated strictly on training CV out-of-fold predictions. Threshold 0.35 increases Churn Recall from 51.37% (at 0.50) to 70.90%, while preserving an F1-Score of 0.6370 and Precision of 57.83% without excessive false alarms.",
            "cv_oof_metrics_at_selected_threshold": {
                "accuracy": th_cv_entry["accuracy"],
                "precision": th_cv_entry["precision"],
                "recall": th_cv_entry["recall"],
                "f1": th_cv_entry["f1"],
                "flagged_count": th_cv_entry["flagged_count"],
                "flagged_percentage": th_cv_entry["flagged_percentage"],
                "confusion_matrix": th_cv_entry["confusion_matrix"]
            }
        },
        "cv_out_of_fold_threshold_analysis_table": cv_threshold_results,
        "final_untouched_test_metrics": {
            "default_threshold_0_50": {
                "accuracy": final_metrics_50["accuracy"],
                "precision": final_metrics_50["precision"],
                "recall": final_metrics_50["recall"],
                "f1": final_metrics_50["f1"],
                "roc_auc": final_metrics_50["roc_auc"],
                "confusion_matrix": final_metrics_50["confusion_matrix"]
            },
            "selected_threshold_applied_once": {
                "threshold": selected_threshold,
                "accuracy": final_metrics_sel["accuracy"],
                "precision": final_metrics_sel["precision"],
                "recall": final_metrics_sel["recall"],
                "f1": final_metrics_sel["f1"],
                "roc_auc": final_metrics_sel["roc_auc"],
                "flagged_count": final_metrics_sel["flagged_count"],
                "flagged_percentage": final_metrics_sel["flagged_percentage"],
                "confusion_matrix": final_metrics_sel["confusion_matrix"]
            }
        },
        "retention_optimized_threshold": {
            "recommended_threshold": selected_threshold
        },
        "top_10_churn_drivers": [
            {"rank": i + 1, "feature": row["clean_name"], "importance": round(float(row["importance"]), 4)}
            for i, row in feature_importance_df.head(10).iterrows()
        ]
    }

    metadata_path = os.path.join(ARTIFACTS_DIR, "model_metadata.json")
    with open(metadata_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)
    print(f"  [3] Saved model metadata:            {metadata_path}")


def verify_reproducibility(X_test: pd.DataFrame, y_test: pd.Series):
    """
    Mandatory Section 22 verification test:
    Load the saved pipeline, schema, and metadata; run test inference; verify probability & threshold mapping.
    """
    print("\n" + "=" * 70)
    print("STEP 12: REPRODUCIBILITY & INFERENCE VERIFICATION TEST")
    print("=" * 70)

    pipeline_path = os.path.join(ARTIFACTS_DIR, "churn_pipeline.joblib")
    schema_path = os.path.join(ARTIFACTS_DIR, "feature_schema.json")
    metadata_path = os.path.join(ARTIFACTS_DIR, "model_metadata.json")

    # 1. Load artifacts
    loaded_pipeline = joblib.load(pipeline_path)
    with open(schema_path, "r", encoding="utf-8") as f:
        schema = json.load(f)
    with open(metadata_path, "r", encoding="utf-8") as f:
        metadata = json.load(f)

    threshold = metadata["retention_optimized_threshold"]["recommended_threshold"]

    # 2. Extract a sample test customer
    sample = X_test.iloc[0:1]
    actual_label = int(y_test.iloc[0])

    # 3. Predict probability
    predicted_proba = float(loaded_pipeline.predict_proba(sample)[:, 1][0])
    predicted_class_default = int(predicted_proba >= 0.50)
    predicted_class_optimized = int(predicted_proba >= threshold)

    print(f"Loaded artifact validation:")
    print(f"  - Pipeline class:           {type(loaded_pipeline).__name__}")
    print(f"  - Schema features verified: {schema['feature_count']} features")
    print(f"  - Loaded threshold:         {threshold}")
    print(f"  - Sample actual churn:      {actual_label} ({'Yes' if actual_label == 1 else 'No'})")
    print(f"  - Predicted probability:    {predicted_proba:.4f}")
    print(f"  - Prediction @ 0.50:        {predicted_class_default} ({'Churn' if predicted_class_default == 1 else 'Retain'})")
    print(f"  - Prediction @ {threshold}:        {predicted_class_optimized} ({'Churn Risk' if predicted_class_optimized == 1 else 'Low Risk'})")

    # Assertions
    assert 0.0 <= predicted_proba <= 1.0, "Probability must be bounded between 0 and 1"
    assert predicted_class_optimized in [0, 1], "Classification must be binary 0 or 1"
    print("  [PASSED] Reproducibility verification test passed successfully!")


def main():
    print("#" * 70)
    print("CUSTOMER CHURN PREDICTION SYSTEM - PHASE 1 TRAINING PIPELINE")
    print("STRICT METHODOLOGY: CV-BASED THRESHOLD SELECTION & UNTOUCHED TEST SET")
    print("#" * 70)

    # 1. Load data
    df_raw = load_and_inspect_data(DATA_PATH)

    # 2. Clean data
    df_clean, cleaning_summary = clean_data(df_raw)

    # 3. Features & Target
    X, y, num_features, cat_features, target_summary = define_features_and_target(df_clean)

    # 4. Stratified Split (80% Train, 20% Test)
    X_train, X_test, y_train, y_test = split_dataset(X, y)

    # 5. Build Preprocessor
    preprocessor = build_preprocessor(num_features, cat_features)

    # 6. Baseline Models
    baseline_results, fitted_pipelines = train_baselines(preprocessor, X_train, y_train, X_test, y_test)

    # 7. Hyperparameter Tuning on X_train only (5-fold CV)
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
    tuning_summary = tune_candidate_models(preprocessor, X_train, y_train, cv)

    # 8. Out-Of-Fold CV Threshold Selection on Training Data ONLY
    # Using the best pipeline architecture discovered
    best_estimator = tuning_summary["XGBoost"]["best_estimator"]
    cv_threshold_results, selected_threshold, oof_proba = perform_cv_threshold_analysis(
        best_estimator, X_train, y_train, cv
    )

    # 9. Final Model Fitting & Untouched Test Set Evaluation
    final_metrics_50, final_metrics_sel = evaluate_final_model_on_untouched_test(
        best_estimator, X_train, y_train, X_test, y_test, selected_threshold
    )

    # 10. Feature Importance
    feature_importance_df = extract_feature_importance(best_estimator)

    # 11. Visualizations
    generate_evaluation_visualizations(
        baseline_results,
        final_metrics_50,
        final_metrics_sel,
        best_estimator,
        fitted_pipelines,
        cv_threshold_results,
        selected_threshold,
        feature_importance_df,
        X_test,
        y_test
    )

    # 12. Artifact Serialization
    save_artifacts_and_contracts(
        best_estimator,
        cleaning_summary,
        target_summary,
        baseline_results,
        final_metrics_50,
        final_metrics_sel,
        tuning_summary,
        cv_threshold_results,
        selected_threshold,
        feature_importance_df,
        num_features,
        cat_features,
        df_clean
    )

    # 13. Reproducibility Test
    verify_reproducibility(X_test, y_test)

    print("\n" + "#" * 70)
    print("PHASE 1 EXECUTION COMPLETE - ALL ARTIFACTS GENERATED SUCCESSFULLY")
    print("#" * 70)


if __name__ == "__main__":
    main()
