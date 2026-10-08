"use client";

import React, { useState } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import RiskBadge from "@/components/ui/RiskBadge";
import {
  History,
  Search,
  Filter,
  Download,
  RotateCcw,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Database,
} from "lucide-react";
import { PredictionHistoryItem, RiskLevel } from "@/types";

// Seed cohort from actual Telco evaluations for demonstration
const SAMPLE_HISTORY: PredictionHistoryItem[] = [
  {
    id: "PRED-8942",
    customerId: "7590-VHVEG",
    customerName: "Eleanor Vance",
    timestamp: "2026-10-07 16:45:12",
    churnProbability: 0.732,
    prediction: 1,
    predictionLabel: "Churn",
    riskLevel: "HIGH",
    contract: "Month-to-month",
    monthlyCharges: 79.85,
    tenure: 2,
  },
  {
    id: "PRED-8941",
    customerId: "5575-GNVDE",
    customerName: "Arthur Pendelton",
    timestamp: "2026-10-07 16:30:05",
    churnProbability: 0.142,
    prediction: 0,
    predictionLabel: "Retain",
    riskLevel: "LOW",
    contract: "One year",
    monthlyCharges: 56.95,
    tenure: 34,
  },
  {
    id: "PRED-8940",
    customerId: "3668-QPYBK",
    customerName: "Siddharth Rao",
    timestamp: "2026-10-07 15:52:19",
    churnProbability: 0.698,
    prediction: 1,
    predictionLabel: "Churn",
    riskLevel: "HIGH",
    contract: "Month-to-month",
    monthlyCharges: 53.85,
    tenure: 3,
  },
  {
    id: "PRED-8939",
    customerId: "7795-CFOCW",
    customerName: "Camila Santos",
    timestamp: "2026-10-07 15:10:44",
    churnProbability: 0.218,
    prediction: 0,
    predictionLabel: "Retain",
    riskLevel: "LOW",
    contract: "One year",
    monthlyCharges: 42.30,
    tenure: 45,
  },
  {
    id: "PRED-8938",
    customerId: "9237-HQITU",
    customerName: "Marcus Sterling",
    timestamp: "2026-10-07 14:48:32",
    churnProbability: 0.824,
    prediction: 1,
    predictionLabel: "Churn",
    riskLevel: "HIGH",
    contract: "Month-to-month",
    monthlyCharges: 70.70,
    tenure: 2,
  },
  {
    id: "PRED-8937",
    customerId: "9305-CDSKC",
    customerName: "Sophia Zhang",
    timestamp: "2026-10-07 14:15:02",
    churnProbability: 0.542,
    prediction: 1,
    predictionLabel: "Churn",
    riskLevel: "MEDIUM",
    contract: "Month-to-month",
    monthlyCharges: 99.65,
    tenure: 8,
  },
  {
    id: "PRED-8936",
    customerId: "1452-KIOVK",
    customerName: "Liam Johnson",
    timestamp: "2026-10-07 13:50:20",
    churnProbability: 0.385,
    prediction: 1,
    predictionLabel: "Churn",
    riskLevel: "MEDIUM",
    contract: "Month-to-month",
    monthlyCharges: 89.10,
    tenure: 22,
  },
  {
    id: "PRED-8935",
    customerId: "6713-OKOMC",
    customerName: "Maya Patel",
    timestamp: "2026-10-07 13:22:11",
    churnProbability: 0.085,
    prediction: 0,
    predictionLabel: "Retain",
    riskLevel: "LOW",
    contract: "Two year",
    monthlyCharges: 29.75,
    tenure: 58,
  },
];

