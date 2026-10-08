"use client";

import React, { use } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import RiskBadge from "@/components/ui/RiskBadge";
import ProbabilityMeter from "@/components/ui/ProbabilityMeter";
import {
  ArrowLeft,
  User,
  CreditCard,
  Wifi,
  Layers,
  Sparkles,
} from "lucide-react";

interface CustomerDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function CustomerDetailPage({ params }: CustomerDetailPageProps) {
  const resolvedParams = use(params);
  const customerId = resolvedParams.id;

  // Sample customer profile detail
  const customer = {
    id: customerId,
    name: "Eleanor Vance",
    email: "eleanor.vance@example.com",
    gender: "Female",
    seniorCitizen: "No",
    partner: "No",
    dependents: "No",
    tenure: 2,
    phoneService: "Yes",
    multipleLines: "No",
    internetService: "Fiber optic",
    onlineSecurity: "No",
    onlineBackup: "No",
    deviceProtection: "No",
    techSupport: "No",
    streamingTv: "Yes",
    streamingMovies: "No",
    contract: "Month-to-month",
    paperlessBilling: "Yes",
    paymentMethod: "Electronic check",
    monthlyCharges: 79.85,
    totalCharges: 159.70,
    churnProbability: 0.732,
    riskLevel: "HIGH" as const,
    evaluatedDate: "2026-10-07 16:45:12",
  };

  return (
    <AppShell>
      {/* Back to Customers Link */}
      <div className="mb-4">
        <Link
          href="/customers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
          style={{ color: "var(--brand)" }}
        >
          <ArrowLeft size={14} />
          <span>Back to Customers Directory</span>
        </Link>
      </div>

      {/* Top Banner Header */}
      <div
        className="card-surface subtle-shadow p-6 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ backgroundColor: "var(--surface)" }}
      >
        <div className="flex items-center gap-4">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-md font-bold text-lg text-white"
            style={{ backgroundColor: "var(--brand)" }}
          >
            EV
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                {customer.name}
              </h1>
              <RiskBadge level={customer.riskLevel} size="sm" />
            </div>
            <div className="flex items-center gap-3 text-xs mt-1 font-mono" style={{ color: "var(--foreground-muted)" }}>
              <span>ID: {customer.id}</span>
              <span>•</span>
              <span>Evaluated: {customer.evaluatedDate}</span>
            </div>
          </div>
        </div>

        <Link
          href="/predict"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md font-semibold text-xs text-white transition-opacity self-start md:self-auto cursor-pointer hover:opacity-90 shadow-xs"
          style={{ backgroundColor: "var(--brand)" }}
        >
          <Sparkles size={14} />
          <span>Re-Evaluate Risk</span>
        </Link>
      </div>

      {/* Grid: Left Profiles, Right Risk Intelligence */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Customer Profiles (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Profile Overview Card */}
          <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--surface)" }}>
            <h2 className="text-sm font-bold tracking-tight pb-3 mb-4 border-b flex items-center gap-2" style={{ borderColor: "var(--border)", color: "var(--foreground)" }}>
              <User size={16} style={{ color: "var(--brand)" }} />
              Customer Demographics
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Gender</span>
                <span className="font-semibold" style={{ color: "var(--foreground)" }}>{customer.gender}</span>
              </div>
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Senior Citizen</span>
                <span className="font-semibold" style={{ color: "var(--foreground)" }}>{customer.seniorCitizen}</span>
              </div>
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Partner</span>
                <span className="font-semibold" style={{ color: "var(--foreground)" }}>{customer.partner}</span>
              </div>
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Dependents</span>
                <span className="font-semibold" style={{ color: "var(--foreground)" }}>{customer.dependents}</span>
              </div>
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Tenure</span>
                <span className="font-semibold font-mono" style={{ color: "var(--foreground)" }}>{customer.tenure} Months</span>
              </div>
            </div>
          </div>

          {/* Subscribed Services Card */}
          <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--surface)" }}>
            <h2 className="text-sm font-bold tracking-tight pb-3 mb-4 border-b flex items-center gap-2" style={{ borderColor: "var(--border)", color: "var(--foreground)" }}>
              <Wifi size={16} style={{ color: "var(--teal)" }} />
              Subscribed Services
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Internet Service</span>
                <span className="font-semibold" style={{ color: "var(--foreground)" }}>{customer.internetService}</span>
              </div>
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Phone Service</span>
                <span className="font-semibold" style={{ color: "var(--foreground)" }}>{customer.phoneService}</span>
              </div>
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Online Security</span>
                <span className="font-semibold" style={{ color: customer.onlineSecurity === "No" ? "var(--coral)" : "var(--foreground)" }}>
                  {customer.onlineSecurity}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Tech Support</span>
                <span className="font-semibold" style={{ color: customer.techSupport === "No" ? "var(--coral)" : "var(--foreground)" }}>
                  {customer.techSupport}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Streaming TV</span>
                <span className="font-semibold" style={{ color: "var(--foreground)" }}>{customer.streamingTv}</span>
              </div>
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Device Protection</span>
                <span className="font-semibold" style={{ color: "var(--foreground)" }}>{customer.deviceProtection}</span>
              </div>
            </div>
          </div>

