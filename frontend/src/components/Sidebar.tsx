"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function Sidebar({ isOpen, onClose }: { isOpen?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { name: "Dashboard", href: "/", icon: "dashboard" },
    { name: "Analytics", href: "/analytics", icon: "analytics" },
    { name: "Predictions", href: "/predict", icon: "online_prediction" },
    { name: "History", href: "/history", icon: "history" },
    { name: "Model Info", href: "/model-info", icon: "settings_suggest" },
    { name: "About", href: "/about", icon: "info" },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Shell */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-[280px] flex-col border-r border-outline-variant/10 bg-[#0b0e17] p-4 text-[#bec4cf] transition-all duration-300 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:block"
        }`}
      >
        {/* Brand Header */}
        <div className="mb-6 flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/20 shadow-[0_0_15px_rgba(79,70,229,0.5)]">
              <span className="material-symbols-outlined text-indigo-400" style={{ fontVariationSettings: "'FILL' 1" }}>
                analytics
              </span>
            </div>
            <div>
              <h1 className="font-headline text-2xl font-bold text-white tracking-tight leading-none">ChurnAI</h1>
              <p className="font-body text-xs uppercase tracking-wider text-[#bec4cf] opacity-80 mt-1">Enterprise Suite</p>
            </div>
          </div>

          {/* Close button for mobile */}
          {onClose && (
            <button className="p-1 rounded-full hover:bg-white/10 md:hidden" onClick={onClose}>
              <span className="material-symbols-outlined text-white">close</span>
            </button>
          )}
        </div>

        {/* Action Button */}
        <div className="mb-6 px-3">
          <button
            onClick={() => {
              router.push("/predict");
              if (onClose) onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 font-body text-sm font-semibold text-white border border-white/10 shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all hover:shadow-[0_0_25px_rgba(99,102,241,0.6)] hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm font-bold">add</span>
            New Prediction
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-2 px-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`glass-glider-item flex items-center gap-3 rounded-lg px-4 py-3 font-body text-sm transition-colors ${
                  isActive
                    ? "glass-glider-active font-bold text-white"
                    : "text-[#bec4cf] hover:text-white"
                }`}
              >
                <span
                  className={`material-symbols-outlined transition-colors ${
                    isActive ? "text-indigo-400" : "text-[#bec4cf]"
                  }`}
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {item.icon}
                </span>
                <span>{item.name}</span>
              </Link>
            );
          })}
          
          <button
            onClick={() => {
              localStorage.removeItem("isLoggedIn");
              router.push("/login");
              if (onClose) onClose();
            }}
            className="w-full flex items-center gap-3 rounded-lg px-4 py-3 font-body text-sm text-[#bec4cf] hover:text-white hover:bg-white/5 transition-colors cursor-pointer text-left"
          >
            <span className="material-symbols-outlined text-[#bec4cf]">
              logout
            </span>
            <span>Sign Out</span>
          </button>
        </nav>

        {/* Footer/Settings Info */}
        <div className="border-t border-white/5 pt-4">
          <div className="flex items-center gap-3 px-4 py-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-[#bec4cf]/60">System Online (v1.0)</span>
          </div>
        </div>
      </aside>
    </>
  );
}
