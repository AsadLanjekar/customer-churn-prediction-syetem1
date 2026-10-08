/**
 * Client-side validation and runtime response schema verification.
 * Adheres strictly to the Phase 2 contract and feature_schema.json ranges.
 */

import type { CustomerInput, PredictionResponse } from "../types/index.ts";

export interface ValidationResult {
  isValid: boolean;
  errors: Partial<Record<keyof CustomerInput, string>>;
}

const ALLOWED_GENDERS = new Set(["Female", "Male"]);
const ALLOWED_SENIOR_CITIZEN = new Set([0, 1]);
const ALLOWED_YES_NO = new Set(["No", "Yes"]);
const ALLOWED_MULTIPLE_LINES = new Set(["No", "No phone service", "Yes"]);
const ALLOWED_INTERNET_SERVICE = new Set(["DSL", "Fiber optic", "No"]);
const ALLOWED_INTERNET_ADDONS = new Set(["No", "No internet service", "Yes"]);
const ALLOWED_CONTRACTS = new Set(["Month-to-month", "One year", "Two year"]);
const ALLOWED_PAYMENT_METHODS = new Set([
  "Bank transfer (automatic)",
  "Credit card (automatic)",
  "Electronic check",
  "Mailed check",
]);

/**
 * Validates a CustomerInput payload prior to sending to the backend.
 * Provides instant feedback for improved UX without replacing backend authority.
 */
