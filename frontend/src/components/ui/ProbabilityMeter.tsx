import React from "react";

interface ProbabilityMeterProps {
  probability: number; // 0.00 to 1.00
  threshold?: number;   // default 0.35
  riskLevel?: string;
  showDetails?: boolean;
}

export default function ProbabilityMeter({
  probability,
  threshold = 0.35,
  showDetails = true,
}: ProbabilityMeterProps) {
  const percent = Math.min(Math.max(probability * 100, 0), 100);
  const thresholdPercent = threshold * 100;

  return (
    <div className="w-full space-y-2">
      {/* Top Header Label */}
      <div className="flex items-center justify-between text-xs font-semibold">
        <span style={{ color: "var(--foreground-muted)" }}>Risk Calibration Index</span>
        <span className="font-mono text-sm font-bold" style={{ color: "var(--foreground)" }}>
          {(probability * 100).toFixed(1)}% Churn Probability
        </span>
      </div>

      {/* Multi-segment Scale Bar */}
      <div className="relative h-4 w-full rounded-sm overflow-hidden flex bg-surface-secondary border border-border">
        {/* Segment 1: Low Risk (0 to 35%) */}
        <div
          className="h-full relative"
          style={{
            width: `${thresholdPercent}%`,
            backgroundColor: "var(--teal-soft)",
            borderRight: "2px dashed var(--brand)",
          }}
          title="Low Risk Range: 0.00 - 0.35"
        />

        {/* Segment 2: Medium Risk (35% to 65%) */}
        <div
          className="h-full relative"
          style={{
            width: "30%",
            backgroundColor: "var(--amber-soft)",
            borderRight: "1px solid var(--border)",
          }}
          title="Medium Risk Range: 0.35 - 0.65"
        />

        {/* Segment 3: High Risk (65% to 100%) */}
        <div
          className="h-full relative"
          style={{
            width: "35%",
            backgroundColor: "var(--coral-soft)",
          }}
          title="High Risk Range: 0.65 - 1.00"
        />

        {/* Active Probability Progress Overlay */}
        <div
          className="absolute top-0 bottom-0 left-0 transition-all duration-500 ease-out"
          style={{
            width: `${percent}%`,
            backgroundColor:
              percent >= 65
                ? "var(--coral)"
                : percent >= 35
                ? "var(--amber)"
                : "var(--teal)",
            opacity: 0.85,
          }}
        />

        {/* Indicator Needle */}
        <div
          className="absolute top-0 bottom-0 w-1 bg-white shadow-sm transition-all duration-500"
          style={{ left: `calc(${percent}% - 2px)` }}
        />
      </div>

      {/* Threshold Indicators & Labels */}
      {showDetails && (
        <div className="flex items-center justify-between text-[11px] pt-0.5" style={{ color: "var(--foreground-muted)" }}>
          <div className="flex items-center gap-1 font-semibold text-[10px]" style={{ color: "var(--teal)" }}>
            <span>LOW (0 - 35%)</span>
          </div>

          <div className="flex items-center gap-1 text-[10px] font-bold" style={{ color: "var(--brand)" }}>
            <span>▲ ML Threshold ({threshold.toFixed(2)})</span>
          </div>

          <div className="flex items-center gap-1 font-semibold text-[10px]" style={{ color: "var(--coral)" }}>
            <span>HIGH (65% - 100%)</span>
          </div>
        </div>
      )}
    </div>
  );
}
