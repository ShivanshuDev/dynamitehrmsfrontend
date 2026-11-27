"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { hasPermission, getModuleFromPath } from "@/lib/permissions";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { PunchInReminderModal } from "@/components/attendance/PunchInReminderModal";
import { BreakResumeReminderModal } from "@/components/attendance/BreakResumeReminderModal";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, token, isLoading, isAuthenticated } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [permVersion, setPermVersion] = useState(0);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.replace("/login");
      }
    }
  }, [isLoading, isAuthenticated, router]);

  // Listen for permission updates
  useEffect(() => {
    const handlePermUpdate = () => setPermVersion((v) => v + 1);
    window.addEventListener("hrms_permissions_updated", handlePermUpdate);
    window.addEventListener("storage", handlePermUpdate);
    return () => {
      window.removeEventListener("hrms_permissions_updated", handlePermUpdate);
      window.removeEventListener("storage", handlePermUpdate);
    };
  }, []);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-indigo-50/50 to-purple-50/40 p-4 dark:from-slate-950 dark:via-indigo-950/40 dark:to-slate-900">
        {/* Subtle Tech Dot Matrix Grid */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:24px_24px] opacity-20 dark:opacity-25" />
        
        {/* Visible Light-Gray Ambient Beam (Moving from Left to Right across Full Screen) */}
        <div className="pointer-events-none absolute inset-y-0 w-80 sm:w-96 -skew-x-12 animate-sweep-screen bg-gradient-to-r from-transparent via-slate-300/40 via-slate-400/25 to-transparent blur-lg dark:via-slate-500/20">
          <div className="mx-auto h-full w-[2px] bg-gradient-to-b from-transparent via-slate-400/60 to-transparent dark:via-slate-300/50 shadow-[0_0_12px_rgba(148,163,184,0.6)]" />
        </div>

        <LoadingSpinner
          brandCard
          text="Verifying session & enterprise workspace..."
          subtext="Authenticating encrypted credentials on Wear Dynamite gateway"
        />
      </div>
    );
  }

  // Check if current route is authorized for user
  const currentModule = getModuleFromPath(pathname);
  const isAllowed = !currentModule || hasPermission(user, currentModule, "canView");

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Attendance Punch-In Recurring Compliance Modal */}
      <PunchInReminderModal />

      {/* Break Time Limit (Tea 15m / Lunch 45m) Resume Work Compliance Modal */}
      <BreakResumeReminderModal />

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <div className="md:hidden">
        {mobileOpen && (
          <React.Suspense fallback={null}>
            <Sidebar
              isMobile
              onMobileClose={() => setMobileOpen(false)}
            />
          </React.Suspense>
        )}
      </div>

      {/* Top Navbar */}
      <Navbar onOpenMobileMenu={() => setMobileOpen(true)} />

      {/* Body Area */}
      <div className="flex">
        {/* Desktop Collapsible Sidebar */}
        <div className="hidden md:block">
          <React.Suspense fallback={null}>
            <Sidebar
              collapsed={collapsed}
              onToggleCollapse={() => setCollapsed(!collapsed)}
            />
          </React.Suspense>
        </div>

        {/* Main Routed Page Content */}
        <main className="flex-1 overflow-x-hidden px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-6">
          <React.Suspense fallback={null}>
            <div className="mx-auto max-w-[1440px] w-full">
              {isAllowed ? (
                children
              ) : (
                <div className="flex min-h-[65vh] flex-col items-center justify-center text-center p-6 rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-xs">
                  <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200/60 dark:border-rose-900/60 shadow-lg mb-4">
                    <ShieldAlert size={32} />
                  </div>
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    403 • Authorization Required
                  </span>
                  <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Access Restricted to This Module
                  </h2>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
                    Your account role does not have authorization to view this module. If you believe this is an error or require access for your responsibilities, please contact your System Administrator.
                  </p>
                  <button
                    onClick={() => router.push("/dashboard")}
                    className="mt-6 flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-700 transition cursor-pointer"
                  >
                    <ArrowLeft size={14} />
                    <span>Return to Dashboard</span>
                  </button>
                </div>
              )}
            </div>
          </React.Suspense>
        </main>
      </div>
    </div>
  );
}
