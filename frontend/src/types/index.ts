/**
 * Strict TypeScript Definitions for RetentionAI Enterprise Churn Engine
 * Aligned with FastAPI Backend & ML Model Contract (Phase 2 Frozen Contract)
 */

export interface CustomerInput {
  tenure: number;
  MonthlyCharges: number;
  TotalCharges: number;
  gender: "Female" | "Male";
  SeniorCitizen: 0 | 1;
  Partner: "No" | "Yes";
  Dependents: "No" | "Yes";
  PhoneService: "No" | "Yes";
  MultipleLines: "No" | "No phone service" | "Yes";
  InternetService: "DSL" | "Fiber optic" | "No";
  OnlineSecurity: "No" | "No internet service" | "Yes";
  OnlineBackup: "No" | "No internet service" | "Yes";
  DeviceProtection: "No" | "No internet service" | "Yes";
  TechSupport: "No" | "No internet service" | "Yes";
  StreamingTV: "No" | "No internet service" | "Yes";
  StreamingMovies: "No" | "No internet service" | "Yes";
  Contract: "Month-to-month" | "One year" | "Two year";
  PaperlessBilling: "No" | "Yes";
  PaymentMethod:
    | "Bank transfer (automatic)"
    | "Credit card (automatic)"
    | "Electronic check"
    | "Mailed check";
}

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH";
export type PredictionLabel = "Churn" | "Retain";

export interface PredictionResponse {
  churn_probability: number;
  prediction: number;
  prediction_label: PredictionLabel;
  risk_level: RiskLevel;
  threshold: number;
  model_name: string;
  model_version: string;
}

export interface ModelInfoResponse {
  model_name: string;
  model_version: string;
  dataset_name: string;
  training_samples: number;
  test_samples: number;
  feature_count: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  threshold: number;
  training_date: string;
}

export interface ChurnDriver {
  rank: number;
  feature: string;
  importance: number;
}

export interface FeatureImportanceResponse {
  model_name: string;
  model_version: string;
  top_churn_drivers: ChurnDriver[];
}

export interface HealthResponse {
  status: "healthy" | "degraded" | "unhealthy";
  model_loaded: boolean;
}

export interface ApiValidationError {
  field: string;
  message: string;
  type?: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  tenure: number;
  contract: "Month-to-month" | "One year" | "Two year";
  internetService: "DSL" | "Fiber optic" | "No";
  monthlyCharges: number;
  totalCharges: number;
  churnProbability: number;
  riskLevel: RiskLevel;
  predictionDate?: string;
  features?: CustomerInput;
}

export interface PredictionHistoryItem {
  id: string;
  customerId: string;
  customerName: string;
  timestamp: string;
  churnProbability: number;
  prediction: number;
  predictionLabel: PredictionLabel;
  riskLevel: RiskLevel;
  contract: string;
  monthlyCharges: number;
  tenure: number;
}