          {/* Billing & Contract Card */}
          <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--surface)" }}>
            <h2 className="text-sm font-bold tracking-tight pb-3 mb-4 border-b flex items-center gap-2" style={{ borderColor: "var(--border)", color: "var(--foreground)" }}>
              <CreditCard size={16} style={{ color: "var(--brand)" }} />
              Contract & Billing Profile
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Contract Terms</span>
                <span className="font-semibold" style={{ color: "var(--coral)" }}>{customer.contract}</span>
              </div>
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Paperless Billing</span>
                <span className="font-semibold" style={{ color: "var(--foreground)" }}>{customer.paperlessBilling}</span>
              </div>
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Payment Method</span>
                <span className="font-semibold" style={{ color: "var(--foreground)" }}>{customer.paymentMethod}</span>
              </div>
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Monthly Charges</span>
                <span className="font-mono font-bold" style={{ color: "var(--foreground)" }}>${customer.monthlyCharges.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>Total Billed</span>
                <span className="font-mono font-bold" style={{ color: "var(--foreground)" }}>${customer.totalCharges.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Churn Risk & Telemetry (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Churn Risk Assessment Panel */}
          <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--surface)" }}>
            <div className="flex items-center justify-between pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
              <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                Churn Risk Assessment
              </h2>
              <RiskBadge level={customer.riskLevel} size="sm" />
            </div>

            <div className="space-y-4">
              <div
                className="p-4 rounded-md border"
                style={{
                  backgroundColor: "var(--surface-secondary)",
                  borderColor: "var(--border)",
                }}
              >
                <ProbabilityMeter probability={customer.churnProbability} threshold={0.35} />
              </div>

              <div className="space-y-2 text-xs border-t pt-3" style={{ borderColor: "var(--border)" }}>
                <div className="flex justify-between py-1">
                  <span style={{ color: "var(--foreground-muted)" }}>ML Threshold:</span>
                  <span className="font-mono font-bold" style={{ color: "var(--foreground)" }}>0.35</span>
                </div>
                <div className="flex justify-between py-1">
                  <span style={{ color: "var(--foreground-muted)" }}>Risk Status:</span>
                  <span className="font-semibold" style={{ color: "var(--coral)" }}>At-Risk of Attrition</span>
                </div>
                <div className="flex justify-between py-1">
                  <span style={{ color: "var(--foreground-muted)" }}>Primary Hazard Driver:</span>
                  <span className="font-semibold" style={{ color: "var(--foreground)" }}>Month-to-month Contract</span>
                </div>
              </div>
            </div>
          </div>

          {/* Retention Recommendations Panel */}
          <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--surface)" }}>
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
          </div>
        </div>
      </div>
    </AppShell>
  );
}
