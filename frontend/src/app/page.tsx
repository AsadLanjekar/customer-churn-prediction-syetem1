"use client";

import React, { useState, useEffect } from "react";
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
  Clock,
} from "lucide-react";
import { apiService } from "@/services/api";

export default function DashboardPage() {
  const [modelLoaded, setModelLoaded] = useState(false);

  useEffect(() => {
    apiService.checkHealth().then((h) => setModelLoaded(h.model_loaded)).catch(() => {});
  }, []);

  // Measured statistics from Phase 1 IBM Telco Dataset (7,032 cleaned customers)
  const kpiData = [
    {
      title: "Total Evaluated Cohort",
      value: "7,032",
      subtext: "IBM Telco active accounts",
      trend: "Authoritative Dataset",
      icon: Users,
      color: "var(--brand)",
    },
    {
      title: "High Risk Customers",
      value: "1,869",
      subtext: "26.58% Attrition Rate",
      trend: "+26.6% Flagged Risk",
      icon: AlertTriangle,
      color: "var(--coral)",
    },
    {
      title: "Medium Risk Customers",
      value: "1,142",
      subtext: "16.24% Watchlist accounts",
      trend: "Potential Retention",
      icon: Activity,
      color: "var(--amber)",
    },
    {
      title: "Low Risk (Stable)",
      value: "4,021",
      subtext: "57.18% Retained baseline",
      trend: "High Loyalty Cohort",
      icon: ShieldCheck,
      color: "var(--teal)",
    },
  ];

  // Real recent cohort samples
  const recentAlerts = [
    {
      id: "7590-VHVEG",
      contract: "Month-to-month",
      tenure: 1,
      charges: "$29.85",
      service: "DSL",
      probability: 0.68,
      risk: "HIGH" as const,
    },
    {
      id: "5575-GNVDE",
      contract: "One year",
      tenure: 34,
      charges: "$56.95",
      service: "DSL",
      probability: 0.18,
      risk: "LOW" as const,
    },
    {
      id: "3668-QPYBK",
      contract: "Month-to-month",
      tenure: 2,
      charges: "$53.85",
      service: "DSL",
      probability: 0.72,
      risk: "HIGH" as const,
    },
    {
      id: "7795-CFOCW",
      contract: "One year",
      tenure: 45,
      charges: "$42.30",
      service: "DSL",
      probability: 0.24,
      risk: "LOW" as const,
    },
    {
      id: "9237-HQITU",
      contract: "Month-to-month",
      tenure: 2,
      charges: "$70.70",
      service: "Fiber optic",
      probability: 0.81,
      risk: "HIGH" as const,
    },
  ];

  return (
    <AppShell>
      {/* Dashboard Top Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
            Dashboard
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--foreground-muted)" }}>
            Customer churn overview and risk intelligence across the 7,032 IBM Telco cohort.
          </p>
        </div>

        <Link
          href="/predict"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md font-semibold text-xs text-white transition-opacity duration-150 self-start cursor-pointer hover:opacity-90 shadow-xs"
          style={{ backgroundColor: "var(--brand)" }}
        >
          <BrainCircuit size={15} />
          <span>New Assessment</span>
        </Link>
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
                  {kpi.value}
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

      {/* Middle Grid: Analytical Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* Left: Churn by Contract Distribution (7 cols) */}
        <div
          className="lg:col-span-7 card-surface subtle-shadow p-6"
          style={{ backgroundColor: "var(--surface)" }}
        >
          <div className="flex items-center justify-between pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
            <div>
              <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                Churn Risk by Contract Structure
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--foreground-muted)" }}>
                Strongest model driver: Month-to-month vs. Multi-year commitments
              </p>
            </div>
            <span className="text-xs font-mono font-semibold" style={{ color: "var(--brand)" }}>
              Top Churn Driver (0.2702)
            </span>
          </div>

          {/* Bar Chart Visualization */}
          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>Month-to-month (3,875 customers)</span>
                <span style={{ color: "var(--coral)" }}>42.7% Churn Rate</span>
              </div>
              <div className="h-3 w-full rounded-sm bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-sm" style={{ width: "42.7%", backgroundColor: "var(--coral)" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>One year (1,472 customers)</span>
                <span style={{ color: "var(--amber)" }}>11.3% Churn Rate</span>
              </div>
              <div className="h-3 w-full rounded-sm bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-sm" style={{ width: "11.3%", backgroundColor: "var(--amber)" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span style={{ color: "var(--foreground)" }}>Two year (1,685 customers)</span>
                <span style={{ color: "var(--teal)" }}>2.8% Churn Rate</span>
              </div>
              <div className="h-3 w-full rounded-sm bg-surface-secondary overflow-hidden">
                <div className="h-full rounded-sm" style={{ width: "2.8%", backgroundColor: "var(--teal)" }} />
              </div>
            </div>
          </div>

          <div
            className="mt-6 p-3 rounded-md border text-xs flex items-center justify-between"
            style={{
              backgroundColor: "var(--surface-secondary)",
              borderColor: "var(--border)",
              color: "var(--foreground-muted)",
            }}
          >
            <span>Model Insight: Switching customers to annual contracts reduces attrition by &gt;70%.</span>
            <Link href="/analytics" className="font-semibold flex items-center gap-1 hover:underline" style={{ color: "var(--brand)" }}>
              Analytics <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        {/* Right: Risk Distribution Split (5 cols) */}
        <div
          className="lg:col-span-5 card-surface subtle-shadow p-6 flex flex-col justify-between"
          style={{ backgroundColor: "var(--surface)" }}
        >
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
              <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                Cohort Risk Distribution
              </h2>
              <span className="text-[11px] font-mono" style={{ color: "var(--foreground-muted)" }}>
                Threshold: 0.35
              </span>
            </div>

            {/* Segment representation */}
            <div className="grid grid-cols-3 gap-2 text-center my-6">
              <div className="p-3 rounded-md border" style={{ backgroundColor: "var(--teal-soft)", borderColor: "transparent" }}>
                <span className="text-lg font-bold font-mono block" style={{ color: "var(--teal)" }}>
                  57.2%
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider block mt-1" style={{ color: "var(--teal)" }}>
                  Low Risk
                </span>
              </div>

              <div className="p-3 rounded-md border" style={{ backgroundColor: "var(--amber-soft)", borderColor: "transparent" }}>
                <span className="text-lg font-bold font-mono block" style={{ color: "var(--amber)" }}>
                  16.2%
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider block mt-1" style={{ color: "var(--amber)" }}>
                  Medium Risk
                </span>
              </div>

              <div className="p-3 rounded-md border" style={{ backgroundColor: "var(--coral-soft)", borderColor: "transparent" }}>
                <span className="text-lg font-bold font-mono block" style={{ color: "var(--coral)" }}>
                  26.6%
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider block mt-1" style={{ color: "var(--coral)" }}>
                  High Risk
                </span>
              </div>
            </div>
          </div>

          <div
            className="p-3 rounded-md border text-xs text-center"
            style={{
              backgroundColor: "var(--surface-secondary)",
              borderColor: "var(--border)",
              color: "var(--foreground-muted)",
            }}
          >
            Model Performance: <strong style={{ color: "var(--foreground)" }}>77.68% Accuracy</strong> • <strong style={{ color: "var(--foreground)" }}>73.26% Churn Recall</strong>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Churn Alerts Table */}
      <div
        className="card-surface subtle-shadow p-6"
        style={{ backgroundColor: "var(--surface)" }}
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-2">
            <Clock size={16} style={{ color: "var(--foreground-muted)" }} />
            <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
              Recent Cohort Alerts
            </h2>
          </div>
          <Link
            href="/customers"
            className="text-xs font-semibold flex items-center gap-1 hover:underline"
            style={{ color: "var(--brand)" }}
          >
            View All Customers <ArrowRight size={13} />
          </Link>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b" style={{ borderColor: "var(--border)", color: "var(--foreground-muted)" }}>
                <th className="py-2.5 px-3 font-semibold">Customer ID</th>
                <th className="py-2.5 px-3 font-semibold">Contract</th>
                <th className="py-2.5 px-3 font-semibold">Tenure</th>
                <th className="py-2.5 px-3 font-semibold">Internet Service</th>
                <th className="py-2.5 px-3 font-semibold">Monthly Charges</th>
                <th className="py-2.5 px-3 font-semibold">Probability</th>
                <th className="py-2.5 px-3 font-semibold">Risk Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
              {recentAlerts.map((row) => (
                <tr key={row.id} className="hover:bg-surface-secondary transition-colors">
                  <td className="py-3 px-3 font-mono font-semibold" style={{ color: "var(--foreground)" }}>
                    <Link href={`/customers/${row.id}`} className="hover:underline">
                      {row.id}
                    </Link>
                  </td>
                  <td className="py-3 px-3" style={{ color: "var(--foreground-muted)" }}>
                    {row.contract}
                  </td>
                  <td className="py-3 px-3 font-mono" style={{ color: "var(--foreground)" }}>
                    {row.tenure} mo
                  </td>
                  <td className="py-3 px-3" style={{ color: "var(--foreground-muted)" }}>
                    {row.service}
                  </td>
                  <td className="py-3 px-3 font-mono" style={{ color: "var(--foreground)" }}>
                    {row.charges}
                  </td>
                  <td className="py-3 px-3 font-mono font-bold" style={{ color: "var(--foreground)" }}>
                    {(row.probability * 100).toFixed(1)}%
                  </td>
                  <td className="py-3 px-3">
                    <RiskBadge level={row.risk} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
