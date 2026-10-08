"use client";

import React from "react";
import AppShell from "@/components/layout/AppShell";
import { Info, BarChart2 } from "lucide-react";

export default function AnalyticsPage() {
  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
            Retention Analytics
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--foreground-muted)" }}>
            Statistical attrition distributions and churn correlations across the IBM Telco cohort.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold self-start"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--foreground-muted)",
            }}
          >
            <Info size={13} style={{ color: "var(--brand)" }} />
            <span>Dataset Cohort: 7,032 Evaluated Accounts</span>
          </div>

          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold self-start"
            style={{
              backgroundColor: "var(--surface-secondary)",
              borderColor: "var(--border)",
              color: "var(--foreground-muted)",
            }}
          >
            <BarChart2 size={13} style={{ color: "var(--teal)" }} />
            <span>Phase 5 Live Aggregations Planned</span>
          </div>
        </div>
      </div>

      {/* Grid: 2 Columns of analytical cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* 1. Churn by Contract */}
        <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--surface)" }}>
          <div className="flex justify-between items-center pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
            <div>
              <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                Churn Rate by Contract Commitment
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--foreground-muted)" }}>
                Short-term vs. Multi-year churn probabilities
              </p>
            </div>
            <span className="font-mono text-xs font-bold" style={{ color: "var(--coral)" }}>
              Peak 42.7%
            </span>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>Month-to-month (3,875 accounts)</span>
                <span style={{ color: "var(--coral)" }}>42.7% Churn</span>
              </div>
              <div className="h-3 w-full rounded-xs bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-xs" style={{ width: "42.7%", backgroundColor: "var(--coral)" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>One year (1,472 accounts)</span>
                <span style={{ color: "var(--amber)" }}>11.3% Churn</span>
              </div>
              <div className="h-3 w-full rounded-xs bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-xs" style={{ width: "11.3%", backgroundColor: "var(--amber)" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>Two year (1,685 accounts)</span>
                <span style={{ color: "var(--teal)" }}>2.8% Churn</span>
              </div>
              <div className="h-3 w-full rounded-xs bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-xs" style={{ width: "2.8%", backgroundColor: "var(--teal)" }} />
              </div>
            </div>
          </div>
        </div>

        {/* 2. Churn by Internet Service */}
        <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--surface)" }}>
          <div className="flex justify-between items-center pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
            <div>
              <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                Churn Rate by Internet Service Type
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--foreground-muted)" }}>
                Fiber Optic vs DSL vs Phone-only
              </p>
            </div>
            <span className="font-mono text-xs font-bold" style={{ color: "var(--coral)" }}>
              Fiber: 41.9%
            </span>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>Fiber optic (3,096 accounts)</span>
                <span style={{ color: "var(--coral)" }}>41.9% Churn</span>
              </div>
              <div className="h-3 w-full rounded-xs bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-xs" style={{ width: "41.9%", backgroundColor: "var(--coral)" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>DSL (2,416 accounts)</span>
                <span style={{ color: "var(--amber)" }}>19.0% Churn</span>
              </div>
              <div className="h-3 w-full rounded-xs bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-xs" style={{ width: "19.0%", backgroundColor: "var(--amber)" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>No Internet Service (1,520 accounts)</span>
                <span style={{ color: "var(--teal)" }}>7.4% Churn</span>
              </div>
              <div className="h-3 w-full rounded-xs bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-xs" style={{ width: "7.4%", backgroundColor: "var(--teal)" }} />
              </div>
            </div>
          </div>
        </div>

        {/* 3. Churn by Payment Method */}
        <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--surface)" }}>
          <div className="flex justify-between items-center pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
            <div>
              <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                Payment Method Correlation
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--foreground-muted)" }}>
                Electronic check manual payments vs. automated billing
              </p>
            </div>
            <span className="font-mono text-xs font-bold" style={{ color: "var(--coral)" }}>
              Manual: 45.3%
            </span>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>Electronic check (2,365 accounts)</span>
                <span style={{ color: "var(--coral)" }}>45.3% Churn</span>
              </div>
              <div className="h-3 w-full rounded-xs bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-xs" style={{ width: "45.3%", backgroundColor: "var(--coral)" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>Mailed check (1,604 accounts)</span>
                <span style={{ color: "var(--amber)" }}>19.2% Churn</span>
              </div>
              <div className="h-3 w-full rounded-xs bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-xs" style={{ width: "19.2%", backgroundColor: "var(--amber)" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>Bank transfer (auto) (1,542 accounts)</span>
                <span style={{ color: "var(--teal)" }}>16.7% Churn</span>
              </div>
              <div className="h-3 w-full rounded-xs bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-xs" style={{ width: "16.7%", backgroundColor: "var(--teal)" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>Credit card (auto) (1,521 accounts)</span>
                <span style={{ color: "var(--teal)" }}>15.3% Churn</span>
              </div>
              <div className="h-3 w-full rounded-xs bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-xs" style={{ width: "15.3%", backgroundColor: "var(--teal)" }} />
              </div>
            </div>
          </div>
        </div>

        {/* 4. Tenure Lifecycle Decay */}
        <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--surface)" }}>
          <div className="flex justify-between items-center pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
            <div>
              <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                Tenure Lifecycle Attrition
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--foreground-muted)" }}>
                Hazard decay over customer tenure groups
              </p>
            </div>
            <span className="font-mono text-xs font-bold" style={{ color: "var(--brand)" }}>
              Early: 47.7%
            </span>
          </div>

          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>0 - 12 Months (2,175 accounts)</span>
                <span style={{ color: "var(--coral)" }}>47.7% Churn (Critical Window)</span>
              </div>
              <div className="h-3 w-full rounded-xs bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-xs" style={{ width: "47.7%", backgroundColor: "var(--coral)" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>13 - 24 Months (1,024 accounts)</span>
                <span style={{ color: "var(--amber)" }}>28.7% Churn</span>
              </div>
              <div className="h-3 w-full rounded-xs bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-xs" style={{ width: "28.7%", backgroundColor: "var(--amber)" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>25 - 48 Months (1,594 accounts)</span>
                <span style={{ color: "var(--amber)" }}>20.4% Churn</span>
              </div>
              <div className="h-3 w-full rounded-xs bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-xs" style={{ width: "20.4%", backgroundColor: "var(--amber)" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>49 - 72 Months (2,239 accounts)</span>
                <span style={{ color: "var(--teal)" }}>9.5% Churn (Loyal Base)</span>
              </div>
              <div className="h-3 w-full rounded-xs bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-xs" style={{ width: "9.5%", backgroundColor: "var(--teal)" }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
