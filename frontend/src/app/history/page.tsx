"use client";

import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";

interface Customer {
  id: string;
  name: string;
  probability: number;
  contract: "Month-to-month" | "One year" | "Two year";
  tenure: number;
  monthly: number;
  risk: "High" | "Medium" | "Low";
  date: string;
}

export default function PredictionHistory() {
  const [search, setSearch] = useState("");
  const [filterRisk, setFilterRisk] = useState<string>("All");
  const [filterContract, setFilterContract] = useState<string>("All");
  const [page, setPage] = useState(1);
  const itemsPerPage = 8;

  const mockCustomers: Customer[] = [
    { id: "CUST-3920", name: "Albert Flores", probability: 89, contract: "Month-to-month", tenure: 4, monthly: 89.50, risk: "High", date: "2026-07-02" },
    { id: "CUST-1049", name: "Darlene Robertson", probability: 74, contract: "Month-to-month", tenure: 12, monthly: 64.20, risk: "High", date: "2026-07-02" },
    { id: "CUST-4930", name: "Kathryn Murphy", probability: 81, contract: "Month-to-month", tenure: 8, monthly: 102.30, risk: "High", date: "2026-07-01" },
    { id: "CUST-0382", name: "Cody Fisher", probability: 62, contract: "Month-to-month", tenure: 3, monthly: 20.15, risk: "Medium", date: "2026-07-01" },
    { id: "CUST-8392", name: "Jane Cooper", probability: 12, contract: "Two year", tenure: 52, monthly: 45.00, risk: "Low", date: "2026-06-30" },
    { id: "CUST-9281", name: "Wade Warren", probability: 28, contract: "One year", tenure: 24, monthly: 60.10, risk: "Low", date: "2026-06-30" },
    { id: "CUST-4820", name: "Guy Hawkins", probability: 54, contract: "Month-to-month", tenure: 14, monthly: 78.40, risk: "Medium", date: "2026-06-29" },
    { id: "CUST-7291", name: "Esther Howard", probability: 8, contract: "Two year", tenure: 70, monthly: 24.95, risk: "Low", date: "2026-06-28" },
    { id: "CUST-1920", name: "Robert Fox", probability: 41, contract: "One year", tenure: 19, monthly: 85.30, risk: "Medium", date: "2026-06-28" },
    { id: "CUST-6281", name: "Kristin Watson", probability: 91, contract: "Month-to-month", tenure: 2, monthly: 110.15, risk: "High", date: "2026-06-27" },
    { id: "CUST-5291", name: "Leslie Alexander", probability: 15, contract: "Two year", tenure: 60, monthly: 90.00, risk: "Low", date: "2026-06-27" },
    { id: "CUST-8271", name: "Eleanor Pena", probability: 48, contract: "Month-to-month", tenure: 11, monthly: 69.99, risk: "Medium", date: "2026-06-26" },
  ];

  // Filtering
  const filtered = mockCustomers.filter((cust) => {
    const matchesSearch =
      cust.name.toLowerCase().includes(search.toLowerCase()) ||
      cust.id.toLowerCase().includes(search.toLowerCase());
    const matchesRisk = filterRisk === "All" || cust.risk === filterRisk;
    const matchesContract = filterContract === "All" || cust.contract === filterContract;
    return matchesSearch && matchesRisk && matchesContract;
  });

  // Pagination
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const displayedCustomers = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const handleExportCSV = () => {
    // Simulated CSV download trigger
    const headers = "ID,Name,Churn Probability,Contract,Tenure,Monthly Charges,Risk Level,Date Predicted\n";
    const rows = filtered
      .map(
        (c) =>
          `"${c.id}","${c.name}",${c.probability},"${c.contract}",${c.tenure},${c.monthly},"${c.risk}","${c.date}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ChurnAI_Prediction_History_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-headline text-2xl md:text-3xl font-bold text-on-surface dark:text-inverse-on-surface">
            Customer Prediction History
          </h2>
          <p className="font-body text-sm text-on-surface-variant mt-1">
            Manage and review historical churn predictions.
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="border border-outline-variant/30 bg-surface-container-lowest text-primary dark:bg-inverse-surface hover:bg-surface-container font-body text-xs font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">download</span>
          Export CSV
        </button>
      </div>

      {/* Main Card Wrapper */}
      <div className="deep-blue-card flex flex-col w-full overflow-hidden p-6">
        {/* Toolbar Controls */}
        <div className="pb-4 border-b border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
          {/* Search bar inside deep card */}
          <div className="relative w-full sm:w-64">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#bec4cf]/70 text-[18px]">
              search
            </span>
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 transition-all font-body text-white placeholder-[#bec4cf]/50 backdrop-blur-md"
              placeholder="Find customer ID or name..."
              type="text"
            />
          </div>

          {/* Dropdown Filters */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div>
              <select
                value={filterRisk}
                onChange={(e) => {
                  setFilterRisk(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-[#bec4cf] focus:outline-none focus:border-indigo-400 font-body backdrop-blur-md cursor-pointer"
              >
                <option value="All" className="bg-[#0b0e17] text-white">All Risk Levels</option>
                <option value="High" className="bg-[#0b0e17] text-white">High Risk</option>
                <option value="Medium" className="bg-[#0b0e17] text-white">Medium Risk</option>
                <option value="Low" className="bg-[#0b0e17] text-white">Low Risk</option>
              </select>
            </div>
            <div>
              <select
                value={filterContract}
                onChange={(e) => {
                  setFilterContract(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-[#bec4cf] focus:outline-none focus:border-indigo-400 font-body backdrop-blur-md cursor-pointer"
              >
                <option value="All" className="bg-[#0b0e17] text-white">All Contracts</option>
                <option value="Month-to-month" className="bg-[#0b0e17] text-white">Month-to-month</option>
                <option value="One year" className="bg-[#0b0e17] text-white">One year</option>
                <option value="Two year" className="bg-[#0b0e17] text-white">Two year</option>
              </select>
            </div>
          </div>
        </div>

        {/* Responsive Table Grid */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs font-body text-[#bec4cf]">
            <thead>
              <tr className="border-b border-white/5 text-[10px] uppercase tracking-wider text-[#bec4cf]/60">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Churn Prob</th>
                <th className="py-3 px-4">Risk Category</th>
                <th className="py-3 px-4">Contract</th>
                <th className="py-3 px-4 text-center">Tenure</th>
                <th className="py-3 px-4 text-right">Monthly</th>
                <th className="py-3 px-4 text-center">Date Logged</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium">
              {displayedCustomers.length > 0 ? (
                displayedCustomers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-white block">{cust.name}</span>
                      <span className="text-[10px] text-[#bec4cf]/50">{cust.id}</span>
                    </td>
                    <td className="py-3.5 px-4 font-headline font-bold text-sm text-white">
                      {cust.probability}%
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        cust.risk === "High"
                          ? "bg-error-container/30 text-error border border-error/20"
                          : cust.risk === "Medium"
                          ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                          : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      }`}>
                        {cust.risk} Risk
                      </span>
                    </td>
                    <td className="py-3.5 px-4">{cust.contract}</td>
                    <td className="py-3.5 px-4 text-center">{cust.tenure} mo</td>
                    <td className="py-3.5 px-4 text-right text-white">${cust.monthly.toFixed(2)}</td>
                    <td className="py-3.5 px-4 text-center text-[#bec4cf]/60">{cust.date}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#bec4cf]/50">
                    <span className="material-symbols-outlined text-4xl block mb-2">inbox</span>
                    No prediction history matches the search filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {totalPages > 1 && (
          <div className="pt-4 border-t border-white/5 flex items-center justify-between mt-4">
            <span className="text-[11px] text-[#bec4cf]/60">
              Showing page {page} of {totalPages} ({filtered.length} total entries)
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 rounded bg-white/5 text-white hover:bg-white/10 transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 rounded bg-white/5 text-white hover:bg-white/10 transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
