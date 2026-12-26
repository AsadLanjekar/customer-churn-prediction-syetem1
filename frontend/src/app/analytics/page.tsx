"use client";

import React, { useState, useEffect, useCallback } from "react";
import AppShell from "@/components/layout/AppShell";
import { Database, RefreshCw, DollarSign, Calendar, TrendingUp } from "lucide-react";
import { apiService } from "@/services/api";
import type { AnalyticsOverviewResponse } from "@/types";

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    try {
      const res = await apiService.getAnalyticsOverview();
      setData(res);
      setError(null);
    } catch {
      setError("Failed to fetch database-derived analytics from PostgreSQL.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAnalytics = () => {
    setLoading(true);
    setError(null);
    void loadAnalytics();
  };

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const res = await apiService.getAnalyticsOverview();
        if (!cancelled) {
          setData(res);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError("Failed to fetch database-derived analytics from PostgreSQL.");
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

  const totalEvaluated = data?.total_evaluated ?? 0;
  const churnRate = data?.overall_churn_rate ? (data.overall_churn_rate * 100).toFixed(1) : "0.0";
  const revenueAtRisk = data?.total_monthly_revenue_at_risk ? data.total_monthly_revenue_at_risk.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00";
  const avgTenure = data?.avg_tenure_months ? data.avg_tenure_months.toFixed(1) : "0.0";

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
              Retention Analytics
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
              PostgreSQL Telemetry
            </span>
          </div>
          <p className="text-sm" style={{ color: "var(--foreground-muted)" }}>
            Real portfolio churn distributions, cohort breakdowns, and revenue at risk computed from PostgreSQL.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md font-semibold text-xs border transition-colors cursor-pointer self-start disabled:opacity-50"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            color: "var(--foreground)",
          }}
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          <span>Refresh Analytics</span>
        </button>
      </div>

      {/* Top Aggregated Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card-surface subtle-shadow p-5" style={{ backgroundColor: "var(--surface)" }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold" style={{ color: "var(--foreground-muted)" }}>Total Evaluated</span>
            <Database size={16} style={{ color: "var(--brand)" }} />
          </div>
          <span className="text-2xl font-mono font-bold block" style={{ color: "var(--foreground)" }}>
            {loading ? "..." : totalEvaluated}
          </span>
          <span className="text-[11px]" style={{ color: "var(--foreground-muted)" }}>Accounts in database</span>
        </div>

        <div className="card-surface subtle-shadow p-5" style={{ backgroundColor: "var(--surface)" }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold" style={{ color: "var(--foreground-muted)" }}>Portfolio Churn Rate</span>
            <TrendingUp size={16} style={{ color: "var(--coral)" }} />
          </div>
          <span className="text-2xl font-mono font-bold block" style={{ color: "var(--coral)" }}>
            {loading ? "..." : `${churnRate}%`}
          </span>
          <span className="text-[11px]" style={{ color: "var(--foreground-muted)" }}>Historical predictions</span>
        </div>

        <div className="card-surface subtle-shadow p-5" style={{ backgroundColor: "var(--surface)" }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold" style={{ color: "var(--foreground-muted)" }}>Monthly Rev. at Risk</span>
            <DollarSign size={16} style={{ color: "var(--amber)" }} />
          </div>
          <span className="text-2xl font-mono font-bold block" style={{ color: "var(--amber)" }}>
            {loading ? "..." : `$${revenueAtRisk}`}
          </span>
          <span className="text-[11px]" style={{ color: "var(--foreground-muted)" }}>Predicted churn MRR</span>
        </div>

        <div className="card-surface subtle-shadow p-5" style={{ backgroundColor: "var(--surface)" }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-semibold" style={{ color: "var(--foreground-muted)" }}>Average Tenure</span>
            <Calendar size={16} style={{ color: "var(--teal)" }} />
          </div>
          <span className="text-2xl font-mono font-bold block" style={{ color: "var(--teal)" }}>
            {loading ? "..." : `${avgTenure} mos`}
          </span>
          <span className="text-[11px]" style={{ color: "var(--foreground-muted)" }}>Cohort lifetime</span>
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
                Actual churn probability breakdown per contract tier
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            {data?.contract_churn_breakdown && data.contract_churn_breakdown.length > 0 ? (
              data.contract_churn_breakdown.map((item) => {
                const ratePct = (item.churn_rate * 100).toFixed(1);
                const isHigh = item.churn_rate >= 0.35;
                const barColor = isHigh ? "var(--coral)" : "var(--teal)";

                return (
                  <div key={item.cohort}>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span style={{ color: "var(--foreground)" }}>
                        {item.cohort} ({item.total} accounts)
                      </span>
                      <span style={{ color: barColor }}>{ratePct}% Churn</span>
                    </div>
                    <div className="h-3 w-full rounded-sm overflow-hidden" style={{ backgroundColor: "var(--surface-secondary)" }}>
                      <div className="h-full rounded-sm transition-all duration-300" style={{ width: `${ratePct}%`, backgroundColor: barColor }} />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-xs" style={{ color: "var(--foreground-muted)" }}>
                Insufficient customer predictions in PostgreSQL to display contract analytics.
              </div>
            )}
          </div>
        </div>

        {/* 2. Churn by Internet Service */}
        <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--surface)" }}>
          <div className="flex justify-between items-center pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
            <div>
              <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                Churn Rate by Internet Service
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--foreground-muted)" }}>
                Fiber optic vs DSL vs No Internet connectivity
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-2">
            {data?.internet_service_breakdown && data.internet_service_breakdown.length > 0 ? (
              data.internet_service_breakdown.map((item) => {
                const ratePct = (item.churn_rate * 100).toFixed(1);
                const isHigh = item.churn_rate >= 0.35;
                const barColor = isHigh ? "var(--coral)" : "var(--teal)";

                return (
                  <div key={item.cohort}>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span style={{ color: "var(--foreground)" }}>
                        {item.cohort} ({item.total} accounts)
                      </span>
                      <span style={{ color: barColor }}>{ratePct}% Churn</span>
                    </div>
                    <div className="h-3 w-full rounded-sm overflow-hidden" style={{ backgroundColor: "var(--surface-secondary)" }}>
                      <div className="h-full rounded-sm transition-all duration-300" style={{ width: `${ratePct}%`, backgroundColor: barColor }} />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center text-xs" style={{ color: "var(--foreground-muted)" }}>
                Insufficient customer predictions in PostgreSQL to display service analytics.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Tenure Cohorts Breakdown */}
      <div className="card-surface subtle-shadow p-6 mb-6" style={{ backgroundColor: "var(--surface)" }}>
        <div className="flex justify-between items-center pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div>
            <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
              Tenure Lifecycle Risk Cohorts
            </h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--foreground-muted)" }}>
              Attrition curve across customer lifetime intervals
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data?.tenure_cohorts && data.tenure_cohorts.length > 0 ? (
            data.tenure_cohorts.map((cohort) => {
              const ratePct = (cohort.churn_rate * 100).toFixed(1);
              const isHigh = cohort.churn_rate >= 0.35;
              const accentColor = isHigh ? "var(--coral)" : "var(--teal)";

              return (
                <div
                  key={cohort.cohort}
                  className="p-4 rounded-md border"
                  style={{
                    backgroundColor: "var(--surface-secondary)",
                    borderColor: "var(--border)",
                  }}
                >
                  <span className="text-xs font-semibold block mb-1" style={{ color: "var(--foreground-muted)" }}>
                    {cohort.cohort}
                  </span>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-xl font-mono font-bold" style={{ color: accentColor }}>
                      {ratePct}%
                    </span>
                    <span className="text-[11px]" style={{ color: "var(--foreground-muted)" }}>
                      {cohort.total} accounts
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-xs overflow-hidden" style={{ backgroundColor: "var(--surface)" }}>
                    <div className="h-full rounded-xs" style={{ width: `${ratePct}%`, backgroundColor: accentColor }} />
                  </div>
                  <span className="block text-[10px] mt-2 font-mono" style={{ color: "var(--foreground-muted)" }}>
                    Avg charges: ${cohort.avg_monthly_charges.toFixed(2)}/mo
                  </span>
                </div>
              );
            })
          ) : (
            <div className="col-span-4 py-8 text-center text-xs" style={{ color: "var(--foreground-muted)" }}>
              No tenure cohorts recorded in PostgreSQL yet.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
