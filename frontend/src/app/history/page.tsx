"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import RiskBadge from "@/components/ui/RiskBadge";
import {
  History,
  Search,
  Filter,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Database,
  RefreshCw,
} from "lucide-react";
import { apiService } from "@/services/api";
import type { PredictionRecordResponse, RiskLevel } from "@/types";

export default function HistoryPage() {
  const [predictions, setPredictions] = useState<PredictionRecordResponse[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerInput, setCustomerInput] = useState("");
  const [selectedRisk, setSelectedRisk] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async (currentPage = 1, currentSearch = "", currentRisk = "ALL") => {
    try {
      const riskParam = currentRisk !== "ALL" ? currentRisk : undefined;
      const searchParam = currentSearch.trim() || undefined;
      const data = await apiService.getPredictionHistory(currentPage, pageSize, searchParam, riskParam);
      setPredictions(data.items);
      setTotalPages(data.pages);
      setTotalCount(data.total);
      setPage(data.page);
      setError(null);
    } catch {
      setError("Unable to load prediction audit history from PostgreSQL.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchHistory = (currentPage = 1, currentSearch = "", currentRisk = "ALL") => {
    setLoading(true);
    setError(null);
    void loadHistory(currentPage, currentSearch, currentRisk);
  };

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const riskParam = selectedRisk !== "ALL" ? selectedRisk : undefined;
        const searchParam = customerSearch.trim() || undefined;
        const data = await apiService.getPredictionHistory(page, pageSize, searchParam, riskParam);
        if (!cancelled) {
          setPredictions(data.items);
          setTotalPages(data.pages);
          setTotalCount(data.total);
          setPage(data.page);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load prediction audit history from PostgreSQL.");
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
  }, [page, customerSearch, selectedRisk]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextSearch = customerInput.trim();
    if (nextSearch !== customerSearch || page !== 1) {
      setLoading(true);
      setError(null);
      setPage(1);
      setCustomerSearch(nextSearch);
    }
  };

  const handleRiskChange = (risk: string) => {
    if (risk !== selectedRisk || page !== 1) {
      setLoading(true);
      setError(null);
      setSelectedRisk(risk);
      setPage(1);
    }
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage !== page) {
      setLoading(true);
      setError(null);
      setPage(nextPage);
    }
  };

  return (
    <AppShell>
      {/* Top Banner Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
              Prediction Audit History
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
              PostgreSQL Audit Log
            </span>
          </div>
          <p className="text-sm" style={{ color: "var(--foreground-muted)" }}>
            Append-only historical audit trail of machine learning churn inferences stored in PostgreSQL.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <button
            onClick={() => fetchHistory(page, customerSearch, selectedRisk)}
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
            <History size={14} />
            <span>Execute Assessment</span>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="card-surface subtle-shadow p-4 mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ backgroundColor: "var(--surface)" }}
      >
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--foreground-muted)" }} />
          <input
            type="text"
            value={customerInput}
            onChange={(e) => setCustomerInput(e.target.value)}
            placeholder="Search by customer ID (e.g. 7590-VHVEG)..."
            className="w-full pl-9 pr-3 py-2 rounded-md border text-xs focus:outline-none"
            style={{
              backgroundColor: "var(--input-background)",
              borderColor: "var(--input-border)",
              color: "var(--foreground)",
            }}
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 mr-2 text-xs font-semibold" style={{ color: "var(--foreground-muted)" }}>
            <Filter size={13} />
            <span>Risk Tier:</span>
          </div>

          {(["ALL", "HIGH", "MEDIUM", "LOW"] as const).map((risk) => {
            const isSelected = selectedRisk === risk;
            return (
              <button
                key={risk}
                onClick={() => handleRiskChange(risk)}
                className="px-2.5 py-1 rounded text-xs font-semibold border transition-all cursor-pointer"
                style={{
                  backgroundColor: isSelected ? "var(--brand)" : "var(--surface-secondary)",
                  borderColor: isSelected ? "var(--brand)" : "var(--border)",
                  color: isSelected ? "#ffffff" : "var(--foreground)",
                }}
              >
                {risk}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Table */}
      <div
        className="card-surface subtle-shadow overflow-hidden mb-6"
        style={{ backgroundColor: "var(--surface)" }}
      >
        {loading ? (
          <div className="py-16 text-center text-xs" style={{ color: "var(--foreground-muted)" }}>
            <RefreshCw size={24} className="animate-spin mx-auto mb-2 opacity-50" />
            Querying prediction records from PostgreSQL...
          </div>
        ) : error ? (
          <div className="py-12 text-center text-xs text-red-500 font-medium">
            {error}
          </div>
        ) : predictions.length === 0 ? (
          <div className="py-16 text-center text-xs" style={{ color: "var(--foreground-muted)" }}>
            <Database size={28} className="mx-auto mb-2 opacity-40" />
            <p className="font-semibold text-sm mb-1" style={{ color: "var(--foreground)" }}>No Audit Records Found</p>
            <p>No historical predictions match your filter criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: "var(--border)", color: "var(--foreground-muted)" }}>
                  <th className="py-3 px-4 font-semibold">Log ID</th>
                  <th className="py-3 px-4 font-semibold">Customer ID</th>
                  <th className="py-3 px-4 font-semibold">Inference Timestamp</th>
                  <th className="py-3 px-4 font-semibold">Churn Probability</th>
                  <th className="py-3 px-4 font-semibold">Prediction</th>
                  <th className="py-3 px-4 font-semibold">Risk Tier</th>
                  <th className="py-3 px-4 font-semibold">Threshold</th>
                  <th className="py-3 px-4 font-semibold">Model Version</th>
                  <th className="py-3 px-4 font-semibold text-right">Customer</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                {predictions.map((p) => {
                  const probPct = (p.churn_probability * 100).toFixed(1);
                  return (
                    <tr key={p.id} className="hover:bg-black/2 dark:hover:bg-white/2 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-semibold" style={{ color: "var(--foreground-muted)" }}>
                        #{p.id}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold" style={{ color: "var(--foreground)" }}>
                        <Link href={`/customers/${p.customer_id}`} className="hover:underline">
                          {p.customer_id}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4" style={{ color: "var(--foreground-muted)" }}>
                        {new Date(p.created_at).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold" style={{ color: "var(--foreground)" }}>
                        {probPct}%
                      </td>
                      <td className="py-3.5 px-4">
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
                      <td className="py-3.5 px-4">
                        <RiskBadge risk={p.risk_level as RiskLevel} />
                      </td>
                      <td className="py-3.5 px-4 font-mono" style={{ color: "var(--foreground-muted)" }}>
                        {p.threshold}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px]" style={{ color: "var(--foreground-muted)" }}>
                        {p.model_version}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/customers/${p.customer_id}`}
                          className="inline-flex items-center gap-1 font-semibold transition-colors hover:underline"
                          style={{ color: "var(--brand)" }}
                        >
                          <span>Profile</span>
                          <ExternalLink size={12} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div
            className="flex items-center justify-between p-4 border-t text-xs"
            style={{ borderColor: "var(--border)" }}
          >
            <span style={{ color: "var(--foreground-muted)" }}>
              Page <span className="font-bold font-mono" style={{ color: "var(--foreground)" }}>{page}</span> of{" "}
              <span className="font-bold font-mono" style={{ color: "var(--foreground)" }}>{totalPages}</span> ({totalCount} total assessments)
            </span>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handlePageChange(Math.max(page - 1, 1))}
                disabled={page <= 1}
                className="p-1.5 rounded border transition-colors cursor-pointer disabled:opacity-30"
                style={{ borderColor: "var(--border)", color: "var(--foreground)" }}
                aria-label="Previous Page"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => handlePageChange(Math.min(page + 1, totalPages))}
                disabled={page >= totalPages}
                className="p-1.5 rounded border transition-colors cursor-pointer disabled:opacity-30"
                style={{ borderColor: "var(--border)", color: "var(--foreground)" }}
                aria-label="Next Page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
