"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        router.replace("/dashboard");
      } else {
        router.replace("/login");
      }
    }
  }, [isAuthenticated, isLoading, router]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-indigo-50/50 to-purple-50/40 p-4 dark:from-slate-950 dark:via-indigo-950/40 dark:to-slate-900">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:24px_24px] opacity-20 dark:opacity-25" />
      
      {/* Visible Light-Gray Ambient Beam (Moving from Left to Right) */}
      <div className="pointer-events-none absolute inset-y-0 w-80 sm:w-96 -skew-x-12 animate-sweep-screen bg-gradient-to-r from-transparent via-slate-300/40 via-slate-400/25 to-transparent blur-lg dark:via-slate-500/20">
        <div className="mx-auto h-full w-[2px] bg-gradient-to-b from-transparent via-slate-400/60 to-transparent dark:via-slate-300/50 shadow-[0_0_12px_rgba(148,163,184,0.6)]" />
      </div>

      <LoadingSpinner
        brandCard
        text="Initializing Dynamite HRMS Workspace..."
        subtext="Securing encrypted enterprise session and routing credentials"
      />
    </div>
  );
}
