import React from "react";
import { RiskLevel } from "@/types";

interface RiskBadgeProps {
  level?: RiskLevel | "High" | "Medium" | "Low";
  risk?: RiskLevel | "High" | "Medium" | "Low";
  size?: "sm" | "md" | "lg";
}

export default function RiskBadge({ level, risk, size = "md" }: RiskBadgeProps) {
  const rawLevel = level || risk || "LOW";
  const normalized = rawLevel.toUpperCase() as RiskLevel;

  let color = "var(--teal)";
  let bg = "var(--teal-soft)";

  if (normalized === "MEDIUM") {
    color = "var(--amber)";
    bg = "var(--amber-soft)";
  } else if (normalized === "HIGH") {
    color = "var(--coral)";
    bg = "var(--coral-soft)";
  }

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-2.5 py-1 text-xs",
    lg: "px-3 py-1.5 text-sm",
  }[size];

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold rounded-xs tracking-wider uppercase ${sizeClasses}`}
      style={{ backgroundColor: bg, color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      {normalized} RISK
    </span>
  );
}
