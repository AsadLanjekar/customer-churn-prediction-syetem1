"use client";

import React from "react";
import AppShell from "@/components/layout/AppShell";
import { useTheme } from "@/context/ThemeContext";
import {
  Settings,
  Sun,
  Moon,
  Monitor,
  Bell,
  Sliders,
  User,
  ShieldCheck,
} from "lucide-react";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  return (
    <AppShell>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
          Platform Settings
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
          Manage interface theme, operational alert preferences, and inference configurations.
        </p>
      </div>

      <div className="space-y-6 max-w-3xl">
        {/* Appearance Settings */}
        <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--bg-surface)" }}>
          <div className="flex items-center gap-2 pb-3 mb-4 border-b" style={{ borderColor: "var(--border-subtle)" }}>
            <Sun size={16} style={{ color: "var(--brand-primary)" }} />
            <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
              Appearance & Theme
            </h2>
          </div>

          <p className="text-xs mb-4" style={{ color: "var(--text-secondary)" }}>
            Customize the platform color scheme. Changes persist automatically in browser storage.
          </p>

          <div className="grid grid-cols-2 gap-3 max-w-md">
            <button
              onClick={() => setTheme("light")}
              className={`p-3 rounded-md border text-left flex items-center justify-between cursor-pointer transition-all ${
                theme === "light" ? "ring-2" : ""
              }`}
              style={{
                backgroundColor: "var(--bg-surface-secondary)",
                borderColor: theme === "light" ? "var(--brand-primary)" : "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            >
              <div className="flex items-center gap-2.5 text-xs font-semibold">
                <Sun size={16} style={{ color: "var(--risk-medium)" }} />
                <span>Warm Light</span>
              </div>
              {theme === "light" && <ShieldCheck size={16} style={{ color: "var(--brand-primary)" }} />}
            </button>

            <button
              onClick={() => setTheme("dark")}
              className={`p-3 rounded-md border text-left flex items-center justify-between cursor-pointer transition-all ${
                theme === "dark" ? "ring-2" : ""
              }`}
              style={{
                backgroundColor: "var(--bg-surface-secondary)",
                borderColor: theme === "dark" ? "var(--brand-primary)" : "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            >
              <div className="flex items-center gap-2.5 text-xs font-semibold">
                <Moon size={16} style={{ color: "var(--brand-primary)" }} />
                <span>Deep Dark</span>
              </div>
              {theme === "dark" && <ShieldCheck size={16} style={{ color: "var(--brand-primary)" }} />}
            </button>
          </div>
        </div>

        {/* Prediction Threshold Settings */}
        <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--bg-surface)" }}>
          <div className="flex items-center gap-2 pb-3 mb-4 border-b" style={{ borderColor: "var(--border-subtle)" }}>
            <Sliders size={16} style={{ color: "var(--teal-accent)" }} />
            <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
              Decision Threshold Calibration
            </h2>
          </div>

          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: "var(--border-subtle)" }}>
              <div>
                <span className="font-semibold block" style={{ color: "var(--text-primary)" }}>
                  Active Classification Cutoff
                </span>
                <span className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  Derived from Phase 1 5-fold CV out-of-fold recall optimization
                </span>
              </div>
              <span className="font-mono font-bold px-2 py-1 rounded-sm border" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-secondary)" }}>
                0.35
              </span>
            </div>

            <div className="flex items-center justify-between py-2 border-b" style={{ borderColor: "var(--border-subtle)" }}>
              <div>
                <span className="font-semibold block" style={{ color: "var(--text-primary)" }}>
                  High Risk Tier Boundary
                </span>
                <span className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  Operational threshold for immediate customer outreach
                </span>
              </div>
              <span className="font-mono font-bold px-2 py-1 rounded-sm border" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-secondary)" }}>
                0.65
              </span>
            </div>
          </div>
        </div>

        {/* User Account Info */}
        <div className="card-surface subtle-shadow p-6" style={{ backgroundColor: "var(--bg-surface)" }}>
          <div className="flex items-center gap-2 pb-3 mb-4 border-b" style={{ borderColor: "var(--border-subtle)" }}>
            <User size={16} style={{ color: "var(--brand-primary)" }} />
            <h2 className="text-sm font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
              Account Profile
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--text-secondary)" }}>
                User Role
              </span>
              <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                Enterprise Administrator
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--text-secondary)" }}>
                Email
              </span>
              <span className="font-mono" style={{ color: "var(--text-primary)" }}>
                admin@retentionai.internal
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold block mb-0.5" style={{ color: "var(--text-secondary)" }}>
                Authentication Status
              </span>
              <span className="font-semibold text-[10px] px-1.5 py-0.5 rounded-xs" style={{ backgroundColor: "var(--risk-low-bg)", color: "var(--risk-low)" }}>
                Development Session
              </span>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
