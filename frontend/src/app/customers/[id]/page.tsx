"use client";

import React, { use, useState, useEffect } from "react";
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
  RefreshCw,
  Clock,
  Database,
} from "lucide-react";
import { apiService } from "@/services/api";
import type { CustomerResponse, PredictionRecordResponse } from "@/types";

interface CustomerDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function CustomerDetailPage({ params }: CustomerDetailPageProps) {
  const resolvedParams = use(params);
  const customerId = resolvedParams.id;

  const [customer, setCustomer] = useState<CustomerResponse | null>(null);
  const [predictions, setPredictions] = useState<PredictionRecordResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const [custData, predData] = await Promise.all([
          apiService.getCustomerById(customerId),
          apiService.getCustomerPredictions(customerId).catch(() => ({ items: [], total: 0, page: 1, page_size: 15, pages: 1 })),
        ]);
        if (!cancelled) {
          setCustomer(custData);
          setPredictions(predData.items);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError(`Customer account '${customerId}' not found in PostgreSQL.`);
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
  }, [customerId]);

  if (loading) {
    return (
      <AppShell>
        <div className="py-20 text-center text-xs" style={{ color: "var(--foreground-muted)" }}>
          <RefreshCw size={24} className="animate-spin mx-auto mb-2 opacity-50" />
          Loading customer account from PostgreSQL...
        </div>
      </AppShell>
    );
  }

  if (error || !customer) {
    return (
      <AppShell>
        <div className="p-8 text-center card-surface rounded-lg" style={{ backgroundColor: "var(--surface)" }}>
          <Database size={32} className="mx-auto mb-3 opacity-40" />
          <h2 className="text-base font-bold mb-1" style={{ color: "var(--foreground)" }}>Customer Not Found</h2>
          <p className="text-xs mb-4" style={{ color: "var(--foreground-muted)" }}>{error || "Record does not exist."}</p>
          <Link
            href="/customers"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold text-white"
            style={{ backgroundColor: "var(--brand)" }}
          >
            <ArrowLeft size={14} />
            <span>Return to Directory</span>
          </Link>
        </div>
      </AppShell>
    );
  }

  const latestPred = customer.latest_prediction;
  const churnProb = latestPred ? latestPred.churn_probability : 0.0;
  const riskLevel = latestPred ? latestPred.risk_level : "LOW";
  const predictionLabel = latestPred ? latestPred.prediction_label : "Retain";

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
            className="flex h-12 w-12 items-center justify-center rounded-md font-bold text-lg text-white font-mono"
            style={{ backgroundColor: "var(--brand)" }}
          >
            {customer.customer_id.slice(0, 2)}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight font-mono" style={{ color: "var(--foreground)" }}>
                {customer.customer_id}
              </h1>
              <RiskBadge risk={riskLevel} />
            </div>
            <div className="flex items-center gap-3 text-xs mt-1" style={{ color: "var(--foreground-muted)" }}>
              <span>Tenure: {customer.tenure} months</span>
              <span>•</span>
              <span>Updated: {new Date(customer.updated_at).toLocaleString()}</span>
            </div>
          </div>
        </div>

        <Link
          href="/predict"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md font-semibold text-xs text-white transition-opacity self-start md:self-auto cursor-pointer hover:opacity-90 shadow-xs"
          style={{ backgroundColor: "var(--brand)" }}
        >
          <Sparkles size={14} />
          <span>Run New Prediction</span>
        </Link>
      </div>

      {/* Grid: Risk Score Card & Account Attributes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* Risk & Probability Assessment (5 cols) */}
        <div
          className="lg:col-span-5 card-surface subtle-shadow p-6 flex flex-col justify-between"
          style={{ backgroundColor: "var(--surface)" }}
        >
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
              <div>
                <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                  Churn Probability Assessment
                </h2>
                <p className="text-xs mt-0.5" style={{ color: "var(--foreground-muted)" }}>
                  XGBoost Machine Learning Pipeline v1.0.0
                </p>
              </div>
              <span className="text-xs font-mono font-bold" style={{ color: "var(--brand)" }}>
                {(churnProb * 100).toFixed(1)}%
              </span>
            </div>

            <div className="py-2">
              <ProbabilityMeter probability={churnProb} riskLevel={riskLevel} />
            </div>

            <div className="mt-4 p-3 rounded-md border text-xs" style={{ backgroundColor: "var(--surface-secondary)", borderColor: "var(--border)" }}>
              <div className="flex justify-between mb-1.5">
                <span style={{ color: "var(--foreground-muted)" }}>Model Classification:</span>
                <span className="font-bold" style={{ color: predictionLabel === "Churn" ? "var(--coral)" : "var(--teal)" }}>
                  {predictionLabel} (Threshold 0.35)
                </span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--foreground-muted)" }}>Operational Risk Tier:</span>
                <span className="font-bold" style={{ color: "var(--foreground)" }}>{riskLevel}</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t mt-4 flex items-center justify-between text-[11px]" style={{ borderColor: "var(--border)", color: "var(--foreground-muted)" }}>
            <span>Evaluated In PostgreSQL</span>
            <span>Append-only historical audit trail</span>
          </div>
        </div>

        {/* Account Details & Plan Attributes (7 cols) */}
        <div
          className="lg:col-span-7 card-surface subtle-shadow p-6"
          style={{ backgroundColor: "var(--surface)" }}
        >
          <div className="flex items-center justify-between pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
            <div>
              <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                Customer Profile & Services
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--foreground-muted)" }}>
                19 Features mapped to predictive churn schema
              </p>
            </div>
            <span className="text-xs font-mono font-semibold" style={{ color: "var(--teal)" }}>
              Active Account
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Demographics */}
            <div className="p-3 rounded-md border" style={{ backgroundColor: "var(--surface-secondary)", borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2 font-bold mb-2" style={{ color: "var(--foreground)" }}>
                <User size={14} style={{ color: "var(--brand)" }} />
                <span>Demographics</span>
              </div>
              <div className="space-y-1" style={{ color: "var(--foreground-muted)" }}>
                <div className="flex justify-between"><span>Gender:</span> <span className="font-medium text-foreground">{customer.gender}</span></div>
                <div className="flex justify-between"><span>Senior Citizen:</span> <span className="font-medium text-foreground">{customer.SeniorCitizen === 1 ? "Yes" : "No"}</span></div>
                <div className="flex justify-between"><span>Partner:</span> <span className="font-medium text-foreground">{customer.Partner}</span></div>
                <div className="flex justify-between"><span>Dependents:</span> <span className="font-medium text-foreground">{customer.Dependents}</span></div>
              </div>
            </div>

            {/* Billing */}
            <div className="p-3 rounded-md border" style={{ backgroundColor: "var(--surface-secondary)", borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2 font-bold mb-2" style={{ color: "var(--foreground)" }}>
                <CreditCard size={14} style={{ color: "var(--brand)" }} />
                <span>Billing & Charges</span>
              </div>
              <div className="space-y-1" style={{ color: "var(--foreground-muted)" }}>
                <div className="flex justify-between"><span>Contract:</span> <span className="font-medium text-foreground">{customer.Contract}</span></div>
                <div className="flex justify-between"><span>Paperless:</span> <span className="font-medium text-foreground">{customer.PaperlessBilling}</span></div>
                <div className="flex justify-between"><span>Payment Method:</span> <span className="font-medium text-foreground">{customer.PaymentMethod}</span></div>
                <div className="flex justify-between"><span>Monthly Charges:</span> <span className="font-mono font-bold text-foreground">${customer.MonthlyCharges.toFixed(2)}</span></div>
                <div className="flex justify-between"><span>Total Charges:</span> <span className="font-mono font-bold text-foreground">${customer.TotalCharges.toFixed(2)}</span></div>
              </div>
            </div>

            {/* Connectivity */}
            <div className="p-3 rounded-md border" style={{ backgroundColor: "var(--surface-secondary)", borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2 font-bold mb-2" style={{ color: "var(--foreground)" }}>
                <Wifi size={14} style={{ color: "var(--brand)" }} />
                <span>Connectivity Services</span>
              </div>
              <div className="space-y-1" style={{ color: "var(--foreground-muted)" }}>
                <div className="flex justify-between"><span>Phone Service:</span> <span className="font-medium text-foreground">{customer.PhoneService}</span></div>
                <div className="flex justify-between"><span>Multiple Lines:</span> <span className="font-medium text-foreground">{customer.MultipleLines}</span></div>
                <div className="flex justify-between"><span>Internet Service:</span> <span className="font-medium text-foreground">{customer.InternetService}</span></div>
              </div>
            </div>

            {/* Add-ons */}
            <div className="p-3 rounded-md border" style={{ backgroundColor: "var(--surface-secondary)", borderColor: "var(--border)" }}>
              <div className="flex items-center gap-2 font-bold mb-2" style={{ color: "var(--foreground)" }}>
                <Layers size={14} style={{ color: "var(--brand)" }} />
                <span>Service Add-ons</span>
              </div>
              <div className="space-y-1" style={{ color: "var(--foreground-muted)" }}>
                <div className="flex justify-between"><span>Online Security:</span> <span className="font-medium text-foreground">{customer.OnlineSecurity}</span></div>
                <div className="flex justify-between"><span>Online Backup:</span> <span className="font-medium text-foreground">{customer.OnlineBackup}</span></div>
                <div className="flex justify-between"><span>Device Protection:</span> <span className="font-medium text-foreground">{customer.DeviceProtection}</span></div>
                <div className="flex justify-between"><span>Tech Support:</span> <span className="font-medium text-foreground">{customer.TechSupport}</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Prediction History Table */}
      <div
        className="card-surface subtle-shadow p-6 mb-6"
        style={{ backgroundColor: "var(--surface)" }}
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-2">
            <Clock size={16} style={{ color: "var(--brand)" }} />
            <div>
              <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
                Historical Inference Logs
              </h2>
              <p className="text-xs" style={{ color: "var(--foreground-muted)" }}>
                Audit trail of all predictions run for {customer.customer_id}
              </p>
            </div>
          </div>
          <span className="text-xs font-mono" style={{ color: "var(--foreground-muted)" }}>
            {predictions.length} assessments
          </span>
        </div>

        {predictions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: "var(--border)", color: "var(--foreground-muted)" }}>
                  <th className="pb-2.5 font-semibold">Assessment ID</th>
                  <th className="pb-2.5 font-semibold">Timestamp</th>
                  <th className="pb-2.5 font-semibold">Churn Probability</th>
                  <th className="pb-2.5 font-semibold">Classification</th>
                  <th className="pb-2.5 font-semibold">Risk Tier</th>
                  <th className="pb-2.5 font-semibold">Model Version</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                {predictions.map((p) => (
                  <tr key={p.id} className="hover:bg-black/2 dark:hover:bg-white/2 transition-colors">
                    <td className="py-2.5 font-mono">#{p.id}</td>
                    <td className="py-2.5 text-foreground-muted">{new Date(p.created_at).toLocaleString()}</td>
                    <td className="py-2.5 font-mono font-bold">{(p.churn_probability * 100).toFixed(1)}%</td>
                    <td className="py-2.5">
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
                    <td className="py-2.5">
                      <RiskBadge risk={p.risk_level} />
                    </td>
                    <td className="py-2.5 font-mono text-[11px]">{p.model_version}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-xs" style={{ color: "var(--foreground-muted)" }}>
            No past predictions recorded for this customer account.
          </div>
        )}
      </div>
    </AppShell>
  );
}
