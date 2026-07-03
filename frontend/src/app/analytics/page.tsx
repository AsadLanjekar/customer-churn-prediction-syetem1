"use client";

import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";

export default function Analytics() {
  const [activeDriver, setActiveDriver] = useState<number | null>(null);

  // Donut chart segments data
  const segments = [
    { name: "Low Risk", count: "7,108", percentage: 65, color: "#006e4b", textClass: "text-[#006e4b]" },
    { name: "Medium Risk", count: "1,840", percentage: 22, color: "#e07a00", textClass: "text-amber-500" },
    { name: "High Risk", count: "1,102", percentage: 13, color: "#ba1a1a", textClass: "text-[#ba1a1a]" },
  ];

  // Churn drivers data
  const churnDrivers = [
    { factor: "Fiber Optic Service", impact: "+48%", type: "risk", description: "Fiber optic internet plans have the highest attrition rates, often due to price increases.", correlation: 0.48 },
    { factor: "Month-to-Month Contract", impact: "+42%", type: "risk", description: "Customers without long-term commitments churn at 5x the rate of contract holders.", correlation: 0.42 },
    { factor: "No Tech Support Add-on", impact: "+34%", type: "risk", description: "Absence of tech support strongly correlates with churn during setup frustration phases.", correlation: 0.34 },
    { factor: "Paperless Billing", impact: "+19%", type: "risk", description: "Electronic invoice notification correlates with higher cost awareness and friction.", correlation: 0.19 },
    { factor: "Two-Year Contract", impact: "-36%", type: "retention", description: "Long-term agreements guarantee longevity and are the strongest retention lock-in.", correlation: -0.36 },
    { factor: "No Internet Service", impact: "-28%", type: "retention", description: "Phone-only customers have extremely low churn rates and high brand loyalty.", correlation: -0.28 },
  ];

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h2 className="font-headline text-2xl md:text-3xl font-bold text-on-surface dark:text-inverse-on-surface">
            Executive Analytics
          </h2>
          <p className="font-body text-sm text-on-surface-variant mt-1">
            Statistical drivers of customer churn and segment risk breakdowns.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="border border-outline-variant/30 bg-surface-container-lowest text-primary dark:bg-inverse-surface hover:bg-surface-container font-body text-xs font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors shadow-sm cursor-pointer">
            <span className="material-symbols-outlined text-sm">download</span>
            Export PDF Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* Risk Segments Donut Chart */}
        <div className="lg:col-span-4 rounded-xl border border-outline-variant/10 bg-surface-container-lowest/50 p-6 dark:bg-inverse-surface/10 backdrop-blur-md flex flex-col justify-between">
          <div>
            <h3 className="font-headline font-bold text-lg text-on-surface dark:text-inverse-on-surface mb-2">
              Churn Risk Segments
            </h3>
            <p className="font-body text-xs text-on-surface-variant mb-6">
              Total volume breakdown by AI-classified risk categories.
            </p>
          </div>

          <div className="relative flex justify-center items-center my-4 h-48 w-full">
            {/* SVG Donut Chart */}
            <svg viewBox="0 0 200 200" className="w-full h-full transform -rotate-90">
              {/* Circle definitions */}
              {/* Segments: Low Risk (65%) -> start at 0, end at 65. Circumference = 2 * PI * r = 2 * 3.14159 * 60 = 376.99 */}
              {/* Stroke-dasharray: val, remaining */}
              {/* Low Risk: 65% of 376.99 = 245.04 */}
              {/* Medium Risk: 22% of 376.99 = 82.94 */}
              {/* High Risk: 13% of 376.99 = 49.01 */}
              
              {/* Background Circle */}
              <circle cx="100" cy="100" r="60" fill="none" stroke="var(--color-outline-variant)" strokeWidth="20" strokeOpacity="0.1" />

              {/* Low Risk Segment (Green) */}
              <circle
                cx="100"
                cy="100"
                r="60"
                fill="none"
                stroke="#006e4b"
                strokeWidth="22"
                strokeDasharray="245.04 376.99"
                strokeDashoffset="0"
                className="transition-all duration-500"
              />

              {/* Medium Risk Segment (Orange) */}
              <circle
                cx="100"
                cy="100"
                r="60"
                fill="none"
                stroke="#e07a00"
                strokeWidth="22"
                strokeDasharray="82.94 376.99"
                strokeDashoffset="-245.04"
                className="transition-all duration-500"
              />

              {/* High Risk Segment (Red) */}
              <circle
                cx="100"
                cy="100"
                r="60"
                fill="none"
                stroke="#ba1a1a"
                strokeWidth="22"
                strokeDasharray="49.01 376.99"
                strokeDashoffset="-327.98"
                className="transition-all duration-500"
              />
            </svg>

            {/* Centered text overlay */}
            <div className="absolute flex flex-col justify-center items-center text-center">
              <span className="font-headline text-3xl font-bold text-on-surface dark:text-inverse-on-surface">10,050</span>
              <span className="font-body text-[10px] text-on-surface-variant uppercase tracking-wider">Total Evaluated</span>
            </div>
          </div>

          <div className="space-y-2 mt-4">
            {segments.map((seg, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs p-2 rounded-lg bg-surface-container/30 dark:bg-inverse-surface/30">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: seg.color }} />
                  <span className="font-semibold text-on-surface dark:text-inverse-on-surface">{seg.name}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-on-surface dark:text-inverse-on-surface block">{seg.count}</span>
                  <span className={`text-[10px] ${seg.textClass} font-semibold`}>{seg.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Churn Drivers Chart */}
        <div className="lg:col-span-8 rounded-xl border border-outline-variant/10 bg-surface-container-lowest/50 p-6 dark:bg-inverse-surface/10 backdrop-blur-md flex flex-col justify-between">
          <div>
            <h3 className="font-headline font-bold text-lg text-on-surface dark:text-inverse-on-surface mb-2">
              Churn Driver Correlation
            </h3>
            <p className="font-body text-xs text-on-surface-variant mb-6">
              Positive values indicate risk-increasing factors; negative values indicate retention-boosting factors.
            </p>
          </div>

          {/* Horizontal Bar Chart */}
          <div className="space-y-4 my-2 flex-1 flex flex-col justify-center">
            {churnDrivers.map((item, idx) => {
              const absVal = Math.abs(item.correlation) * 100;
              const isRisk = item.type === "risk";
              const isHovered = activeDriver === idx;

              return (
                <div
                  key={idx}
                  className="space-y-1 cursor-pointer"
                  onMouseEnter={() => setActiveDriver(idx)}
                  onMouseLeave={() => setActiveDriver(null)}
                >
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-on-surface dark:text-inverse-on-surface">{item.factor}</span>
                    <span className={isRisk ? "text-[#ba1a1a]" : "text-[#006e4b]"}>{item.impact}</span>
                  </div>
                  {/* Bar Rail */}
                  <div className="h-4 w-full bg-surface-container rounded-full overflow-hidden relative border border-outline-variant/5">
                    {/* Centered Line */}
                    <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-outline-variant/40 z-10" />
                    
                    {/* The Bar */}
                    <div
                      className={`h-full absolute top-0 rounded-full transition-all duration-300 ${
                        isRisk
                          ? "bg-gradient-to-r from-red-500 to-red-600 left-1/2"
                          : "bg-gradient-to-l from-emerald-500 to-emerald-600 right-1/2"
                      }`}
                      style={{
                        width: `${absVal / 2}%`,
                        ...(isHovered ? { filter: "brightness(1.15)", boxShadow: `0 0 10px ${isRisk ? "rgba(239,68,68,0.4)" : "rgba(16,185,129,0.4)"}` } : {}),
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dynamic description of hovered/active driver */}
          <div className="mt-6 p-4 min-h-[72px] rounded-lg bg-surface-container dark:bg-inverse-surface/40 border border-outline-variant/10 text-xs transition-all duration-300">
            {activeDriver !== null ? (
              <div>
                <h4 className="font-bold text-on-surface dark:text-inverse-on-surface mb-1">
                  {churnDrivers[activeDriver].factor} ({churnDrivers[activeDriver].impact})
                </h4>
                <p className="text-on-surface-variant leading-relaxed">
                  {churnDrivers[activeDriver].description}
                </p>
              </div>
            ) : (
              <div className="text-outline text-center flex items-center justify-center h-full">
                <span className="material-symbols-outlined text-sm mr-1">info</span>
                Hover over any factor to read statistical context and driving analysis.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Monthly Charges vs. Churn Rate Distribution */}
      <div className="rounded-xl border border-outline-variant/10 bg-surface-container-lowest/50 p-6 dark:bg-inverse-surface/10 backdrop-blur-md mb-2">
        <h3 className="font-headline font-bold text-lg text-on-surface dark:text-inverse-on-surface mb-2">
          Monthly Billing Correlation Profile
        </h3>
        <p className="font-body text-xs text-on-surface-variant mb-6">
          Displays average churn rate (red plot) and customer density (grey bars) plotted against monthly charges.
        </p>

        {/* SVG Mixed Chart (Bar + Line) */}
        <div className="relative h-64 w-full">
          <svg viewBox="0 0 600 240" className="w-full h-full">
            {/* Grid Lines */}
            <line x1="40" y1="20" x2="560" y2="20" stroke="var(--color-outline-variant)" strokeOpacity="0.1" strokeDasharray="4" />
            <line x1="40" y1="70" x2="560" y2="70" stroke="var(--color-outline-variant)" strokeOpacity="0.1" strokeDasharray="4" />
            <line x1="40" y1="120" x2="560" y2="120" stroke="var(--color-outline-variant)" strokeOpacity="0.1" strokeDasharray="4" />
            <line x1="40" y1="170" x2="560" y2="170" stroke="var(--color-outline-variant)" strokeOpacity="0.1" strokeDasharray="4" />
            <line x1="40" y1="210" x2="560" y2="210" stroke="var(--color-outline-variant)" strokeOpacity="0.2" />

            {/* Customer Density (Bars) - $20, $35, $50, $65, $80, $95, $110, $125 */}
            {/* Height represents customer counts */}
            <rect x="65" y="60" width="30" height="150" fill="currentColor" opacity="0.1" rx="4" />
            <rect x="130" y="110" width="30" height="100" fill="currentColor" opacity="0.1" rx="4" />
            <rect x="195" y="140" width="30" height="70" fill="currentColor" opacity="0.1" rx="4" />
            <rect x="260" y="90" width="30" height="120" fill="currentColor" opacity="0.1" rx="4" />
            <rect x="325" y="70" width="30" height="140" fill="currentColor" opacity="0.1" rx="4" />
            <rect x="390" y="50" width="30" height="160" fill="currentColor" opacity="0.1" rx="4" />
            <rect x="455" y="100" width="30" height="110" fill="currentColor" opacity="0.1" rx="4" />
            <rect x="520" y="160" width="30" height="50" fill="currentColor" opacity="0.1" rx="4" />

            {/* Churn Rate Line Graph (Red) */}
            <defs>
              <linearGradient id="churnRateGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ba1a1a" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#ba1a1a" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Churn Rate Area */}
            <path
              d="M 80 195 L 145 190 L 210 180 L 275 140 L 340 85 L 405 50 L 470 65 L 535 90 L 535 210 L 80 210 Z"
              fill="url(#churnRateGrad)"
            />

            {/* Churn Rate Line */}
            <path
              d="M 80 195 L 145 190 L 210 180 L 275 140 L 340 85 L 405 50 L 470 65 L 535 90"
              fill="none"
              stroke="#ba1a1a"
              strokeWidth="3"
            />

            {/* Plot Nodes */}
            <circle cx="80" cy="195" r="5" fill="#ba1a1a" stroke="#fff" strokeWidth="2" />
            <circle cx="145" cy="190" r="5" fill="#ba1a1a" stroke="#fff" strokeWidth="2" />
            <circle cx="210" cy="180" r="5" fill="#ba1a1a" stroke="#fff" strokeWidth="2" />
            <circle cx="275" cy="140" r="5" fill="#ba1a1a" stroke="#fff" strokeWidth="2" />
            <circle cx="340" cy="85" r="5" fill="#ba1a1a" stroke="#fff" strokeWidth="2" />
            <circle cx="405" cy="50" r="5" fill="#ba1a1a" stroke="#fff" strokeWidth="2" />
            <circle cx="470" cy="65" r="5" fill="#ba1a1a" stroke="#fff" strokeWidth="2" />
            <circle cx="535" cy="90" r="5" fill="#ba1a1a" stroke="#fff" strokeWidth="2" />

            {/* Values Annotations */}
            <text x="405" y="35" fill="#ba1a1a" className="text-[10px] font-bold text-center">Peak Churn (68% at $95/mo)</text>

            {/* Axes ticks */}
            <text x="75" y="230" fill="currentColor" className="text-[9px] opacity-60">$20</text>
            <text x="140" y="230" fill="currentColor" className="text-[9px] opacity-60">$35</text>
            <text x="205" y="230" fill="currentColor" className="text-[9px] opacity-60">$50</text>
            <text x="270" y="230" fill="currentColor" className="text-[9px] opacity-60">$65</text>
            <text x="335" y="230" fill="currentColor" className="text-[9px] opacity-60">$80</text>
            <text x="400" y="230" fill="currentColor" className="text-[9px] opacity-60">$95</text>
            <text x="465" y="230" fill="currentColor" className="text-[9px] opacity-60">$110</text>
            <text x="530" y="230" fill="currentColor" className="text-[9px] opacity-60">$125+</text>
          </svg>
        </div>
        <div className="flex gap-4 items-center justify-end mt-2 text-xs">
          <span className="flex items-center gap-1.5 text-on-surface-variant">
            <span className="h-3 w-6 rounded bg-on-surface-variant/20" /> Customer Density
          </span>
          <span className="flex items-center gap-1.5 text-[#ba1a1a]">
            <span className="h-0.5 w-6 bg-[#ba1a1a]" /> Average Churn Rate
          </span>
        </div>
      </div>
    </DashboardLayout>
  );
}
