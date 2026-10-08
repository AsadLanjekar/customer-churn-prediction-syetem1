"use client";

import React from "react";
import AppShell from "@/components/layout/AppShell";
import {
  ShieldAlert,
  BrainCircuit,
  Server,
  Code2,
  CheckCircle2,
  Layers,
  Database,
  Cpu,
} from "lucide-react";

export default function AboutPage() {
  const stack = [
    {
      name: "FastAPI Backend",
      role: "High-performance REST API & ML Inference Service",
      status: "Active (Phase 2)",
      icon: Server,
    },
    {
      name: "Tuned XGBoost",
      role: "Machine Learning Classifier (150 trees, max_depth=3, CV ROC-AUC: 0.8509)",
      status: "Active (Phase 1)",
      icon: Cpu,
    },
    {
      name: "scikit-learn Pipeline",
      role: "ColumnTransformer with StandardScaler & OneHotEncoder",
      status: "Active (Phase 1)",
      icon: Layers,
    },
    {
      name: "Next.js & React",
      role: "Enterprise Dashboard with App Router, TypeScript & Tailwind CSS",
      status: "Active (Phase 3)",
      icon: Code2,
    },
    {
      name: "PostgreSQL",
      role: "Relational persistence for prediction audit trails & user history",
      status: "Planned (Phase 5)",
      icon: Database,
    },
  ];

  return (
    <AppShell>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
          About RetentionAI
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          Enterprise Churn Engine architecture, machine learning methodology, and platform mission.
        </p>
      </div>

      <div className="space-y-6 max-w-4xl">
        {/* Mission Card */}
        <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--bg-surface)" }}>
          <div className="flex items-center gap-3 pb-3 mb-4 border-b" style={{ borderColor: "var(--border-subtle)" }}>
            <div
              className="flex h-9 w-9 items-center justify-center rounded-md text-white font-bold"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              <ShieldAlert size={20} />
            </div>
            <div>
              <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
                Platform Mission & Methodology
              </h2>
              <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                Mitigating recurring revenue loss through disciplined machine learning
              </span>
            </div>
          </div>

          <p className="text-xs leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
            RetentionAI is an end-to-end machine learning platform designed to predict customer attrition risk before it occurs.
            Built upon the authoritative IBM Telco Customer Churn cohort of 7,032 accounts, the system enforces a strict ML contract
            spanning 19 predictive attributes.
          </p>

          <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Rather than optimizing purely for generic classification accuracy, the decision boundary is calibrated to an operational
            retention threshold of <strong>0.35</strong> selected via 5-fold cross-validation out-of-fold training probabilities. This prioritization
            maximizes churn recall (<strong>73.26%</strong>) and harmonic F1 score (<strong>63.57%</strong>), capturing 46.5% more at-risk accounts
            than standard uncalibrated 0.50 thresholds.
          </p>
        </div>

        {/* Technology Architecture Stack */}
        <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--bg-surface)" }}>
          <h2 className="text-sm font-bold tracking-tight pb-3 mb-4 border-b" style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
            Technology & Infrastructure Stack
          </h2>

          <div className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
            {stack.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div
                      className="p-2 rounded-md mt-0.5"
                      style={{ backgroundColor: "var(--bg-surface-secondary)" }}
                    >
                      <Icon size={16} style={{ color: "var(--brand-primary)" }} />
                    </div>
                    <div>
                      <span className="text-xs font-bold block" style={{ color: "var(--text-primary)" }}>
                        {item.name}
                      </span>
                      <span className="text-[11px] block mt-0.5" style={{ color: "var(--text-secondary)" }}>
                        {item.role}
                      </span>
                    </div>
                  </div>

                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-xs shrink-0 uppercase tracking-wider"
                    style={{
                      backgroundColor: item.status.includes("Active")
                        ? "var(--risk-low-bg)"
                        : "var(--brand-bg-subtle)",
                      color: item.status.includes("Active")
                        ? "var(--risk-low)"
                        : "var(--brand-primary)",
                    }}
                  >
                    {item.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rigorous Engineering Principles */}
        <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--bg-surface)" }}>
          <h2 className="text-sm font-bold tracking-tight pb-3 mb-3 border-b" style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
            Data Engineering Standards
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
            <div className="flex items-start gap-2">
              <CheckCircle2 size={14} className="shrink-0 mt-0.5" style={{ color: "var(--risk-low)" }} />
              <span style={{ color: "var(--text-secondary)" }}>
                Strict test-set isolation (threshold calibrated solely on 5-fold CV training folds).
              </span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 size={14} className="shrink-0 mt-0.5" style={{ color: "var(--risk-low)" }} />
              <span style={{ color: "var(--text-secondary)" }}>
                Zero inference leakage (customerID dropped, preprocessing serialized in Pipeline).
              </span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 size={14} className="shrink-0 mt-0.5" style={{ color: "var(--risk-low)" }} />
              <span style={{ color: "var(--text-secondary)" }}>
                Deterministic feature contract shared across ML pipeline, FastAPI, and Next.js.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 size={14} className="shrink-0 mt-0.5" style={{ color: "var(--risk-low)" }} />
              <span style={{ color: "var(--text-secondary)" }}>
                Live measured metrics only — no fabricated claims or synthetic shortcuts.
              </span>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
