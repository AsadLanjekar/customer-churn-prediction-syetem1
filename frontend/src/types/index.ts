/**
 * Strict TypeScript Definitions for RetentionAI Enterprise Churn Engine
 * Aligned with FastAPI Backend & ML Model Contract (Phase 5 Enterprise Stack)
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

// -------------------------------------------------------------
// Phase 5: Authentication & User Management Types
// -------------------------------------------------------------
export interface User {
  id: number;
  username: string;
  email: string;
  role: "ADMIN" | "ANALYST";
  is_active: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

// -------------------------------------------------------------
// Phase 5: Customer Management Types
// -------------------------------------------------------------
export interface CustomerPredictionBrief {
  id: number;
  churn_probability: number;
  prediction: number;
  prediction_label: string;
  risk_level: RiskLevel;
  created_at: string;
}

export interface CustomerResponse {
  id: number;
  customer_id: string;
  gender: "Female" | "Male";
  SeniorCitizen: 0 | 1;
  Partner: "No" | "Yes";
  Dependents: "No" | "Yes";
  tenure: number;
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
  contract?: "Month-to-month" | "One year" | "Two year";
  PaperlessBilling: "No" | "Yes";
  paperless_billing?: "No" | "Yes";
  PaymentMethod:
    | "Bank transfer (automatic)"
    | "Credit card (automatic)"
    | "Electronic check"
    | "Mailed check";
  payment_method?: string;
  MonthlyCharges: number;
  monthly_charges?: number;
  TotalCharges: number;
  total_charges?: number;
  internet_service?: "DSL" | "Fiber optic" | "No";
  senior_citizen?: 0 | 1;
  created_at: string;
  updated_at: string;
  latest_prediction?: CustomerPredictionBrief | null;
}

export interface CustomerListResponse {
  items: CustomerResponse[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface CustomerCreateInput extends CustomerInput {
  customer_id: string;
}

// -------------------------------------------------------------
// Phase 5: Prediction History Types
// -------------------------------------------------------------
export interface PredictionRecordResponse {
  id: number;
  customer_id: string;
  churn_probability: number;
  prediction: number;
  prediction_label: string;
  risk_level: RiskLevel;
  threshold: number;
  model_name: string;
  model_version: string;
  created_at: string;
}

export interface PredictionListResponse {
  items: PredictionRecordResponse[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

// -------------------------------------------------------------
// Phase 5: Real Dashboard & Analytics Types
// -------------------------------------------------------------
export interface RiskDistribution {
  low: number;
  medium: number;
  high: number;
}

export interface DashboardAnalyticsResponse {
  total_customers: number;
  total_predictions: number;
  high_risk_count: number;
  medium_risk_count: number;
  low_risk_count: number;
  churn_predicted_count: number;
  retain_predicted_count: number;
  avg_churn_probability: number;
  risk_distribution: RiskDistribution;
  contract_distribution: Record<string, number>;
  internet_service_distribution: Record<string, number>;
  recent_predictions: PredictionRecordResponse[];
}

export interface CohortRetentionMetric {
  cohort: string;
  total: number;
  churn_rate: number;
  avg_monthly_charges: number;
}

export interface AnalyticsOverviewResponse {
  total_evaluated: number;
  overall_churn_rate: number;
  avg_tenure_months: number;
  avg_monthly_charges: number;
  total_monthly_revenue_at_risk: number;
  contract_churn_breakdown: CohortRetentionMetric[];
  internet_service_breakdown: CohortRetentionMetric[];
  tenure_cohorts: CohortRetentionMetric[];
}

// Legacy UI compatibility interfaces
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
