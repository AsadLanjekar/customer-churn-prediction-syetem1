"use client";

import React, { useState } from "react";
import AppShell from "@/components/layout/AppShell";
import RiskBadge from "@/components/ui/RiskBadge";
import ProbabilityMeter from "@/components/ui/ProbabilityMeter";
import { CustomerInput, PredictionResponse } from "@/types";
import { apiService, ApiError } from "@/services/api";
import { validateCustomerInput } from "@/services/validation";
import {
  BrainCircuit,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Layers,
  Sparkles,
} from "lucide-react";

const INITIAL_FORM: CustomerInput = {
  // 01 Customer Profile
  gender: "Female",
  SeniorCitizen: 0,
  Partner: "No",
  Dependents: "No",
  tenure: 12,

  // 02 Subscribed Services
  PhoneService: "Yes",
  MultipleLines: "No",
  InternetService: "Fiber optic",
  OnlineSecurity: "No",
  OnlineBackup: "No",
  DeviceProtection: "No",
  TechSupport: "No",
  StreamingTV: "Yes",
  StreamingMovies: "No",

  // 03 Billing & Contract
  Contract: "Month-to-month",
  PaperlessBilling: "Yes",
  PaymentMethod: "Electronic check",
  MonthlyCharges: 79.85,
  TotalCharges: 958.20,
};

