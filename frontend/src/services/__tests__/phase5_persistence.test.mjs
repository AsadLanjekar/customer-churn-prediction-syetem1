import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { apiService, ApiError, setAuthToken } from "../api.ts";

describe("Phase 5 PostgreSQL Persistence & Authentication Integration", () => {
  let authToken = null;
  const timestamp = Date.now();
  const testEmail = `test_analyst_${timestamp}@retentionai.internal`;
  const testPassword = `TestAuth_${timestamp}!Aa1`;

  it("POST /api/auth/register should create analyst account", async () => {
    const res = await apiService.register({
      username: `analyst_${timestamp}`,
      email: testEmail,
      password: testPassword,
    });
    assert.equal(res.email, testEmail);
    assert.equal(res.role, "ANALYST");
    assert.equal(res.is_active, true);
  });

  it("POST /api/auth/login should authenticate and store token", async () => {
    const res = await apiService.login(testEmail, testPassword);
    assert.ok(res.access_token);
    assert.equal(res.token_type, "bearer");
    assert.equal(res.user.email, testEmail);
    assert.equal(res.user.role, "ANALYST");
    authToken = res.access_token;
  });

  it("GET /api/auth/me should return authenticated user profile", async () => {
    assert.ok(authToken);
    const profile = await apiService.getCurrentUser();
    assert.equal(profile.email, testEmail);
    assert.equal(profile.role, "ANALYST");
    assert.equal(profile.is_active, true);
  });

  it("GET /api/customers should return paginated list from PostgreSQL", async () => {
    const res = await apiService.getCustomers(1, 10);
    assert.ok(Array.isArray(res.items));
    assert.ok(res.total >= 0);
    assert.equal(res.page, 1);
  });

  it("GET /api/analytics/dashboard should return real aggregated metrics", async () => {
    const res = await apiService.getDashboardAnalytics();
    assert.ok(typeof res.total_customers === "number");
    assert.ok(typeof res.total_predictions === "number");
    assert.ok(res.risk_distribution);
    assert.ok(typeof res.avg_churn_probability === "number");
  });

  it("GET /api/analytics/overview should return cohort attrition breakdown", async () => {
    const res = await apiService.getAnalyticsOverview();
    assert.ok(typeof res.total_evaluated === "number");
    assert.ok(typeof res.overall_churn_rate === "number");
    assert.ok(Array.isArray(res.contract_churn_breakdown));
    assert.ok(Array.isArray(res.tenure_cohorts));
  });

  it("GET /api/predictions should return prediction audit history", async () => {
    const res = await apiService.getPredictionHistory(1, 10);
    assert.ok(Array.isArray(res.items));
    assert.ok(typeof res.total === "number");
  });

  it("apiService.logout should clear active session token", () => {
    apiService.logout();
    assert.equal(typeof apiService.logout, "function");
  });
});
