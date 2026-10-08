"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, ArrowRight, Lock, Mail } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@retentionai.internal");
  const [password, setPassword] = useState("••••••••••••");
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      router.push("/");
    }, 600);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: "var(--bg-app)" }}
    >
      <div
        className="w-full max-w-sm card-surface subtle-shadow p-8"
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
          <span>IBM Telco Customer Churn • XGBoost v1.0.0</span>
        </div>
      </div>
    </div>
  );
}