export default function PredictionPage() {
  const [formData, setFormData] = useState<CustomerInput>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof CustomerInput, string>>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResponse | null>(null);

  const handleInputChange = (field: keyof CustomerInput, value: unknown) => {
    // Clear error for this field on edit
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }

    setFormData((prev) => {
      const updated = { ...prev, [field]: value };

      // Auto-compute TotalCharges when tenure or MonthlyCharges changes if valid
      if (field === "tenure" || field === "MonthlyCharges") {
        const t = field === "tenure" ? Number(value) : prev.tenure;
        const m = field === "MonthlyCharges" ? Number(value) : prev.MonthlyCharges;
        if (!isNaN(t) && !isNaN(m) && t > 0 && m > 0) {
          updated.TotalCharges = Math.round(t * m * 100) / 100;
        }
      }
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return; // Prevent concurrent duplicate submissions

    setError(null);

    // 1. Client-Side Validation
    const valResult = validateCustomerInput(formData);
    if (!valResult.isValid) {
      setFieldErrors(valResult.errors);
      setError("Please correct the highlighted customer information.");
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      // 2. Strict Payload Construction (EXACTLY 19 features, cast numbers)
      const payload: CustomerInput = {
        tenure: Math.round(Number(formData.tenure)),
        MonthlyCharges: Number(Number(formData.MonthlyCharges).toFixed(2)),
        TotalCharges: Number(Number(formData.TotalCharges).toFixed(2)),
        gender: formData.gender,
        SeniorCitizen: (Number(formData.SeniorCitizen) === 1 ? 1 : 0) as 0 | 1,
        Partner: formData.Partner,
        Dependents: formData.Dependents,
        PhoneService: formData.PhoneService,
        MultipleLines: formData.MultipleLines,
        InternetService: formData.InternetService,
        OnlineSecurity: formData.OnlineSecurity,
        OnlineBackup: formData.OnlineBackup,
        DeviceProtection: formData.DeviceProtection,
        TechSupport: formData.TechSupport,
        StreamingTV: formData.StreamingTV,
        StreamingMovies: formData.StreamingMovies,
        Contract: formData.Contract,
        PaperlessBilling: formData.PaperlessBilling,
        PaymentMethod: formData.PaymentMethod,
      };

      // 3. API Execution via Typed Service
      const res = await apiService.predictChurn(payload);
      setResult(res);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.validationErrors && err.validationErrors.length > 0) {
          const mapped: Partial<Record<keyof CustomerInput, string>> = {};
          err.validationErrors.forEach((ve) => {
            const parts = ve.field.split("->").map((p) => p.trim());
            const fieldName = (parts[parts.length - 1] || ve.field) as keyof CustomerInput;
            mapped[fieldName] = ve.message;
          });
          setFieldErrors(mapped);
        }
      } else {
        setError("An unexpected client error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (loading) return;
    setFormData(INITIAL_FORM);
    setFieldErrors({});
    setResult(null);
    setError(null);
  };

  return (
    <AppShell>
      {/* Page Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
            Prediction Engine
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--foreground-muted)" }}>
            Execute real-time customer attrition risk assessments using the tuned XGBoost model.
          </p>
        </div>

        {/* Quick info chip */}
        <div
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-semibold self-start"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            color: "var(--foreground-muted)",
          }}
        >
          <Cpu size={14} style={{ color: "var(--brand)" }} />
          <span>
            Decision Threshold: <strong style={{ color: "var(--foreground)" }}>0.35</strong>
          </span>
        </div>
      </div>

      {/* Grid: Left Form (7 cols), Right Results & Telemetry (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Container */}
        <div
          className="lg:col-span-7 card-surface subtle-shadow p-6"
          style={{ backgroundColor: "var(--surface)" }}
        >
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* SECTION 01: Customer Profile */}
            <div>
              <div className="flex items-center gap-2 pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: "var(--brand)" }}
                >
                  1
                </span>
                <h2 className="text-sm font-bold tracking-wide uppercase" style={{ color: "var(--foreground)" }}>
                  01 Customer Profile
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Account Tenure (1 - 72 Months)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="72"
                    required
                    disabled={loading}
                    value={formData.tenure}
                    onChange={(e) => handleInputChange("tenure", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.tenure ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  />
                  {fieldErrors.tenure ? (
                    <span className="text-[10px] mt-0.5 block font-semibold" style={{ color: "var(--coral)" }}>
                      {fieldErrors.tenure}
                    </span>
                  ) : (
                    <span className="text-[10px] mt-0.5 block" style={{ color: "var(--foreground-muted)" }}>
                      Months account has been active
                    </span>
                  )}
                </div>

                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Gender
                  </label>
                  <select
                    disabled={loading}
                    value={formData.gender}
                    onChange={(e) => handleInputChange("gender", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.gender ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Senior Citizen Status
                  </label>
                  <select
                    disabled={loading}
                    value={formData.SeniorCitizen}
                    onChange={(e) => handleInputChange("SeniorCitizen", Number(e.target.value) as 0 | 1)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.SeniorCitizen ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value={0}>0 — Non-Senior Citizen</option>
                    <option value={1}>1 — Senior Citizen</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Has Partner
                  </label>
                  <select
                    disabled={loading}
                    value={formData.Partner}
                    onChange={(e) => handleInputChange("Partner", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.Partner ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Has Dependents
                  </label>
                  <select
                    disabled={loading}
                    value={formData.Dependents}
                    onChange={(e) => handleInputChange("Dependents", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.Dependents ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
              </div>
            </div>

            {/* SECTION 02: Subscribed Services */}
            <div>
              <div className="flex items-center gap-2 pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: "var(--brand)" }}
                >
                  2
                </span>
                <h2 className="text-sm font-bold tracking-wide uppercase" style={{ color: "var(--foreground)" }}>
                  02 Subscribed Services
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Phone Service
                  </label>
                  <select
                    disabled={loading}
                    value={formData.PhoneService}
                    onChange={(e) => handleInputChange("PhoneService", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.PhoneService ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Multiple Lines
                  </label>
                  <select
                    disabled={loading}
                    value={formData.MultipleLines}
                    onChange={(e) => handleInputChange("MultipleLines", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.MultipleLines ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No phone service">No phone service</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Internet Service Tier
                  </label>
                  <select
                    disabled={loading}
                    value={formData.InternetService}
                    onChange={(e) => handleInputChange("InternetService", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.InternetService ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="Fiber optic">Fiber optic (High Bandwidth)</option>
                    <option value="DSL">DSL (Standard)</option>
                    <option value="No">No Internet Service</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Online Security Add-on
                  </label>
                  <select
                    disabled={loading}
                    value={formData.OnlineSecurity}
                    onChange={(e) => handleInputChange("OnlineSecurity", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.OnlineSecurity ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No internet service">No internet service</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Online Backup Add-on
                  </label>
                  <select
                    disabled={loading}
                    value={formData.OnlineBackup}
                    onChange={(e) => handleInputChange("OnlineBackup", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.OnlineBackup ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No internet service">No internet service</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Device Protection Add-on
                  </label>
                  <select
                    disabled={loading}
                    value={formData.DeviceProtection}
                    onChange={(e) => handleInputChange("DeviceProtection", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.DeviceProtection ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No internet service">No internet service</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Tech Support Add-on
                  </label>
                  <select
                    disabled={loading}
                    value={formData.TechSupport}
                    onChange={(e) => handleInputChange("TechSupport", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.TechSupport ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No internet service">No internet service</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Streaming TV Service
                  </label>
                  <select
                    disabled={loading}
                    value={formData.StreamingTV}
                    onChange={(e) => handleInputChange("StreamingTV", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.StreamingTV ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No internet service">No internet service</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Streaming Movies Service
                  </label>
                  <select
                    disabled={loading}
                    value={formData.StreamingMovies}
                    onChange={(e) => handleInputChange("StreamingMovies", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.StreamingMovies ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="No internet service">No internet service</option>
                  </select>
                </div>
              </div>
            </div>

            {/* SECTION 03: Billing & Contract */}
            <div>
              <div className="flex items-center gap-2 pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: "var(--brand)" }}
                >
                  3
                </span>
                <h2 className="text-sm font-bold tracking-wide uppercase" style={{ color: "var(--foreground)" }}>
                  03 Billing & Contract
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Contract Terms
                  </label>
                  <select
                    disabled={loading}
                    value={formData.Contract}
                    onChange={(e) => handleInputChange("Contract", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.Contract ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="Month-to-month">Month-to-month (Flexible)</option>
                    <option value="One year">One year commitment</option>
                    <option value="Two year">Two year commitment</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Paperless Billing
                  </label>
                  <select
                    disabled={loading}
                    value={formData.PaperlessBilling}
                    onChange={(e) => handleInputChange("PaperlessBilling", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.PaperlessBilling ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Payment Method
                  </label>
                  <select
                    disabled={loading}
                    value={formData.PaymentMethod}
                    onChange={(e) => handleInputChange("PaymentMethod", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none cursor-pointer disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.PaymentMethod ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  >
                    <option value="Electronic check">Electronic check (Manual)</option>
                    <option value="Mailed check">Mailed check (Manual)</option>
                    <option value="Bank transfer (automatic)">Bank transfer (automatic)</option>
                    <option value="Credit card (automatic)">Credit card (automatic)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Monthly Charges ($18.25 - $118.75)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="18.25"
                    max="118.75"
                    required
                    disabled={loading}
                    value={formData.MonthlyCharges}
                    onChange={(e) => handleInputChange("MonthlyCharges", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.MonthlyCharges ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  />
                  {fieldErrors.MonthlyCharges && (
                    <span className="text-[10px] mt-0.5 block font-semibold" style={{ color: "var(--coral)" }}>
                      {fieldErrors.MonthlyCharges}
                    </span>
                  )}
                </div>

                <div>
                  <label className="block font-semibold mb-1" style={{ color: "var(--foreground-muted)" }}>
                    Total Cumulative Charges ($)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="18.80"
                    max="8684.80"
                    required
                    disabled={loading}
                    value={formData.TotalCharges}
                    onChange={(e) => handleInputChange("TotalCharges", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs focus:outline-none disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: fieldErrors.TotalCharges ? "var(--coral)" : "var(--border)",
                      color: "var(--foreground)",
                    }}
                  />
                  {fieldErrors.TotalCharges && (
                    <span className="text-[10px] mt-0.5 block font-semibold" style={{ color: "var(--coral)" }}>
                      {fieldErrors.TotalCharges}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div
                className="p-3 rounded-md flex items-start gap-2.5 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--coral-soft)",
                  color: "var(--coral)",
                }}
              >
                <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md font-semibold text-xs text-white transition-opacity duration-150 cursor-pointer disabled:opacity-50 shadow-xs"
                style={{ backgroundColor: "var(--brand)" }}
              >
                {loading ? (
                  <>
                    <span className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    <span>Executing ML Pipeline...</span>
                  </>
                ) : (
                  <>
                    <BrainCircuit size={15} />
                    <span>Predict Churn Risk</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReset}
                disabled={loading}
                className="px-4 py-2.5 rounded-md border font-semibold text-xs transition-colors cursor-pointer"
                style={{
                  backgroundColor: "transparent",
                  borderColor: "var(--border)",
                  color: "var(--foreground-muted)",
                }}
              >
                <span className="flex items-center gap-1.5">
                  <RotateCcw size={13} />
                  Reset Form
                </span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Side: Prediction Result Panel */}
        <div className="lg:col-span-5 space-y-6">
          {/* Main Assessment Outcome Card */}
          <div
            className="card-surface subtle-shadow p-6"
            style={{ backgroundColor: "var(--surface)" }}
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2">
                <Sparkles size={16} style={{ color: "var(--brand)" }} />
                <h3 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                  Inference Assessment
                </h3>
              </div>
              {result && <RiskBadge level={result.risk_level} size="sm" />}
            </div>

            {result ? (
              <div className="space-y-6">
                {/* Result KPI Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div
                    className="p-4 rounded-md border"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: "var(--border)",
                    }}
                  >
                    <span className="text-[11px] font-semibold block mb-1" style={{ color: "var(--foreground-muted)" }}>
                      Classification
                    </span>
                    <span
                      className="text-xl font-bold block"
                      style={{
                        color: result.prediction === 1 ? "var(--coral)" : "var(--teal)",
                      }}
                    >
                      {result.prediction_label}
                    </span>
                    <span className="text-[10px] mt-0.5 block" style={{ color: "var(--foreground-muted)" }}>
                      {result.prediction === 1 ? "Threshold Breached" : "Within Safe Margin"}
                    </span>
                  </div>

                  <div
                    className="p-4 rounded-md border"
                    style={{
                      backgroundColor: "var(--surface-secondary)",
                      borderColor: "var(--border)",
                    }}
                  >
                    <span className="text-[11px] font-semibold block mb-1" style={{ color: "var(--foreground-muted)" }}>
                      Probability P(Churn)
                    </span>
                    <span className="text-xl font-bold font-mono block" style={{ color: "var(--foreground)" }}>
                      {(result.churn_probability * 100).toFixed(1)}%
                    </span>
                    <span className="text-[10px] mt-0.5 block" style={{ color: "var(--foreground-muted)" }}>
                      Model: v{result.model_version}
                    </span>
                  </div>
                </div>

                {/* Probability Scale Meter */}
                <div
                  className="p-4 rounded-md border"
                  style={{
                    backgroundColor: "var(--surface-secondary)",
                    borderColor: "var(--border)",
                  }}
                >
                  <ProbabilityMeter probability={result.churn_probability} threshold={result.threshold} />
                </div>

                {/* Metadata details */}
                <div className="space-y-2 text-xs border-t pt-4" style={{ borderColor: "var(--border)" }}>
                  <div className="flex justify-between py-1">
                    <span style={{ color: "var(--foreground-muted)" }}>ML Decision Threshold:</span>
                    <span className="font-mono font-bold" style={{ color: "var(--foreground)" }}>
                      {result.threshold.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span style={{ color: "var(--foreground-muted)" }}>Model Estimator:</span>
                    <span className="font-semibold" style={{ color: "var(--foreground)" }}>
                      {result.model_name}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span style={{ color: "var(--foreground-muted)" }}>Preprocessing:</span>
                    <span className="font-semibold" style={{ color: "var(--foreground)" }}>
                      StandardScaler + OneHotEncoder
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 px-4 text-center">
                <div
                  className="mx-auto flex h-12 w-12 items-center justify-center rounded-full mb-3"
                  style={{ backgroundColor: "var(--surface-secondary)" }}
                >
                  <BrainCircuit size={22} style={{ color: "var(--foreground-muted)" }} />
                </div>
                <h4 className="text-sm font-bold mb-1" style={{ color: "var(--foreground)" }}>
                  Awaiting Input Features
                </h4>
                <p className="text-xs leading-relaxed max-w-xs mx-auto" style={{ color: "var(--foreground-muted)" }}>
                  Configure customer profile attributes and click <strong>Predict Churn Risk</strong> to run real-time inference.
                </p>
              </div>
            )}
          </div>

          {/* Retention Recommendations Panel (Explicitly marked as Planned) */}
          <div
            className="card-surface subtle-shadow p-6"
            style={{ backgroundColor: "var(--surface)" }}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2">
                <Layers size={16} style={{ color: "var(--teal)" }} />
                <h3 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                  Retention Recommendations
                </h3>
              </div>
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded-xs tracking-wider uppercase"
                style={{
                  backgroundColor: "var(--brand-soft)",
                  color: "var(--brand)",
                }}
              >
                PLANNED FEATURE
              </span>
            </div>

            <p className="text-xs leading-relaxed" style={{ color: "var(--foreground-muted)" }}>
              Retention recommendations will be generated here in a future phase.
            </p>

            <div
              className="mt-4 p-3 rounded-md border text-[11px] space-y-1.5"
              style={{
                backgroundColor: "var(--surface-secondary)",
                borderColor: "var(--border)",
              }}
            >
              <div className="flex items-center gap-2 font-semibold" style={{ color: "var(--foreground)" }}>
                <CheckCircle2 size={13} style={{ color: "var(--teal)" }} />
                <span>Phase 5 Planned Architecture</span>
              </div>
              <p className="text-[11px] leading-normal" style={{ color: "var(--foreground-muted)" }}>
                Automated playbooks mapping contract tenure, device support, and pricing elasticity to proactive retention offers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
