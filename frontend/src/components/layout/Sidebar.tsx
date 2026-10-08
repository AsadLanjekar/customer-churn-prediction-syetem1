"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BrainCircuit,
  History,
  Users,
  BarChart3,
  Cpu,
  Settings,
  Info,
  X,
  ShieldAlert,
} from "lucide-react";
import { apiService } from "@/services/api";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

type HealthState = "CHECKING" | "ONLINE" | "DEGRADED" | "OFFLINE";

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const [healthStatus, setHealthStatus] = useState<HealthState>("CHECKING");

  useEffect(() => {
    let isMounted = true;
    apiService
      .checkHealth()
      .then((res) => {
        if (!isMounted) return;
        if (res.status === "healthy" && res.model_loaded) {
          setHealthStatus("ONLINE");
        } else {
          setHealthStatus("DEGRADED");
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setHealthStatus("OFFLINE");
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const navItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Prediction", href: "/predict", icon: BrainCircuit },
    { name: "Prediction History", href: "/history", icon: History },
    { name: "Customers", href: "/customers", icon: Users },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Model Information", href: "/model-info", icon: Cpu },
    { name: "Settings", href: "/settings", icon: Settings },
    { name: "About", href: "/about", icon: Info },
  ];

  const getHealthBadge = () => {
    switch (healthStatus) {
      case "ONLINE":
        return {
          bg: "var(--teal-soft)",
          color: "var(--teal)",
          dotColor: "var(--teal)",
          label: "ONLINE (v1.0.0)",
          pulse: true,
        };
      case "DEGRADED":
        return {
          bg: "var(--amber-soft)",
          color: "var(--amber)",
          dotColor: "var(--amber)",
          label: "DEGRADED",
          pulse: false,
        };
      case "OFFLINE":
        return {
          bg: "var(--coral-soft)",
          color: "var(--coral)",
          dotColor: "var(--coral)",
          label: "OFFLINE",
          pulse: false,
        };
      default:
        return {
          bg: "var(--amber-soft)",
          color: "var(--amber)",
          dotColor: "var(--amber)",
          label: "CHECKING...",
          pulse: true,
        };
    }
  };

  const badge = getHealthBadge();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Shell */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-[260px] flex-col border-r transition-transform duration-200 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          backgroundColor: "var(--sidebar-background)",
          borderColor: "var(--border)",
        }}
      >
        {/* Brand Header */}
        <div
          className="flex h-16 items-center justify-between px-5 border-b"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-md text-white font-bold text-sm"
              style={{ backgroundColor: "var(--brand)" }}
            >
              <ShieldAlert size={18} strokeWidth={2.2} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[16px] tracking-tight" style={{ color: "var(--foreground)" }}>
                  Retention<span style={{ color: "var(--brand)" }}>AI</span>
                </span>
              </div>
              <span className="text-[10px] font-semibold tracking-wider uppercase block -mt-0.5" style={{ color: "var(--foreground-muted)" }}>
                Enterprise Churn Engine
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/5 lg:hidden cursor-pointer"
            aria-label="Close Sidebar"
          >
            <X size={18} style={{ color: "var(--foreground-muted)" }} />
          </button>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname?.startsWith(item.href + "/");
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md text-[13px] font-semibold transition-colors duration-150 ${
                  isActive
                    ? "text-white shadow-xs"
                    : "hover:bg-surface-secondary"
                }`}
                style={{
                  backgroundColor: isActive ? "var(--brand)" : "transparent",
                  color: isActive ? "#FFFFFF" : "var(--foreground-muted)",
                }}
              >
                <Icon
                  size={17}
                  strokeWidth={isActive ? 2.2 : 1.9}
                  style={{ color: isActive ? "#FFFFFF" : "var(--foreground-muted)" }}
                />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* System Status Footer */}
        <div
          className="p-4 border-t text-[11px]"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "var(--surface-secondary)",
          }}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-semibold" style={{ color: "var(--foreground)" }}>
              ML Pipeline Status
            </span>
            <span
              className="inline-flex items-center gap-1 font-bold text-[10px] px-1.5 py-0.5 rounded-xs"
              style={{
                backgroundColor: badge.bg,
                color: badge.color,
              }}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${badge.pulse ? "animate-pulse" : ""}`}
                style={{ backgroundColor: badge.dotColor }}
              />
              {badge.label}
            </span>
          </div>
          <p className="text-[10px] leading-relaxed" style={{ color: "var(--foreground-muted)" }}>
            IBM Telco Model • XGBoost (0.35 Threshold)
          </p>
        </div>
      </aside>
    </>
  );
}
