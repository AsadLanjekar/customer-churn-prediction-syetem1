"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const LEGACY_THEME_EVENT = "legacy-header-theme-change";

function subscribeLegacyTheme(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(LEGACY_THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LEGACY_THEME_EVENT, callback);
  };
}

function getLegacyDarkSnapshot(): boolean {
  return (
    localStorage.getItem("theme") === "dark" ||
    (!("theme" in localStorage) &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)
  );
}

function getLegacyDarkServerSnapshot(): boolean {
  return false;
}

export default function Header({ onMenuToggle }: { onMenuToggle: () => void }) {
  const isDark = useSyncExternalStore(
    subscribeLegacyTheme,
    getLegacyDarkSnapshot,
    getLegacyDarkServerSnapshot
  );
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const toggleDarkMode = () => {
    const nextDark = !isDark;
    localStorage.setItem("theme", nextDark ? "dark" : "light");
    document.documentElement.classList.toggle("dark", nextDark);
    window.dispatchEvent(new Event(LEGACY_THEME_EVENT));
  };

  const notifications = [
    { id: 1, text: "High Churn Alert: Account #3829 shows 84% churn probability.", time: "10m ago", urgent: true },
    { id: 2, text: "Model Retraining Completed: Accuracy improved by 0.4%.", time: "2h ago", urgent: false },
    { id: 3, text: "Weekly analytics report is ready for export.", time: "1d ago", urgent: false },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-outline-variant/10 bg-surface/70 px-4 md:px-margin-desktop backdrop-blur-md dark:bg-[#0b1c30]/70 transition-all duration-200">
      {/* Left Area: Mobile Menu Toggle & Global Search */}
      <div className="flex flex-1 items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="rounded-lg p-2 text-on-surface-variant hover:bg-surface-container md:hidden cursor-pointer"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>

        {/* Global Search Bar */}
        <div className="relative w-full max-w-xs md:max-w-md group focus-within:ring-2 focus-within:ring-primary/20 rounded-full transition-all">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline-variant group-focus-within:text-primary transition-colors">
            search
          </span>
          <input
            className="w-full rounded-full border-none bg-surface-container-low dark:bg-inverse-surface pl-10 pr-4 py-2 font-body text-sm text-on-surface dark:text-inverse-on-surface placeholder:text-outline focus:outline-none focus:ring-0"
            placeholder="Search customers, predictions..."
            type="text"
          />
        </div>
      </div>

      {/* Right Area: Actions & Profile */}
      <div className="flex items-center gap-4">
        {/* Support Link */}
        <button className="hidden md:inline-block font-body text-sm font-semibold text-on-surface-variant hover:text-primary dark:hover:text-primary-fixed-dim transition-colors cursor-pointer">
          Support
        </button>

        <div className="hidden md:block h-6 w-px bg-outline-variant/30" />

        {/* Action Icons */}
        <div className="relative flex items-center gap-1 text-on-surface-variant">
          {/* Notifications button */}
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-full p-2 hover:bg-surface-container hover:text-primary dark:hover:text-primary-fixed-dim transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined">notifications</span>
            <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-error border-2 border-surface dark:border-[#0b1c30]" />
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 top-12 z-50 w-80 rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-4 shadow-xl dark:bg-inverse-surface">
              <h3 className="font-headline font-bold text-sm text-on-surface dark:text-inverse-on-surface mb-3 flex items-center justify-between">
                <span>Alerts & Notifications</span>
                <span className="text-xs font-normal text-primary">Mark all read</span>
              </h3>
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div key={n.id} className="flex gap-2 items-start text-xs border-b border-outline-variant/10 pb-2">
                    <span className={`h-2 w-2 rounded-full mt-1 shrink-0 ${n.urgent ? 'bg-error animate-pulse' : 'bg-primary'}`} />
                    <div className="flex-1">
                      <p className="text-on-surface dark:text-inverse-on-surface leading-tight">{n.text}</p>
                      <span className="text-[10px] text-outline mt-1 block">{n.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Theme Toggle Button */}
          <button
            onClick={toggleDarkMode}
            className="rounded-full p-2 hover:bg-surface-container hover:text-primary dark:hover:text-primary-fixed-dim transition-colors cursor-pointer"
            title="Toggle Light/Dark Theme"
          >
            <span className="material-symbols-outlined">
              {isDark ? "light_mode" : "dark_mode"}
            </span>
          </button>
        </div>

        {/* Profile Avatar */}
        <div className="ml-2 h-9 w-9 overflow-hidden rounded-full border border-outline-variant/20 shadow-sm cursor-pointer hover:border-primary transition-colors">
          <img
            alt="User Profile"
            className="h-full w-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuACxPU6rN_cXPaSqHYTY-RRhwtu3Ybu1KKPDh3Lf5SSIz4mFH49m43361od5jkQbpy7Dx98gEmvPn29LvXcbCZQwCtosUa27LmxBPgbfW_KeONDNmehhy7J_qgOf2-Q7zGZE2qzactJo1m6jMp50LvQLbTohANE7W_IoR9eRyp7JE29sQxuOQMAPWfDuJH7ef7ab71KfeGE-T_wdYVrHsGIfTxrA_EcHeKKNRNXPvHMww3ZpQP-mjj4"
          />
        </div>
      </div>
    </header>
  );
}
