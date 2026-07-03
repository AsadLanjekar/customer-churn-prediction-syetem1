"use client";

import DashboardLayout from "@/components/DashboardLayout";
import Link from "next/link";

export default function Dashboard() {
  const kpiData = [
    {
      title: "Total Customers",
      value: "12,450",
      trend: "2.4%",
      trendUp: true,
      icon: "groups",
      color: "text-primary-fixed-dim",
      badgeColor: "bg-tertiary-container/20 text-tertiary-fixed-dim",
    },
    {
      title: "Total Predictions",
      value: "8,210",
      trend: "12.1%",
      trendUp: true,
      icon: "memory",
      color: "text-secondary-fixed-dim",
      badgeColor: "bg-tertiary-container/20 text-tertiary-fixed-dim",
    },
    {
      title: "High Risk",
      value: "1,102",
      trend: "0.8%",
      trendUp: true,
      icon: "warning",
      color: "text-error",
      badgeColor: "bg-error-container/30 text-error",
      pulse: true,
      borderAccent: true,
    },
    {
      title: "Low Risk",
      value: "7,108",
      trend: null,
      icon: "verified_user",
      color: "text-emerald-400",
    },
    {
      title: "Avg Churn Prob",
      value: "14%",
      trend: "2.1%",
      trendUp: false,
      icon: "trending_down",
      color: "text-outline-variant",
      badgeColor: "bg-tertiary-container/20 text-tertiary-fixed-dim",
    },
    {
      title: "Model Accuracy",
      value: "94.2%",
      trend: null,
      icon: "precision_manufacturing",
      color: "text-primary-fixed-dim",
    },
  ];

  const recentAlerts = [
    { id: 1, name: "Albert Flores", service: "Fiber Optic", monthly: "$89.50", prob: "89%", risk: "High", tenure: "4 months" },
    { id: 2, name: "Darlene Robertson", service: "DSL", monthly: "$64.20", prob: "74%", risk: "High", tenure: "12 months" },
    { id: 3, name: "Kathryn Murphy", service: "Fiber Optic", monthly: "$102.30", prob: "81%", risk: "High", tenure: "8 months" },
    { id: 4, name: "Cody Fisher", service: "No Internet", monthly: "$20.15", prob: "62%", risk: "Medium", tenure: "3 months" },
  ];

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-headline text-2xl md:text-3xl font-bold text-on-surface dark:text-inverse-on-surface">
            Overview Dashboard
          </h2>
          <p className="font-body text-sm text-on-surface-variant mt-1">
            Real-time churn metrics and prediction accuracy for current modeling cycle.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-outline flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px] animate-spin-slow">sync</span>
            Last updated: Just now
          </span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {kpiData.map((kpi, idx) => (
          <div
            key={idx}
            className={`new-card p-6 relative overflow-hidden group transition-all duration-300 hover:scale-[1.01] ${
              kpi.borderAccent ? "border-l-4 border-l-error" : ""
            }`}
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className={`material-symbols-outlined text-[64px] ${kpi.color}`}>{kpi.icon}</span>
            </div>
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-body text-xs font-semibold text-[#bec4cf] uppercase tracking-wider flex items-center gap-2">
                {kpi.title}
                {kpi.pulse && <span className="w-2 h-2 rounded-full bg-error animate-pulse" />}
              </h3>
              <div className={`p-2 rounded-lg bg-surface-container-high/20 dark:bg-inverse-surface/20 ${kpi.color}`}>
                <span className="material-symbols-outlined text-sm">{kpi.icon}</span>
              </div>
            </div>
            <div className="flex items-end gap-3 z-10 relative">
              <span className="font-headline text-3xl font-bold text-white leading-none">{kpi.value}</span>
              {kpi.trend && (
                <span
                  className={`flex items-center text-xs font-semibold px-2 py-0.5 rounded-full mb-1 ${
                    kpi.trendUp && kpi.title === "High Risk"
                      ? "bg-error-container/30 text-error"
                      : "bg-tertiary-container/20 text-tertiary-fixed-dim"
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {kpi.trendUp ? "arrow_upward" : "arrow_downward"}
                  </span>
                  {kpi.trend}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Analytics & Recent Actions Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Quick Insights (SVG Chart) */}
        <div className="lg:col-span-7 rounded-xl border border-outline-variant/10 bg-surface-container-lowest/50 p-6 dark:bg-inverse-surface/10 backdrop-blur-md">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-headline font-bold text-lg text-on-surface dark:text-inverse-on-surface">
                Churn Distribution by Tenure
              </h3>
              <p className="font-body text-xs text-on-surface-variant">
                Comparison of churn vs. retained cohorts across customer life cycles.
              </p>
            </div>
          </div>

          {/* SVG Custom Premium Chart */}
          <div className="relative h-64 w-full">
            <svg viewBox="0 0 500 240" className="w-full h-full">
              {/* Grid Lines */}
              <line x1="40" y1="20" x2="480" y2="20" stroke="var(--color-outline-variant)" strokeOpacity="0.1" strokeDasharray="4" />
              <line x1="40" y1="70" x2="480" y2="70" stroke="var(--color-outline-variant)" strokeOpacity="0.1" strokeDasharray="4" />
              <line x1="40" y1="120" x2="480" y2="120" stroke="var(--color-outline-variant)" strokeOpacity="0.1" strokeDasharray="4" />
              <line x1="40" y1="170" x2="480" y2="170" stroke="var(--color-outline-variant)" strokeOpacity="0.1" strokeDasharray="4" />
              <line x1="40" y1="210" x2="480" y2="210" stroke="var(--color-outline-variant)" strokeOpacity="0.2" />

              {/* Area Under Curve - Retained (Emerald Green / Blue Gradient) */}
              <defs>
                <linearGradient id="retainedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#006e4b" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#006e4b" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="churnGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ba1a1a" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#ba1a1a" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Retained Cohort Area */}
              <path
                d="M 40 210 Q 100 150 160 110 T 280 60 T 400 40 T 480 30 L 480 210 Z"
                fill="url(#retainedGrad)"
              />
              <path
                d="M 40 210 Q 100 150 160 110 T 280 60 T 400 40 T 480 30"
                fill="none"
                stroke="#006e4b"
                strokeWidth="3"
              />

              {/* Churn Cohort Area */}
              <path
                d="M 40 100 Q 100 120 160 160 T 280 180 T 400 195 T 480 205 L 480 210 L 40 210 Z"
                fill="url(#churnGrad)"
              />
              <path
                d="M 40 100 Q 100 120 160 160 T 280 180 T 400 195 T 480 205"
                fill="none"
                stroke="#ba1a1a"
                strokeWidth="3"
                strokeDasharray="2 2"
              />

              {/* Chart Annotations */}
              <text x="50" y="90" fill="#ba1a1a" className="text-[10px] font-bold">Churn Cohort</text>
              <text x="240" y="50" fill="#006e4b" className="text-[10px] font-bold">Active Cohort</text>

              {/* X Axis Labels */}
              <text x="40" y="230" fill="currentColor" className="text-[9px] opacity-60">0m</text>
              <text x="150" y="230" fill="currentColor" className="text-[9px] opacity-60">12m</text>
              <text x="260" y="230" fill="currentColor" className="text-[9px] opacity-60">24m</text>
              <text x="370" y="230" fill="currentColor" className="text-[9px] opacity-60">48m</text>
              <text x="470" y="230" fill="currentColor" className="text-[9px] opacity-60">72m+</text>
            </svg>
          </div>
          <div className="flex gap-4 items-center justify-end mt-2 text-xs">
            <span className="flex items-center gap-1.5 text-[#006e4b]">
              <span className="h-3 w-3 rounded-full bg-[#006e4b]" /> Retained Customers
            </span>
            <span className="flex items-center gap-1.5 text-[#ba1a1a]">
              <span className="h-3 w-3 rounded-full bg-[#ba1a1a]" style={{ clipPath: "polygon(0 40%, 100% 40%, 100% 60%, 0 60%)" }} /> Churn Risk Cohort
            </span>
          </div>
        </div>

        {/* High-Risk Accounts Alerts */}
        <div className="lg:col-span-5 rounded-xl border border-outline-variant/10 bg-surface-container-lowest/50 p-6 dark:bg-inverse-surface/10 backdrop-blur-md flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-headline font-bold text-lg text-on-surface dark:text-inverse-on-surface">
                Critical Churn Alerts
              </h3>
              <Link href="/history" className="text-xs text-primary hover:underline">
                View All
              </Link>
            </div>
            <div className="space-y-4">
              {recentAlerts.map((alert) => (
                <div key={alert.id} className="flex justify-between items-center p-3 rounded-lg bg-surface-container dark:bg-[#14233c] hover:bg-surface-container-high dark:hover:bg-[#1c3050] transition-colors border border-outline-variant/5">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center font-bold text-indigo-500 dark:text-indigo-300 text-xs">
                      {alert.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div>
                      <h4 className="font-body text-sm font-semibold text-on-surface dark:text-inverse-on-surface">{alert.name}</h4>
                      <p className="font-body text-xs text-on-surface-variant">{alert.service} • {alert.tenure}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-headline font-bold text-error block">{alert.prob} Prob</span>
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-error-container/30 text-error">
                      {alert.risk} Risk
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-outline-variant/10">
            <Link
              href="/predict"
              className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-indigo-600 bg-transparent py-2.5 font-body text-sm font-semibold text-indigo-600 dark:text-indigo-400 dark:border-indigo-400 hover:bg-indigo-600/10 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm font-bold">online_prediction</span>
              Run Quick Assessment
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
