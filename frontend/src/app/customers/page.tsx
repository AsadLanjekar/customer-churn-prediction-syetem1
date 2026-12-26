"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import RiskBadge from "@/components/ui/RiskBadge";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Database,
  RefreshCw,
  UserPlus,
} from "lucide-react";
import { apiService } from "@/services/api";
import type { CustomerResponse } from "@/types";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerResponse[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCustomers = useCallback(async (currentPage = 1, currentSearch = "") => {
    try {
      const data = await apiService.getCustomers(currentPage, pageSize, currentSearch || undefined);
      setCustomers(data.items);
      setTotalPages(data.pages);
      setTotalCount(data.total);
      setPage(data.page);
      setError(null);
    } catch {
      setError("Unable to load customers from PostgreSQL persistence layer.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCustomers = (currentPage = 1, currentSearch = "") => {
    setLoading(true);
    setError(null);
    void loadCustomers(currentPage, currentSearch);
  };

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const data = await apiService.getCustomers(page, pageSize, search || undefined);
        if (!cancelled) {
          setCustomers(data.items);
          setTotalPages(data.pages);
          setTotalCount(data.total);
          setPage(data.page);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load customers from PostgreSQL persistence layer.");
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
  }, [page, search]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextSearch = searchInput.trim();
    if (nextSearch !== search || page !== 1) {
      setLoading(true);
      setError(null);
      setPage(1);
      setSearch(nextSearch);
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
      {/* Top Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
              Customer Management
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
              PostgreSQL Table
            </span>
          </div>
          <p className="text-sm" style={{ color: "var(--foreground-muted)" }}>
            Persisted enterprise accounts and their latest retention risk assessments in PostgreSQL.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start">
          <button
            onClick={() => fetchCustomers(page, search)}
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
            <UserPlus size={15} />
            <span>Evaluate New Customer</span>
          </Link>
        </div>
      </div>

      {/* Search Bar & Filters */}
      <div
        className="card-surface subtle-shadow p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{ backgroundColor: "var(--surface)" }}
      >
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--foreground-muted)" }} />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by customer ID (e.g. 7590-VHVEG) or contract..."
            className="w-full pl-9 pr-3 py-2 rounded-md border text-xs focus:outline-none"
            style={{
              backgroundColor: "var(--input-background)",
              borderColor: "var(--input-border)",
              color: "var(--foreground)",
            }}
          />
        </form>

        <div className="text-xs font-medium self-center" style={{ color: "var(--foreground-muted)" }}>
          Showing <span className="font-bold font-mono" style={{ color: "var(--foreground)" }}>{customers.length}</span> of{" "}
          <span className="font-bold font-mono" style={{ color: "var(--foreground)" }}>{totalCount}</span> records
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
            Loading customer accounts from PostgreSQL...
          </div>
        ) : error ? (
          <div className="py-12 text-center text-xs text-red-500 font-medium">
            {error}
          </div>
        ) : customers.length === 0 ? (
          <div className="py-16 text-center text-xs" style={{ color: "var(--foreground-muted)" }}>
            <Database size={28} className="mx-auto mb-2 opacity-40" />
            <p className="font-semibold text-sm mb-1" style={{ color: "var(--foreground)" }}>No Customers Found</p>
            <p>No customer records match your filter criteria in the database.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b text-[11px] uppercase tracking-wider" style={{ borderColor: "var(--border)", color: "var(--foreground-muted)" }}>
                  <th className="py-3 px-4 font-semibold">Customer ID</th>
                  <th className="py-3 px-4 font-semibold">Tenure</th>
                  <th className="py-3 px-4 font-semibold">Contract</th>
                  <th className="py-3 px-4 font-semibold">Internet Service</th>
                  <th className="py-3 px-4 font-semibold">Monthly Charges</th>
                  <th className="py-3 px-4 font-semibold">Latest Risk Score</th>
                  <th className="py-3 px-4 font-semibold">Risk Tier</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                {customers.map((c) => {
                  const latestPred = c.latest_prediction;
                  const probFormatted = latestPred ? `${(latestPred.churn_probability * 100).toFixed(1)}%` : "N/A";
                  const riskLevel = latestPred?.risk_level || "LOW";

                  return (
                    <tr key={c.id} className="hover:bg-black/2 dark:hover:bg-white/2 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold" style={{ color: "var(--foreground)" }}>
                        <Link href={`/customers/${c.customer_id}`} className="hover:underline">
                          {c.customer_id}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4" style={{ color: "var(--foreground)" }}>
                        {c.tenure} mos
                      </td>
                      <td className="py-3.5 px-4" style={{ color: "var(--foreground)" }}>
                        {c.Contract || c.contract}
                      </td>
                      <td className="py-3.5 px-4" style={{ color: "var(--foreground)" }}>
                        {c.InternetService || c.internet_service}
                      </td>
                      <td className="py-3.5 px-4 font-mono" style={{ color: "var(--foreground)" }}>
                        ${(c.MonthlyCharges ?? c.monthly_charges ?? 0).toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold" style={{ color: "var(--foreground)" }}>
                        {probFormatted}
                      </td>
                      <td className="py-3.5 px-4">
                        <RiskBadge risk={riskLevel} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/customers/${c.customer_id}`}
                          className="inline-flex items-center gap-1 font-semibold transition-colors hover:underline"
                          style={{ color: "var(--brand)" }}
                        >
                          <span>Inspect</span>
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

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div
            className="flex items-center justify-between p-4 border-t text-xs"
            style={{ borderColor: "var(--border)" }}
          >
            <span style={{ color: "var(--foreground-muted)" }}>
              Page <span className="font-bold font-mono" style={{ color: "var(--foreground)" }}>{page}</span> of{" "}
              <span className="font-bold font-mono" style={{ color: "var(--foreground)" }}>{totalPages}</span>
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
