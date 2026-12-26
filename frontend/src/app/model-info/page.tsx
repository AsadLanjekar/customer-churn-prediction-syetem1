"use client";

import React, { useState, useEffect, useCallback } from "react";
import AppShell from "@/components/layout/AppShell";
import { ModelInfoResponse, FeatureImportanceResponse } from "@/types";
import { apiService, ApiError } from "@/services/api";
import {
  Cpu,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

export default function ModelInformationPage() {
  const [modelInfo, setModelInfo] = useState<ModelInfoResponse | null>(null);
  const [featureImportance, setFeatureImportance] = useState<FeatureImportanceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMetadata = useCallback(async () => {
    try {
      const [info, feat] = await Promise.all([
        apiService.getModelInfo(),
        apiService.getFeatureImportance(),
      ]);
      setModelInfo(info);
      setFeatureImportance(feat);
      setError(null);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Failed to load model metadata from backend API. Please verify the backend is online.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMetadata = () => {
    setLoading(true);
    setError(null);
    void loadMetadata();
  };

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const [info, feat] = await Promise.all([
          apiService.getModelInfo(),
          apiService.getFeatureImportance(),
        ]);
        if (!cancelled) {
          setModelInfo(info);
          setFeatureImportance(feat);
          setError(null);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          if (err instanceof ApiError) {
            setError(err.message);
          } else {
            setError("Failed to load model metadata from backend API. Please verify the backend is online.");
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
            Model Information & Performance
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--foreground-muted)" }}>
            Production ML pipeline transparency, validation metrics, and global feature importance.
          </p>
        </div>

        <button
          onClick={fetchMetadata}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold self-start cursor-pointer transition-colors disabled:opacity-50"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            color: "var(--foreground-muted)",
          }}
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          <span>Refresh Metadata</span>
        </button>
      </div>

      {/* Loading State */}
      {loading && !modelInfo && (
        <div
          className="card-surface subtle-shadow p-12 text-center my-6 flex flex-col items-center justify-center gap-3"
          style={{ backgroundColor: "var(--surface)" }}
        >
          <span className="h-6 w-6 rounded-full border-2 border-brand border-t-transparent animate-spin" />
          <span className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
            Loading model architecture and validation artifacts from FastAPI...
          </span>
          <span className="text-xs" style={{ color: "var(--foreground-muted)" }}>
            Querying GET /api/model-info and GET /api/model/feature-importance
          </span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div
          className="mb-6 p-4 rounded-md border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs font-semibold"
          style={{
            backgroundColor: "var(--coral-soft)",
            borderColor: "var(--coral)",
            color: "var(--coral)",
          }}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchMetadata}
            className="px-3 py-1.5 rounded-xs text-xs font-bold text-white transition-opacity cursor-pointer self-start sm:self-auto hover:opacity-90"
            style={{ backgroundColor: "var(--coral)" }}
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Loaded State */}
      {modelInfo && (
        <>
          {/* Model Spec Overview Bar */}
          <div
            className="card-surface subtle-shadow p-5 mb-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs"
            style={{ backgroundColor: "var(--surface)" }}
          >
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider block mb-1" style={{ color: "var(--foreground-muted)" }}>
                Model Architecture
              </span>
              <span className="font-bold block" style={{ color: "var(--foreground)" }}>
                {modelInfo.model_name.includes("XGBoost") ? "Tuned XGBoost" : modelInfo.model_name}
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider block mb-1" style={{ color: "var(--foreground-muted)" }}>
                Dataset Cohort
              </span>
              <span className="font-bold block" style={{ color: "var(--foreground)" }}>
                {modelInfo.dataset_name}
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider block mb-1" style={{ color: "var(--foreground-muted)" }}>
                Input Features
              </span>
              <span className="font-bold font-mono block" style={{ color: "var(--foreground)" }}>
                {modelInfo.feature_count} Features
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider block mb-1" style={{ color: "var(--foreground-muted)" }}>
                Train / Test Split
              </span>
              <span className="font-bold font-mono block" style={{ color: "var(--foreground)" }}>
                {modelInfo.training_samples.toLocaleString()} / {modelInfo.test_samples.toLocaleString()} (80/20)
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider block mb-1" style={{ color: "var(--foreground-muted)" }}>
                Decision Threshold
              </span>
              <span className="font-bold font-mono block" style={{ color: "var(--brand)" }}>
                {modelInfo.threshold.toFixed(2)} (CV-Selected)
              </span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider block mb-1" style={{ color: "var(--foreground-muted)" }}>
                Model Version
              </span>
              <span className="font-bold font-mono block" style={{ color: "var(--foreground)" }}>
                v{modelInfo.model_version}
              </span>
            </div>
          </div>

          {/* Verified Validation Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            <div className="card-surface subtle-shadow p-5" style={{ backgroundColor: "var(--surface)" }}>
              <span className="text-[11px] font-semibold uppercase tracking-wider block mb-1" style={{ color: "var(--foreground-muted)" }}>
                ROC-AUC Score
              </span>
              <span className="text-2xl font-bold font-mono block mb-1" style={{ color: "var(--brand)" }}>
                {(modelInfo.roc_auc * 100).toFixed(2)}%
              </span>
              <span className="text-[10px]" style={{ color: "var(--foreground-muted)" }}>
                Discriminative ability index
              </span>
            </div>

            <div className="card-surface subtle-shadow p-5" style={{ backgroundColor: "var(--surface)" }}>
              <span className="text-[11px] font-semibold uppercase tracking-wider block mb-1" style={{ color: "var(--foreground-muted)" }}>
                Churn Recall
              </span>
              <span className="text-2xl font-bold font-mono block mb-1" style={{ color: "var(--teal)" }}>
                {(modelInfo.recall * 100).toFixed(2)}%
              </span>
              <span className="text-[10px]" style={{ color: "var(--foreground-muted)" }}>
                274 of 374 churners captured
              </span>
            </div>

            <div className="card-surface subtle-shadow p-5" style={{ backgroundColor: "var(--surface)" }}>
              <span className="text-[11px] font-semibold uppercase tracking-wider block mb-1" style={{ color: "var(--foreground-muted)" }}>
                F1-Score
              </span>
              <span className="text-2xl font-bold font-mono block mb-1" style={{ color: "var(--foreground)" }}>
                {(modelInfo.f1_score * 100).toFixed(2)}%
              </span>
              <span className="text-[10px]" style={{ color: "var(--foreground-muted)" }}>
                Harmonic precision/recall
              </span>
            </div>

            <div className="card-surface subtle-shadow p-5" style={{ backgroundColor: "var(--surface)" }}>
              <span className="text-[11px] font-semibold uppercase tracking-wider block mb-1" style={{ color: "var(--foreground-muted)" }}>
                Accuracy
              </span>
              <span className="text-2xl font-bold font-mono block mb-1" style={{ color: "var(--foreground)" }}>
                {(modelInfo.accuracy * 100).toFixed(2)}%
              </span>
              <span className="text-[10px]" style={{ color: "var(--foreground-muted)" }}>
                Untouched test cohort
              </span>
            </div>

            <div className="card-surface subtle-shadow p-5" style={{ backgroundColor: "var(--surface)" }}>
              <span className="text-[11px] font-semibold uppercase tracking-wider block mb-1" style={{ color: "var(--foreground-muted)" }}>
                Precision
              </span>
              <span className="text-2xl font-bold font-mono block mb-1" style={{ color: "var(--foreground)" }}>
                {(modelInfo.precision * 100).toFixed(2)}%
              </span>
              <span className="text-[10px]" style={{ color: "var(--foreground-muted)" }}>
                Operational retention precision
              </span>
            </div>
          </div>

          {/* Confusion Matrix and Feature Ranking */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
            {/* Untouched Test Confusion Matrix (5 cols) */}
            <div
              className="lg:col-span-5 card-surface subtle-shadow p-6"
              style={{ backgroundColor: "var(--surface)" }}
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
                <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                  Test Confusion Matrix @ {modelInfo.threshold.toFixed(2)}
                </h2>
                <span className="text-[11px] font-mono" style={{ color: "var(--foreground-muted)" }}>
                  N = {modelInfo.test_samples.toLocaleString()} Samples
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto text-center my-4 font-mono">
                {/* TN */}
                <div className="p-4 rounded-md border" style={{ backgroundColor: "var(--teal-soft)", borderColor: "transparent" }}>
                  <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: "var(--teal)" }}>
                    True Negative (TN)
                  </span>
                  <span className="text-2xl font-bold block my-1" style={{ color: "var(--foreground)" }}>
                    819
                  </span>
                  <span className="text-[10px] font-sans block" style={{ color: "var(--foreground-muted)" }}>
                    Correctly Retained
                  </span>
                </div>

                {/* FP */}
                <div className="p-4 rounded-md border" style={{ backgroundColor: "var(--amber-soft)", borderColor: "transparent" }}>
                  <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: "var(--amber)" }}>
                    False Positive (FP)
                  </span>
                  <span className="text-2xl font-bold block my-1" style={{ color: "var(--foreground)" }}>
                    214
                  </span>
                  <span className="text-[10px] font-sans block" style={{ color: "var(--foreground-muted)" }}>
                    Preemptive Outreach
                  </span>
                </div>

                {/* FN */}
                <div className="p-4 rounded-md border" style={{ backgroundColor: "var(--coral-soft)", borderColor: "transparent" }}>
                  <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: "var(--coral)" }}>
                    False Negative (FN)
                  </span>
                  <span className="text-2xl font-bold block my-1" style={{ color: "var(--foreground)" }}>
                    100
                  </span>
                  <span className="text-[10px] font-sans block" style={{ color: "var(--foreground-muted)" }}>
                    Missed Attrition
                  </span>
                </div>

                {/* TP */}
                <div className="p-4 rounded-md border" style={{ backgroundColor: "var(--brand-soft)", borderColor: "transparent" }}>
                  <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: "var(--brand)" }}>
                    True Positive (TP)
                  </span>
                  <span className="text-2xl font-bold block my-1" style={{ color: "var(--brand)" }}>
                    274
                  </span>
                  <span className="text-[10px] font-sans block" style={{ color: "var(--foreground-muted)" }}>
                    Captured Churn Risk
                  </span>
                </div>
              </div>

              <p className="text-[11px] leading-relaxed text-center" style={{ color: "var(--foreground-muted)" }}>
                Selecting threshold 0.35 reduces false negatives by 46.5% compared to the 0.50 default (187 down to 100 missed cases).
              </p>
            </div>

            {/* Global Feature Importance (7 cols) */}
            <div
              className="lg:col-span-7 card-surface subtle-shadow p-6"
              style={{ backgroundColor: "var(--surface)" }}
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
                <div>
                  <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                    Global Feature Importance
                  </h2>
                  <p className="text-xs mt-0.5" style={{ color: "var(--foreground-muted)" }}>
                    XGBoost Gain-Weighted Feature Ranking (Overall Model Drivers)
                  </p>
                </div>
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-xs uppercase tracking-wider"
                  style={{ backgroundColor: "var(--brand-soft)", color: "var(--brand)" }}
                >
                  GLOBAL EXPLAINABILITY
                </span>
              </div>

              <div className="space-y-3 pt-1">
                {featureImportance?.top_churn_drivers && featureImportance.top_churn_drivers.length > 0 ? (
                  featureImportance.top_churn_drivers.map((driver) => {
                    const maxImp = featureImportance.top_churn_drivers[0]?.importance || 0.2702;
                    const widthPct = Math.min(Math.round((driver.importance / maxImp) * 100), 100);
                    return (
                      <div key={driver.rank} className="text-xs">
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-semibold" style={{ color: "var(--foreground)" }}>
                            #{driver.rank} {driver.feature}
                          </span>
                          <span className="font-mono font-bold" style={{ color: "var(--brand)" }}>
                            {driver.importance.toFixed(4)}
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-xs bg-surface-secondary overflow-hidden">
                          <div
                            className="h-full rounded-xs transition-all duration-300"
                            style={{
                              width: `${widthPct}%`,
                              backgroundColor: driver.rank === 1 ? "var(--brand)" : "var(--teal)",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs py-4 text-center" style={{ color: "var(--foreground-muted)" }}>
                    No global feature drivers returned by service.
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
