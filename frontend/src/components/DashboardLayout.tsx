"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    if (!isLoggedIn) {
      router.push("/login");
    } else {
      setCheckingAuth(false);
    }
  }, [router]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background dark:bg-[#0b1c30] text-primary">
        <span className="material-symbols-outlined text-[64px] spinner">
          progress_activity
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background text-on-surface dark:bg-on-background dark:text-inverse-on-surface transition-colors duration-200">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Workspace Wrapper */}
      <div className="flex-1 flex flex-col md:ml-[280px] min-h-screen">
        {/* Top Navbar */}
        <Header onMenuToggle={() => setSidebarOpen(true)} />

        {/* Content Canvas */}
        <main className="flex-1 p-4 md:p-margin-desktop overflow-y-auto bg-gradient-to-br from-surface-bright to-surface-container-low dark:from-on-background dark:to-inverse-surface/40">
          <div className="max-w-container-max mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
