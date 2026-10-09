"use client";

import React, { useState } from "react";
import { ShieldAlert, ArrowRight, Lock, Mail, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/services/api";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      await login(email, password);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Authentication failed. Please check your network and credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: "var(--bg-app)" }}
    >
      <div
        className="w-full max-w-sm card-surface subtle-shadow p-8 rounded-lg"
        style={{ backgroundColor: "var(--bg-surface)" }}
      >
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-white font-bold text-sm mb-3"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            <ShieldAlert size={22} />
          </div>
          <h1 className="text-xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
            Retention<span style={{ color: "var(--brand-primary)" }}>AI</span>
          </h1>
          <p className="text-xs uppercase font-semibold tracking-wider mt-0.5" style={{ color: "var(--text-secondary)" }}>
            Enterprise Churn Engine
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div
            className="mb-4 p-3 rounded-md border flex items-start gap-2.5 text-xs animate-in fade-in"
            style={{
              backgroundColor: "rgba(224, 86, 36, 0.08)",
              borderColor: "var(--status-coral)",
              color: "var(--status-coral)",
            }}
          >
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{errorMessage}</div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              Enterprise Email
            </label>
            <div
              className="relative flex items-center rounded-md border text-xs"
              style={{
                backgroundColor: "var(--bg-surface-secondary)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <Mail size={15} className="ml-3 shrink-0" style={{ color: "var(--text-secondary)" }} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent px-2.5 py-2 text-xs focus:outline-none"
                style={{ color: "var(--text-primary)" }}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>
              Access Password
            </label>
            <div
              className="relative flex items-center rounded-md border text-xs"
              style={{
                backgroundColor: "var(--bg-surface-secondary)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <Lock size={15} className="ml-3 shrink-0" style={{ color: "var(--text-secondary)" }} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent px-2.5 py-2 text-xs focus:outline-none"
                style={{ color: "var(--text-primary)" }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md text-xs font-semibold text-white transition-opacity duration-150 cursor-pointer disabled:opacity-50 mt-2"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Enter Workspace</span>
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t text-center text-[11px]" style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}>
          <span>PostgreSQL Persistence • JWT Authentication • XGBoost v1.0.0</span>
        </div>
      </div>
    </div>
  );
}
