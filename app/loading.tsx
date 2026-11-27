import React from "react";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

export default function RootLoading() {
  return (
    <div className="relative flex min-h-[80vh] items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-indigo-50/50 to-purple-50/40 p-4 dark:from-slate-950 dark:via-indigo-950/40 dark:to-slate-900">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:24px_24px] opacity-20 dark:opacity-25" />
      
      {/* Visible Light-Gray Ambient Beam (Moving from Left to Right) */}
      <div className="pointer-events-none absolute inset-y-0 w-80 sm:w-96 -skew-x-12 animate-sweep-screen bg-gradient-to-r from-transparent via-slate-300/40 via-slate-400/25 to-transparent blur-lg dark:via-slate-500/20">
        <div className="mx-auto h-full w-[2px] bg-gradient-to-b from-transparent via-slate-400/60 to-transparent dark:via-slate-300/50 shadow-[0_0_12px_rgba(148,163,184,0.6)]" />
      </div>

      <LoadingSpinner
        brandCard
        text="Loading Dynamite HRMS Workspace..."
        subtext="Synchronizing organizational directory and enterprise modules"
      />
    </div>
  );
}