export function validateCustomerInput(input: Partial<CustomerInput>): ValidationResult {
  const errors: Partial<Record<keyof CustomerInput, string>> = {};

  // 1. tenure: 1 - 72
  if (input.tenure === undefined || input.tenure === null || isNaN(Number(input.tenure))) {
    errors.tenure = "Tenure is required.";
  } else {
    const tenureNum = Number(input.tenure);
    if (!Number.isInteger(tenureNum) || tenureNum < 1 || tenureNum > 72) {
      errors.tenure = "Tenure must be an integer between 1 and 72 months.";
    }
  }

  // 2. MonthlyCharges: 18.25 - 118.75
  if (input.MonthlyCharges === undefined || input.MonthlyCharges === null || isNaN(Number(input.MonthlyCharges))) {
    errors.MonthlyCharges = "Monthly charges is required.";
  } else {
    const mc = Number(input.MonthlyCharges);
    if (mc < 18.25 || mc > 118.75) {
      errors.MonthlyCharges = "Monthly charges must be between $18.25 and $118.75.";
    }
  }

  // 3. TotalCharges: 18.80 - 8684.80
  if (input.TotalCharges === undefined || input.TotalCharges === null || isNaN(Number(input.TotalCharges))) {
    errors.TotalCharges = "Total charges is required.";
  } else {
    const tc = Number(input.TotalCharges);
    if (tc < 18.80 || tc > 8684.80) {
      errors.TotalCharges = "Total charges must be between $18.80 and $8684.80.";
    }
  }

  // 4. SeniorCitizen: 0 or 1
  if (input.SeniorCitizen === undefined || !ALLOWED_SENIOR_CITIZEN.has(Number(input.SeniorCitizen) as 0 | 1)) {
    errors.SeniorCitizen = "Senior Citizen status must be 0 (No) or 1 (Yes).";
  }

  // 5. Categorical checks
  if (!input.gender || !ALLOWED_GENDERS.has(input.gender)) {
    errors.gender = "Gender must be 'Female' or 'Male'.";
  }
  if (!input.Partner || !ALLOWED_YES_NO.has(input.Partner)) {
    errors.Partner = "Partner must be 'No' or 'Yes'.";
  }
  if (!input.Dependents || !ALLOWED_YES_NO.has(input.Dependents)) {
    errors.Dependents = "Dependents must be 'No' or 'Yes'.";
  }
  if (!input.PhoneService || !ALLOWED_YES_NO.has(input.PhoneService)) {
    errors.PhoneService = "Phone service must be 'No' or 'Yes'.";
  }
  if (!input.MultipleLines || !ALLOWED_MULTIPLE_LINES.has(input.MultipleLines)) {
    errors.MultipleLines = "Multiple lines must be 'No', 'No phone service', or 'Yes'.";
  }
  if (!input.InternetService || !ALLOWED_INTERNET_SERVICE.has(input.InternetService)) {
    errors.InternetService = "Internet service must be 'DSL', 'Fiber optic', or 'No'.";
  }
  if (!input.OnlineSecurity || !ALLOWED_INTERNET_ADDONS.has(input.OnlineSecurity)) {
    errors.OnlineSecurity = "Online security must be 'No', 'No internet service', or 'Yes'.";
  }
  if (!input.OnlineBackup || !ALLOWED_INTERNET_ADDONS.has(input.OnlineBackup)) {
    errors.OnlineBackup = "Online backup must be 'No', 'No internet service', or 'Yes'.";
  }
  if (!input.DeviceProtection || !ALLOWED_INTERNET_ADDONS.has(input.DeviceProtection)) {
    errors.DeviceProtection = "Device protection must be 'No', 'No internet service', or 'Yes'.";
  }
  if (!input.TechSupport || !ALLOWED_INTERNET_ADDONS.has(input.TechSupport)) {
    errors.TechSupport = "Tech support must be 'No', 'No internet service', or 'Yes'.";
  }
  if (!input.StreamingTV || !ALLOWED_INTERNET_ADDONS.has(input.StreamingTV)) {
    errors.StreamingTV = "Streaming TV must be 'No', 'No internet service', or 'Yes'.";
  }
  if (!input.StreamingMovies || !ALLOWED_INTERNET_ADDONS.has(input.StreamingMovies)) {
    errors.StreamingMovies = "Streaming movies must be 'No', 'No internet service', or 'Yes'.";
  }
  if (!input.Contract || !ALLOWED_CONTRACTS.has(input.Contract)) {
    errors.Contract = "Contract must be 'Month-to-month', 'One year', or 'Two year'.";
  }
  if (!input.PaperlessBilling || !ALLOWED_YES_NO.has(input.PaperlessBilling)) {
    errors.PaperlessBilling = "Paperless billing must be 'No' or 'Yes'.";
  }
  if (!input.PaymentMethod || !ALLOWED_PAYMENT_METHODS.has(input.PaymentMethod)) {
    errors.PaymentMethod = "Payment method must be one of the 4 accepted billing methods.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Runtime validation for prediction response to guarantee contract integrity.
 * Throws a formatted Error if fields are missing or corrupted.
 */
export function validatePredictionResponse(data: unknown): PredictionResponse {
  if (!data || typeof data !== "object") {
    throw new Error("Malformed prediction response: expected an object.");
  }

  const res = data as Record<string, unknown>;

  if (typeof res.churn_probability !== "number" || isNaN(res.churn_probability)) {
    throw new Error("Malformed prediction response: missing or invalid 'churn_probability'.");
  }
  if (typeof res.prediction !== "number" || (res.prediction !== 0 && res.prediction !== 1)) {
    throw new Error("Malformed prediction response: 'prediction' must be 0 or 1.");
  }
  if (res.prediction_label !== "Churn" && res.prediction_label !== "Retain") {
    throw new Error("Malformed prediction response: invalid 'prediction_label'.");
  }
  if (res.risk_level !== "LOW" && res.risk_level !== "MEDIUM" && res.risk_level !== "HIGH") {
    throw new Error("Malformed prediction response: invalid 'risk_level'.");
  }
  if (typeof res.threshold !== "number" || isNaN(res.threshold)) {
    throw new Error("Malformed prediction response: missing or invalid 'threshold'.");
  }
  if (typeof res.model_name !== "string" || !res.model_name.trim()) {
    throw new Error("Malformed prediction response: missing 'model_name'.");
  }
  if (typeof res.model_version !== "string" || !res.model_version.trim()) {
    throw new Error("Malformed prediction response: missing 'model_version'.");
  }

  return {
    churn_probability: res.churn_probability,
    prediction: res.prediction,
    prediction_label: res.prediction_label,
    risk_level: res.risk_level,
    threshold: res.threshold,
    model_name: res.model_name,
    model_version: res.model_version,
  };
}
