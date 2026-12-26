"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import RiskBadge from "@/components/ui/RiskBadge";
import {
  Users,
  AlertTriangle,
  ShieldCheck,
  ArrowRight,
  BrainCircuit,
  Activity,
  Database,
  RefreshCw,
} from "lucide-react";
import { apiService } from "@/services/api";
import type { DashboardAnalyticsResponse } from "@/types";

export default function DashboardPage() {
  const [analytics, setAnalytics] = useState<DashboardAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    try {
      const data = await apiService.getDashboardAnalytics();
      setAnalytics(data);
      setError(null);
    } catch {
      setError("Unable to load real-time analytics from PostgreSQL.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDashboardData = () => {
    setLoading(true);
    setError(null);
    void loadDashboardData();
  };

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const data = await apiService.getDashboardAnalytics();
        if (!cancelled) {
          setAnalytics(data);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load real-time analytics from PostgreSQL.");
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

  const total = analytics?.total_customers ?? 0;
  const highRisk = analytics?.high_risk_count ?? 0;
  const mediumRisk = analytics?.medium_risk_count ?? 0;
  const lowRisk = analytics?.low_risk_count ?? 0;
  const totalPreds = analytics?.total_predictions ?? 0;
  const avgProb = analytics?.avg_churn_probability ? (analytics.avg_churn_probability * 100).toFixed(1) : "0.0";

  const highPct = totalPreds > 0 ? ((highRisk / totalPreds) * 100).toFixed(1) : "0.0";
  const medPct = totalPreds > 0 ? ((mediumRisk / totalPreds) * 100).toFixed(1) : "0.0";
  const lowPct = totalPreds > 0 ? ((lowRisk / totalPreds) * 100).toFixed(1) : "0.0";

  const kpiData = [
    {
      title: "Persisted Customers",
      value: total.toLocaleString(),
      subtext: `${totalPreds} Predictions executed`,
      trend: "PostgreSQL Database",
      icon: Users,
      color: "var(--brand)",
    },
    {
      title: "High Risk Customers",
      value: highRisk.toLocaleString(),
      subtext: `${highPct}% of assessments`,
      trend: "Threshold ≥ 0.65",
      icon: AlertTriangle,
      color: "var(--coral)",
    },
    {
      title: "Medium Risk (Watchlist)",
      value: mediumRisk.toLocaleString(),
      subtext: `${medPct}% of assessments`,
      trend: "0.35 ≤ p < 0.65",
      icon: Activity,
      color: "var(--amber)",
    },
    {
      title: "Low Risk (Stable)",
      value: lowRisk.toLocaleString(),
      subtext: `${lowPct}% of assessments`,
      trend: "Threshold < 0.35",
      icon: ShieldCheck,
      color: "var(--teal)",
    },
  ];

  return (
    <AppShell>
      {/* Dashboard Top Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
              Executive Dashboard
            </h1>
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border"
              style={{
                backgroundColor: "var(--surface-secondary)",
                borderColor: "var(--border)",
                color: "var(--teal)",
              }}
            >
              <Database size={10} />
              PostgreSQL Connected
            </span>
          </div>
          <p className="text-sm" style={{ color: "var(--foreground-muted)" }}>
            Live customer churn intelligence and portfolio risk metrics computed directly from PostgreSQL.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md font-semibold text-xs border transition-colors cursor-pointer disabled:opacity-50"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--foreground)",
            }}
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
          <Link
            href="/predict"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md font-semibold text-xs text-white transition-opacity duration-150 cursor-pointer hover:opacity-90 shadow-xs"
            style={{ backgroundColor: "var(--brand)" }}
          >
            <BrainCircuit size={15} />
            <span>New Assessment</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpiData.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className="card-surface subtle-shadow p-5 flex flex-col justify-between"
              style={{ backgroundColor: "var(--surface)" }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--foreground-muted)" }}>
                  {kpi.title}
                </span>
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-md"
                  style={{ backgroundColor: "var(--surface-secondary)" }}
                >
                  <Icon size={16} style={{ color: kpi.color }} />
                </div>
              </div>

              <div>
                <span className="text-2xl font-bold font-mono tracking-tight block mb-1" style={{ color: "var(--foreground)" }}>
                  {loading ? "..." : kpi.value}
                </span>
                <div className="flex items-center justify-between text-[11px]">
                  <span style={{ color: "var(--foreground-muted)" }}>{kpi.subtext}</span>
                  <span className="font-semibold" style={{ color: kpi.color }}>{kpi.trend}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle Grid: Live Analytics Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* Left: Contract Distribution (7 cols) */}
        <div
          className="lg:col-span-7 card-surface subtle-shadow p-6"
          style={{ backgroundColor: "var(--surface)" }}
        >
          <div className="flex items-center justify-between pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
            <div>
              <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                Portfolio Commitment Breakdown
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--foreground-muted)" }}>
                Customer distribution across contract terms
              </p>
            </div>
            <span className="text-xs font-mono font-semibold" style={{ color: "var(--brand)" }}>
              Avg Prob: {avgProb}%
            </span>
          </div>

          {/* Bar Chart Visualization */}
          <div className="space-y-4 pt-2">
            {Object.entries(analytics?.contract_distribution || {}).length > 0 ? (
              Object.entries(analytics?.contract_distribution || {}).map(([contract, count]) => {
                const pct = total > 0 ? ((count / total) * 100).toFixed(1) : "0.0";
                const isShortTerm = contract.toLowerCase().includes("month");
                const barColor = isShortTerm ? "var(--coral)" : "var(--teal)";

                return (
                  <div key={contract}>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span style={{ color: "var(--foreground)" }}>
                        {contract} ({count} accounts)
                      </span>
                      <span style={{ color: barColor }}>{pct}% of cohort</span>
                    </div>
                    <div className="h-3 w-full rounded-sm overflow-hidden" style={{ backgroundColor: "var(--surface-secondary)" }}>
                      <div className="h-full rounded-sm transition-all duration-300" style={{ width: `${pct}%`, backgroundColor: barColor }} />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-xs" style={{ color: "var(--foreground-muted)" }}>
                No customer contracts recorded in PostgreSQL yet. Register customers to view live distribution.
              </div>
            )}
          </div>
        </div>

        {/* Right: Portfolio Risk Ratio (5 cols) */}
        <div
          className="lg:col-span-5 card-surface subtle-shadow p-6 flex flex-col justify-between"
          style={{ backgroundColor: "var(--surface)" }}
        >
          <div>
            <div className="pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
              <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                Portfolio Risk Tiers
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--foreground-muted)" }}>
                Distribution of predictions across operational tiers
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div
                className="flex items-center justify-between p-3 rounded-md border text-xs"
                style={{
                  backgroundColor: "rgba(224, 86, 36, 0.05)",
                  borderColor: "rgba(224, 86, 36, 0.2)",
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--coral)" }} />
                  <span className="font-semibold" style={{ color: "var(--foreground)" }}>High Risk (≥ 65%)</span>
                </div>
                <span className="font-mono font-bold" style={{ color: "var(--coral)" }}>
                  {highRisk} ({highPct}%)
                </span>
              </div>

              <div
                className="flex items-center justify-between p-3 rounded-md border text-xs"
                style={{
                  backgroundColor: "rgba(235, 148, 12, 0.05)",
                  borderColor: "rgba(235, 148, 12, 0.2)",
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--amber)" }} />
                  <span className="font-semibold" style={{ color: "var(--foreground)" }}>Medium Risk (35-65%)</span>
                </div>
                <span className="font-mono font-bold" style={{ color: "var(--amber)" }}>
                  {mediumRisk} ({medPct}%)
                </span>
              </div>

              <div
                className="flex items-center justify-between p-3 rounded-md border text-xs"
                style={{
                  backgroundColor: "rgba(18, 148, 133, 0.05)",
                  borderColor: "rgba(18, 148, 133, 0.2)",
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--teal)" }} />
                  <span className="font-semibold" style={{ color: "var(--foreground)" }}>Low Risk (&lt; 35%)</span>
                </div>
                <span className="font-mono font-bold" style={{ color: "var(--teal)" }}>
                  {lowRisk} ({lowPct}%)
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t mt-4 flex items-center justify-between text-[11px]" style={{ borderColor: "var(--border)", color: "var(--foreground-muted)" }}>
            <span>Model Decision Threshold</span>
            <span className="font-mono font-bold" style={{ color: "var(--foreground)" }}>0.35 (Tuned XGBoost)</span>
          </div>
        </div>
      </div>

      {/* Bottom Table: Recent Predictions */}
      <div
        className="card-surface subtle-shadow p-6 mb-6"
        style={{ backgroundColor: "var(--surface)" }}
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div>
            <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
              Recent Prediction Activity
            </h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--foreground-muted)" }}>
              Chronologically persisted evaluations in PostgreSQL
            </p>
          </div>
          <Link
            href="/history"
            className="text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer hover:underline"
            style={{ color: "var(--brand)" }}
          >
            <span>View Full History</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {analytics?.recent_predictions && analytics.recent_predictions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: "var(--border)", color: "var(--foreground-muted)" }}>
                  <th className="pb-2.5 font-semibold">Customer ID</th>
                  <th className="pb-2.5 font-semibold">Evaluated At</th>
                  <th className="pb-2.5 font-semibold">Churn Probability</th>
                  <th className="pb-2.5 font-semibold">Classification</th>
                  <th className="pb-2.5 font-semibold">Operational Tier</th>
                  <th className="pb-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                {analytics.recent_predictions.map((p) => {
                  const probPct = (p.churn_probability * 100).toFixed(1);
                  return (
                    <tr key={p.id} className="hover:bg-black/2 dark:hover:bg-white/2 transition-colors">
                      <td className="py-3 font-mono font-bold" style={{ color: "var(--foreground)" }}>
                        <Link href={`/customers/${p.customer_id}`} className="hover:underline">
                          {p.customer_id}
                        </Link>
                      </td>
                      <td className="py-3" style={{ color: "var(--foreground-muted)" }}>
                        {new Date(p.created_at).toLocaleString()}
                      </td>
                      <td className="py-3 font-mono font-bold" style={{ color: "var(--foreground)" }}>
                        {probPct}%
                      </td>
                      <td className="py-3">
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: p.prediction === 1 ? "rgba(224, 86, 36, 0.1)" : "rgba(18, 148, 133, 0.1)",
                            color: p.prediction === 1 ? "var(--coral)" : "var(--teal)",
                          }}
                        >
                          {p.prediction_label}
                        </span>
                      </td>
                      <td className="py-3">
                        <RiskBadge risk={p.risk_level} />
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href={`/customers/${p.customer_id}`}
                          className="font-semibold transition-colors hover:underline inline-flex items-center gap-1"
                          style={{ color: "var(--brand)" }}
                        >
                          <span>Profile</span>
                          <ArrowRight size={11} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-xs" style={{ color: "var(--foreground-muted)" }}>
            No prediction evaluations persisted yet. Run a prediction to see live history.
          </div>
        )}
      </div>
    </AppShell>
  );
}
