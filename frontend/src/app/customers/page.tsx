"use client";

import React, { useState } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import RiskBadge from "@/components/ui/RiskBadge";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Database,
} from "lucide-react";
import { CustomerRecord } from "@/types";

// Cohort sample customers for presentation and demonstration
const SAMPLE_CUSTOMERS: CustomerRecord[] = [
  {
    id: "7590-VHVEG",
    name: "Eleanor Vance",
    email: "eleanor.v@example.com",
    tenure: 2,
    contract: "Month-to-month",
    internetService: "Fiber optic",
    monthlyCharges: 79.85,
    totalCharges: 159.70,
    churnProbability: 0.73,
    riskLevel: "HIGH",
    predictionDate: "2026-10-07",
  },
  {
    id: "5575-GNVDE",
    name: "Arthur Pendelton",
    email: "arthur.p@example.com",
    tenure: 34,
    contract: "One year",
    internetService: "DSL",
    monthlyCharges: 56.95,
    totalCharges: 1889.50,
    churnProbability: 0.14,
    riskLevel: "LOW",
    predictionDate: "2026-10-06",
  },
  {
    id: "3668-QPYBK",
    name: "Siddharth Rao",
    email: "siddharth.r@example.com",
    tenure: 3,
    contract: "Month-to-month",
    internetService: "Fiber optic",
    monthlyCharges: 53.85,
    totalCharges: 108.15,
    churnProbability: 0.70,
    riskLevel: "HIGH",
    predictionDate: "2026-10-06",
  },
  {
    id: "7795-CFOCW",
    name: "Camila Santos",
    email: "camila.s@example.com",
    tenure: 45,
    contract: "One year",
    internetService: "DSL",
    monthlyCharges: 42.30,
    totalCharges: 1840.75,
    churnProbability: 0.22,
    riskLevel: "LOW",
    predictionDate: "2026-10-05",
  },
  {
    id: "9237-HQITU",
    name: "Marcus Sterling",
    email: "marcus.s@example.com",
    tenure: 2,
    contract: "Month-to-month",
    internetService: "Fiber optic",
    monthlyCharges: 70.70,
    totalCharges: 151.65,
    churnProbability: 0.81,
    riskLevel: "HIGH",
    predictionDate: "2026-10-05",
  },
  {
    id: "9305-CDSKC",
    name: "Sophia Zhang",
    email: "sophia.z@example.com",
    tenure: 8,
    contract: "Month-to-month",
    internetService: "Fiber optic",
    monthlyCharges: 99.65,
    totalCharges: 820.50,
    churnProbability: 0.54,
    riskLevel: "MEDIUM",
    predictionDate: "2026-10-04",
  },
  {
    id: "1452-KIOVK",
    name: "Liam Johnson",
    email: "liam.j@example.com",
    tenure: 22,
    contract: "Month-to-month",
    internetService: "Fiber optic",
    monthlyCharges: 89.10,
    totalCharges: 1949.40,
    churnProbability: 0.39,
    riskLevel: "MEDIUM",
    predictionDate: "2026-10-03",
  },
  {
    id: "6713-OKOMC",
    name: "Maya Patel",
    email: "maya.p@example.com",
    tenure: 58,
    contract: "Two year",
    internetService: "DSL",
    monthlyCharges: 29.75,
    totalCharges: 1725.50,
    churnProbability: 0.09,
    riskLevel: "LOW",
    predictionDate: "2026-10-02",
  },
];

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [contractFilter, setContractFilter] = useState("ALL");
  const [riskFilter, setRiskFilter] = useState("ALL");

  const filtered = SAMPLE_CUSTOMERS.filter((c) => {
    const matchesSearch =
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase());

    const matchesContract =
      contractFilter === "ALL" || c.contract === contractFilter;

    const matchesRisk =
      riskFilter === "ALL" || c.riskLevel === riskFilter;

    return matchesSearch && matchesContract && matchesRisk;
  });

  return (
    <AppShell>
      {/* Page Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
            Customers Directory
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--foreground-muted)" }}>
            Monitor accounts, service enrollments, and individual churn risk metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Persistence boundary note */}
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold self-start"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--foreground-muted)",
            }}
          >
            <Database size={13} style={{ color: "var(--brand)" }} />
            <span>Database Persistence: Planned for Phase 5</span>
          </div>

          <Link
            href="/predict"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md font-semibold text-xs text-white transition-opacity duration-150 self-start cursor-pointer hover:opacity-90 shadow-xs"
            style={{ backgroundColor: "var(--brand)" }}
          >
            <span>Evaluate Customer</span>
          </Link>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div
        className="card-surface subtle-shadow p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{ backgroundColor: "var(--surface)" }}
      >
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div
            className="relative flex items-center rounded-md border text-xs flex-1 min-w-[220px]"
            style={{
              backgroundColor: "var(--input-background)",
              borderColor: "var(--input-border)",
            }}
          >
            <Search size={14} className="ml-3 shrink-0" style={{ color: "var(--foreground-muted)" }} />
            <input
              type="text"
              placeholder="Search customer ID, name, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent px-2.5 py-1.5 text-xs focus:outline-none"
              style={{ color: "var(--foreground)" }}
            />
          </div>

          <select
            value={contractFilter}
            onChange={(e) => setContractFilter(e.target.value)}
            className="px-3 py-1.5 rounded-md border text-xs focus:outline-none cursor-pointer"
            style={{
              backgroundColor: "var(--surface-secondary)",
              borderColor: "var(--border)",
              color: "var(--foreground)",
            }}
          >
            <option value="ALL">All Contracts</option>
            <option value="Month-to-month">Month-to-month</option>
            <option value="One year">One year</option>
            <option value="Two year">Two year</option>
          </select>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="px-3 py-1.5 rounded-md border text-xs focus:outline-none cursor-pointer"
            style={{
              backgroundColor: "var(--surface-secondary)",
              borderColor: "var(--border)",
              color: "var(--foreground)",
            }}
          >
            <option value="ALL">All Risk Tiers</option>
            <option value="HIGH">High Risk</option>
            <option value="MEDIUM">Medium Risk</option>
            <option value="LOW">Low Risk</option>
          </select>
        </div>
      </div>

      {/* Customer Directory Table */}
      <div
        className="card-surface subtle-shadow overflow-hidden"
        style={{ backgroundColor: "var(--surface)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b" style={{ borderColor: "var(--border)", color: "var(--foreground-muted)" }}>
                <th className="py-3 px-4 font-semibold">Customer ID</th>
                <th className="py-3 px-4 font-semibold">Name</th>
                <th className="py-3 px-4 font-semibold">Tenure</th>
                <th className="py-3 px-4 font-semibold">Contract</th>
                <th className="py-3 px-4 font-semibold">Internet Service</th>
                <th className="py-3 px-4 font-semibold">Monthly Bill</th>
                <th className="py-3 px-4 font-semibold">Churn Risk</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-surface-secondary transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold" style={{ color: "var(--brand)" }}>
                    <Link href={`/customers/${c.id}`} className="hover:underline">
                      {c.id}
                    </Link>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold block" style={{ color: "var(--foreground)" }}>
                      {c.name}
                    </span>
                    <span className="text-[10px]" style={{ color: "var(--foreground-muted)" }}>
                      {c.email}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono" style={{ color: "var(--foreground)" }}>
                    {c.tenure} mo
                  </td>
                  <td className="py-3.5 px-4" style={{ color: "var(--foreground-muted)" }}>
                    {c.contract}
                  </td>
                  <td className="py-3.5 px-4" style={{ color: "var(--foreground-muted)" }}>
                    {c.internetService}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold" style={{ color: "var(--foreground)" }}>
                    ${c.monthlyCharges.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold" style={{ color: "var(--foreground)" }}>
                        {(c.churnProbability * 100).toFixed(0)}%
                      </span>
                      <RiskBadge level={c.riskLevel} size="sm" />
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Link
                      href={`/customers/${c.id}`}
                      className="inline-flex items-center gap-1 font-semibold hover:underline"
                      style={{ color: "var(--brand)" }}
                    >
                      Detail <ExternalLink size={12} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div
          className="p-3 border-t flex items-center justify-between text-xs"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "var(--surface-secondary)",
            color: "var(--foreground-muted)",
          }}
        >
          <span>Showing {filtered.length} customers (sample presentation cohort)</span>
          <div className="flex items-center gap-2">
            <button disabled className="p-1 rounded-sm border opacity-50 cursor-not-allowed">
              <ChevronLeft size={14} />
            </button>
            <span className="font-mono font-semibold">Page 1 of 1</span>
            <button disabled className="p-1 rounded-sm border opacity-50 cursor-not-allowed">
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