export default function PredictionHistoryPage() {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState<string>("ALL");
  const [contractFilter, setContractFilter] = useState<string>("ALL");

  const filtered = SAMPLE_HISTORY.filter((item) => {
    const matchesSearch =
      item.customerId.toLowerCase().includes(search.toLowerCase()) ||
      item.customerName.toLowerCase().includes(search.toLowerCase()) ||
      item.id.toLowerCase().includes(search.toLowerCase());

    const matchesRisk =
      riskFilter === "ALL" || item.riskLevel === riskFilter;

    const matchesContract =
      contractFilter === "ALL" || item.contract === contractFilter;

    return matchesSearch && matchesRisk && matchesContract;
  });

  const handleResetFilters = () => {
    setSearch("");
    setRiskFilter("ALL");
    setContractFilter("ALL");
  };

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
            Prediction History
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            Audit log of scored customers, inference timestamps, and risk classifications.
          </p>
        </div>

        {/* Persistence Notice */}
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold self-start"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            color: "var(--text-secondary)",
          }}
        >
          <Database size={13} style={{ color: "var(--brand-primary)" }} />
          <span>Database Persistence: Planned for Phase 5</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="card-surface subtle-shadow p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{ backgroundColor: "var(--bg-surface)" }}
      >
        <div className="flex flex-1 flex-wrap items-center gap-3">
          {/* Search Field */}
          <div
            className="relative flex items-center rounded-md border text-xs flex-1 min-w-[200px]"
            style={{
              backgroundColor: "var(--bg-surface-secondary)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <Search size={14} className="ml-3 shrink-0" style={{ color: "var(--text-secondary)" }} />
            <input
              type="text"
              placeholder="Filter by ID, Customer Name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent px-2.5 py-1.5 text-xs focus:outline-none"
              style={{ color: "var(--text-primary)" }}
            />
          </div>

          {/* Risk Filter */}
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="px-3 py-1.5 rounded-md border text-xs focus:outline-none cursor-pointer"
            style={{
              backgroundColor: "var(--bg-surface-secondary)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            <option value="ALL">All Risk Levels</option>
            <option value="HIGH">High Risk</option>
            <option value="MEDIUM">Medium Risk</option>
            <option value="LOW">Low Risk</option>
          </select>

          {/* Contract Filter */}
          <select
            value={contractFilter}
            onChange={(e) => setContractFilter(e.target.value)}
            className="px-3 py-1.5 rounded-md border text-xs focus:outline-none cursor-pointer"
            style={{
              backgroundColor: "var(--bg-surface-secondary)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            <option value="ALL">All Contracts</option>
            <option value="Month-to-month">Month-to-month</option>
            <option value="One year">One year</option>
            <option value="Two year">Two year</option>
          </select>
        </div>

        {/* Reset Action */}
        {(search || riskFilter !== "ALL" || contractFilter !== "ALL") && (
          <button
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold hover:underline cursor-pointer"
            style={{ color: "var(--brand-primary)" }}
          >
            <RotateCcw size={12} />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* History Table */}
      <div
        className="card-surface subtle-shadow overflow-hidden"
        style={{ backgroundColor: "var(--bg-surface)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b" style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}>
                <th className="py-3 px-4 font-semibold">Prediction ID</th>
                <th className="py-3 px-4 font-semibold">Timestamp</th>
                <th className="py-3 px-4 font-semibold">Customer</th>
                <th className="py-3 px-4 font-semibold">Contract</th>
                <th className="py-3 px-4 font-semibold">Probability</th>
                <th className="py-3 px-4 font-semibold">Decision</th>
                <th className="py-3 px-4 font-semibold">Risk Level</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
              {filtered.length > 0 ? (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold" style={{ color: "var(--brand-primary)" }}>
                      {item.id}
                    </td>
                    <td className="py-3.5 px-4" style={{ color: "var(--text-secondary)" }}>
                      {item.timestamp}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold block" style={{ color: "var(--text-primary)" }}>
                        {item.customerName}
                      </span>
                      <span className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
                        {item.customerId}
                      </span>
                    </td>
                    <td className="py-3.5 px-4" style={{ color: "var(--text-secondary)" }}>
                      {item.contract} ({item.tenure} mo)
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${item.churnProbability * 100}%`,
                              backgroundColor:
                                item.churnProbability >= 0.65
                                  ? "var(--risk-high)"
                                  : item.churnProbability >= 0.35
                                  ? "var(--risk-medium)"
                                  : "var(--risk-low)",
                            }}
                          />
                        </div>
                        <span className="font-bold" style={{ color: "var(--text-primary)" }}>
                          {(item.churnProbability * 100).toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold">
                      <span
                        style={{
                          color: item.prediction === 1 ? "var(--risk-high)" : "var(--risk-low)",
                        }}
                      >
                        {item.predictionLabel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <RiskBadge level={item.riskLevel} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/customers/${item.customerId}`}
                        className="inline-flex items-center gap-1 font-semibold hover:underline"
                        style={{ color: "var(--brand-primary)" }}
                      >
                        Profile <ExternalLink size={12} />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center" style={{ color: "var(--text-secondary)" }}>
                    No predictions match the active filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer with Pagination Placeholder */}
        <div
          className="p-3 border-t flex items-center justify-between text-xs"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-surface-secondary)",
            color: "var(--text-secondary)",
          }}
        >
          <span>Showing {filtered.length} of {SAMPLE_HISTORY.length} recorded assessments</span>
          <div className="flex items-center gap-2">
            <button
              disabled
              className="p-1 rounded-sm border opacity-50 cursor-not-allowed"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <ChevronLeft size={14} />
            </button>
            <span className="font-mono font-semibold">Page 1 of 1</span>
            <button
              disabled
              className="p-1 rounded-sm border opacity-50 cursor-not-allowed"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
