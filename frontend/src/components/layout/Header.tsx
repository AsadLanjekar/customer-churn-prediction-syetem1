"use client";

import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Search,
  Sun,
  Moon,
  Bell,
  ChevronRight,
  LogOut,
  User as UserIcon,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";

interface HeaderProps {
  onOpenSidebar: () => void;
}

export default function Header({ onOpenSidebar }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { user, logout, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/customers?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Map route to breadcrumb label
  const getBreadcrumb = () => {
    switch (pathname) {
      case "/":
        return "Dashboard";
      case "/predict":
        return "Prediction Engine";
      case "/history":
        return "Prediction History";
      case "/customers":
        return "Customers Management";
      case "/analytics":
        return "Retention Analytics";
      case "/model-info":
        return "Model Information & Performance";
      case "/settings":
        return "Settings";
      case "/about":
        return "About RetentionAI";
      default:
        if (pathname?.startsWith("/customers/")) {
          return "Customer Detail";
        }
        return "RetentionAI";
    }
  };

  const getInitials = () => {
    if (!user) return "AI";
    if (user.username) {
      return user.username.slice(0, 2).toUpperCase();
    }
    return user.email.slice(0, 2).toUpperCase();
  };

  return (
    <header
      className="sticky top-0 z-30 flex h-16 w-full items-center justify-between px-4 sm:px-6 border-b"
      style={{
        backgroundColor: "var(--header-background)",
        borderColor: "var(--border)",
      }}
    >
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/5 lg:hidden cursor-pointer"
          aria-label="Open Sidebar"
        >
          <Menu size={20} style={{ color: "var(--foreground-muted)" }} />
        </button>

        <nav className="flex items-center gap-1.5 text-xs font-semibold" aria-label="Breadcrumb">
          <span style={{ color: "var(--foreground-muted)" }}>Platform</span>
          <ChevronRight size={14} style={{ color: "var(--foreground-muted)", opacity: 0.7 }} />
          <span style={{ color: "var(--foreground)" }}>{getBreadcrumb()}</span>
        </nav>
      </div>

      {/* Center: Global Search */}
      <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-6">
        <div
          className="relative w-full flex items-center rounded-md border text-xs"
          style={{
            backgroundColor: "var(--input-background)",
            borderColor: "var(--input-border)",
          }}
        >
          <Search size={15} className="ml-3 shrink-0" style={{ color: "var(--foreground-muted)" }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customer ID (e.g. 7590-VHVEG)..."
            className="w-full bg-transparent px-2.5 py-1.5 text-xs focus:outline-none"
            style={{ color: "var(--foreground)" }}
          />
        </div>
      </form>

      {/* Right: Actions & User */}
      <div className="flex items-center gap-2">
        {/* Compact Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-md hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
          aria-label="Toggle Theme"
          title={`Switch to ${theme === "light" ? "Dark" : "Light"} Mode`}
        >
          {theme === "light" ? (
            <Moon size={17} style={{ color: "var(--foreground-muted)" }} />
          ) : (
            <Sun size={17} style={{ color: "var(--foreground-muted)" }} />
          )}
        </button>

        <div className="h-5 w-[1px] mx-1" style={{ backgroundColor: "var(--border)" }} />

        {/* User Profile & Logout */}
        {isAuthenticated && user ? (
          <div className="flex items-center gap-2.5 pl-1">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white shrink-0"
              style={{ backgroundColor: "var(--brand)" }}
            >
              {getInitials()}
            </div>
            <div className="hidden sm:block text-left">
              <span className="block text-xs font-bold leading-tight" style={{ color: "var(--foreground)" }}>
                {user.username}
              </span>
              <span className="block text-[10px] leading-tight font-medium" style={{ color: "var(--teal)" }}>
                {user.role}
              </span>
            </div>
            <button
              onClick={logout}
              className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer ml-1"
              aria-label="Log Out"
              title="Log Out"
            >
              <LogOut size={16} style={{ color: "var(--coral)" }} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => router.push("/login")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: "var(--brand)" }}
          >
            <UserIcon size={14} />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
}
