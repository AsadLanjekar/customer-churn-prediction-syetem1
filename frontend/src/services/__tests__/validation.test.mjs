import { describe, it } from "node:test";
import assert from "node:assert/strict";

// We test validation logic directly
import { validateCustomerInput, validatePredictionResponse } from "../validation.ts";

const VALID_INPUT = {
  gender: "Female",
  SeniorCitizen: 0,
  Partner: "No",
  Dependents: "No",
  tenure: 12,
  PhoneService: "Yes",
  MultipleLines: "No",
  InternetService: "Fiber optic",
  OnlineSecurity: "No",
  OnlineBackup: "No",
  DeviceProtection: "No",
  TechSupport: "No",
  StreamingTV: "Yes",
  StreamingMovies: "No",
  Contract: "Month-to-month",
  PaperlessBilling: "Yes",
  PaymentMethod: "Electronic check",
  MonthlyCharges: 79.85,
  TotalCharges: 958.20,
};

describe("Client-Side Input Validation (validateCustomerInput)", () => {
  it("should pass a valid 19-feature payload", () => {
    const result = validateCustomerInput(VALID_INPUT);
    assert.equal(result.isValid, true);
    assert.deepEqual(result.errors, {});
  });

  it("should reject invalid tenure (< 1 or > 72 or non-integer)", () => {
    const low = validateCustomerInput({ ...VALID_INPUT, tenure: 0 });
    assert.equal(low.isValid, false);
    assert.ok(low.errors.tenure);

    const high = validateCustomerInput({ ...VALID_INPUT, tenure: 75 });
    assert.equal(high.isValid, false);
    assert.ok(high.errors.tenure);

    const decimal = validateCustomerInput({ ...VALID_INPUT, tenure: 12.5 });
    assert.equal(decimal.isValid, false);
    assert.ok(decimal.errors.tenure);
  });

  it("should reject invalid MonthlyCharges (< 18.25 or > 118.75)", () => {
    const low = validateCustomerInput({ ...VALID_INPUT, MonthlyCharges: 10.0 });
    assert.equal(low.isValid, false);
    assert.ok(low.errors.MonthlyCharges);

    const high = validateCustomerInput({ ...VALID_INPUT, MonthlyCharges: 150.0 });
    assert.equal(high.isValid, false);
    assert.ok(high.errors.MonthlyCharges);
  });

  it("should reject invalid TotalCharges (< 18.80 or > 8684.80)", () => {
    const low = validateCustomerInput({ ...VALID_INPUT, TotalCharges: 5.0 });
    assert.equal(low.isValid, false);
    assert.ok(low.errors.TotalCharges);

    const high = validateCustomerInput({ ...VALID_INPUT, TotalCharges: 10000.0 });
    assert.equal(high.isValid, false);
    assert.ok(high.errors.TotalCharges);
  });

  it("should reject invalid SeniorCitizen value", () => {
    const res = validateCustomerInput({ ...VALID_INPUT, SeniorCitizen: 2 });
    assert.equal(res.isValid, false);
    assert.ok(res.errors.SeniorCitizen);
  });

  it("should reject invalid categorical options", () => {
    const res = validateCustomerInput({
      ...VALID_INPUT,
      Contract: "Three year",
      InternetService: "Satellite",
      PaymentMethod: "Crypto",
    });
    assert.equal(res.isValid, false);
    assert.ok(res.errors.Contract);
    assert.ok(res.errors.InternetService);
    assert.ok(res.errors.PaymentMethod);
  });
});

describe("Runtime Prediction Response Validation (validatePredictionResponse)", () => {
  const VALID_RESPONSE = {
    churn_probability: 0.732,
    prediction: 1,
    prediction_label: "Churn",
    risk_level: "HIGH",
    threshold: 0.35,
    model_name: "XGBoost Customer Churn Classifier (Tuned)",
    model_version: "1.0.0",
  };

  it("should accept valid prediction response", () => {
    const res = validatePredictionResponse(VALID_RESPONSE);
    assert.equal(res.churn_probability, 0.732);
    assert.equal(res.prediction, 1);
    assert.equal(res.prediction_label, "Churn");
    assert.equal(res.risk_level, "HIGH");
    assert.equal(res.threshold, 0.35);
  });

  it("should reject missing churn_probability", () => {
    const copy = { ...VALID_RESPONSE };
    delete copy.churn_probability;
    assert.throws(() => validatePredictionResponse(copy), /churn_probability/);
  });

  it("should reject invalid prediction value", () => {
    assert.throws(
      () => validatePredictionResponse({ ...VALID_RESPONSE, prediction: 2 }),
      /prediction/
    );
  });

  it("should reject invalid risk_level", () => {
    assert.throws(
      () => validatePredictionResponse({ ...VALID_RESPONSE, risk_level: "UNKNOWN" }),
      /risk_level/
    );
  });

  it("should reject missing threshold", () => {
    const copy = { ...VALID_RESPONSE };
    delete copy.threshold;
    assert.throws(() => validatePredictionResponse(copy), /threshold/);
  });
});
