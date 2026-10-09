"use client";

import React from "react";
import AppShell from "@/components/layout/AppShell";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import {
  Sun,
  Moon,
  Sliders,
  User,
  ShieldCheck,
  Database,
  Lock,
} from "lucide-react";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user, isAuthenticated } = useAuth();

  return (
    <AppShell>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
          Platform Settings
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--foreground-muted)" }}>
          Manage interface theme, operational thresholds, and authenticated session credentials.
        </p>
      </div>

      <div className="space-y-6 max-w-3xl">
        {/* Appearance Settings */}
        <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--surface)" }}>
          <div className="flex items-center gap-2 pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
            <Sun size={16} style={{ color: "var(--brand)" }} />
            <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
              Appearance & Theme
            </h2>
          </div>

          <p className="text-xs mb-4" style={{ color: "var(--foreground-muted)" }}>
            Customize the platform color scheme. Changes persist automatically in browser storage.
          </p>

          <div className="grid grid-cols-2 gap-3 max-w-md">
            <button
              onClick={() => setTheme("light")}
              className={`p-3 rounded-md border text-left flex items-center justify-between cursor-pointer transition-all ${
                theme === "light" ? "ring-2" : ""
              }`}
              style={{
                backgroundColor: "var(--surface-secondary)",
                borderColor: theme === "light" ? "var(--brand)" : "var(--border)",
                color: "var(--foreground)",
              }}
            >
              <div className="flex items-center gap-2.5 text-xs font-semibold">
                <Sun size={16} style={{ color: "var(--amber)" }} />
                <span>Warm Light</span>
              </div>
              {theme === "light" && <ShieldCheck size={16} style={{ color: "var(--brand)" }} />}
            </button>

            <button
              onClick={() => setTheme("dark")}
              className={`p-3 rounded-md border text-left flex items-center justify-between cursor-pointer transition-all ${
                theme === "dark" ? "ring-2" : ""
              }`}
              style={{
                backgroundColor: "var(--surface-secondary)",
                borderColor: theme === "dark" ? "var(--brand)" : "var(--border)",
                color: "var(--foreground)",
              }}
            >
              <div className="flex items-center gap-2.5 text-xs font-semibold">
                <Moon size={16} style={{ color: "var(--brand)" }} />
                <span>Deep Dark</span>
              </div>
              {theme === "dark" && <ShieldCheck size={16} style={{ color: "var(--brand)" }} />}
            </button>
          </div>
        </div>

        {/* Prediction Threshold Settings */}
        <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--surface)" }}>
          <div className="flex items-center gap-2 pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
            <Sliders size={16} style={{ color: "var(--teal)" }} />
            <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
              Decision Threshold Calibration
            </h2>
          </div>

          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: "var(--border)" }}>
              <div>
                <span className="font-semibold block" style={{ color: "var(--foreground)" }}>
                  Active Classification Cutoff
                </span>
                <span className="text-[11px]" style={{ color: "var(--foreground-muted)" }}>
                  Derived from Phase 1 5-fold CV out-of-fold recall optimization
                </span>
              </div>
              <span className="font-mono font-bold px-2 py-1 rounded-sm border" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-secondary)" }}>
                0.35
              </span>
            </div>

            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: "var(--border)" }}>
              <div>
                <span className="font-semibold block" style={{ color: "var(--foreground)" }}>
                  High Risk Tier Boundary
                </span>
                <span className="text-[11px]" style={{ color: "var(--foreground-muted)" }}>
                  Operational threshold for immediate customer outreach
                </span>
              </div>
              <span className="font-mono font-bold px-2 py-1 rounded-sm border" style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-secondary)" }}>
                0.65
              </span>
            </div>
          </div>
        </div>

        {/* User Account Info */}
        <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--surface)" }}>
          <div className="flex items-center gap-2 pb-3 mb-4 border-b" style={{ borderColor: "var(--border)" }}>
            <User size={16} style={{ color: "var(--brand)" }} />
            <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
              Account Profile & Security
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>
                User Role
              </span>
              <span className="font-bold text-xs" style={{ color: "var(--foreground)" }}>
                {user ? user.role : "ANALYST"}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>
                Email
              </span>
              <span className="font-mono" style={{ color: "var(--foreground)" }}>
                {user ? user.email : "analyst@retentionai.internal"}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>
                Authentication Status
              </span>
              <span
                className="font-semibold text-[10px] px-2 py-0.5 rounded border inline-flex items-center gap-1"
                style={{
                  backgroundColor: isAuthenticated ? "rgba(18, 148, 133, 0.1)" : "rgba(224, 86, 36, 0.1)",
                  borderColor: isAuthenticated ? "var(--teal)" : "var(--coral)",
                  color: isAuthenticated ? "var(--teal)" : "var(--coral)",
                }}
              >
                <Lock size={10} />
                {isAuthenticated ? "Authenticated JWT Session" : "Guest Mode (Sign in to access protected features)"}
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--foreground-muted)" }}>
                Database Target
              </span>
              <span className="font-mono text-[11px] inline-flex items-center gap-1" style={{ color: "var(--teal)" }}>
                <Database size={12} />
                retentionai (PostgreSQL 18)
              </span>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
