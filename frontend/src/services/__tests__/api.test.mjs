import { describe, it, before } from "node:test";
import assert from "node:assert/strict";

import { apiService, ApiError, setAuthToken } from "../api.ts";

const VALID_CUSTOMER_PAYLOAD = {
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

describe("Live API Integration with FastAPI Backend", () => {
  before(async () => {
    // Authenticate with an ephemeral analyst to authorize predict inference
    const ts = Date.now();
    const email = `api_test_${ts}@retentionai.internal`;
    const password = `ApiTest_${ts}!99`;
    try {
      await apiService.register({
        username: `api_test_${ts}`,
        email,
        password,
      });
      await apiService.login(email, password);
    } catch {
      // In case registration or backend is already authenticated
    }
  });

  it("GET /health should return healthy status and model_loaded: true", async () => {
    const health = await apiService.checkHealth();
    assert.equal(health.status, "healthy");
    assert.equal(health.model_loaded, true);
  });

  it("GET /api/model-info should return valid Phase 1 model metadata", async () => {
    const info = await apiService.getModelInfo();
    assert.ok(info.model_name.includes("XGBoost"));
    assert.equal(info.model_version, "1.0.0");
    assert.equal(info.threshold, 0.35);
    assert.equal(info.feature_count, 19);
    assert.ok(info.accuracy > 0.75);
    assert.ok(info.roc_auc > 0.80);
  });

  it("GET /api/model/feature-importance should return top 10 global churn drivers", async () => {
    const feat = await apiService.getFeatureImportance();
    assert.ok(Array.isArray(feat.top_churn_drivers));
    assert.equal(feat.top_churn_drivers.length, 10);
    assert.equal(feat.top_churn_drivers[0].rank, 1);
    assert.ok(feat.top_churn_drivers[0].importance > 0);
  });

  it("POST /api/predict should execute live ML inference and return validated response", async () => {
    const res = await apiService.predictChurn(VALID_CUSTOMER_PAYLOAD);
    assert.ok(typeof res.churn_probability === "number");
    assert.ok(res.churn_probability >= 0 && res.churn_probability <= 1);
    assert.ok(res.prediction === 0 || res.prediction === 1);
    assert.ok(res.prediction_label === "Churn" || res.prediction_label === "Retain");
    assert.ok(["LOW", "MEDIUM", "HIGH"].includes(res.risk_level));
    assert.equal(res.threshold, 0.35);
    assert.ok(res.model_name.includes("XGBoost"));
  });

  it("POST /api/predict with out-of-range feature should return 422 ApiError with field details", async () => {
    const invalidPayload = {
      ...VALID_CUSTOMER_PAYLOAD,
      tenure: 999, // Exceeds max 72
    };

    try {
      await apiService.predictChurn(invalidPayload);
      assert.fail("Should have thrown ApiError 422");
    } catch (err) {
      assert.ok(err instanceof ApiError);
      assert.equal(err.status, 422);
      assert.ok(err.message.includes("rejected"));
      assert.ok(err.validationErrors && err.validationErrors.length > 0);
    }
  });

  it("POST /api/predict with unknown extra field should be rejected with 422 (extra=forbid)", async () => {
    const forbiddenPayload = {
      ...VALID_CUSTOMER_PAYLOAD,
      customerID: "ILLEGAL_ID_123",
    };

    try {
      await apiService.predictChurn(forbiddenPayload);
      assert.fail("Should have thrown ApiError 422 for forbidden field");
    } catch (err) {
      assert.ok(err instanceof ApiError);
      assert.equal(err.status, 422);
    }
  });
});
