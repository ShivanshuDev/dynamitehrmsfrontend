import React from "react";

export type SpinnerSize = "xs" | "sm" | "md" | "lg" | "xl";
export type SpinnerColor = "indigo" | "white" | "slate" | "emerald" | "rose" | "rainbow" | "current";

interface LoadingSpinnerProps {
  size?: SpinnerSize;
  color?: SpinnerColor;
  text?: string;
  subtext?: string;
  className?: string;
  fullScreen?: boolean;
  center?: boolean;
  brandCard?: boolean;
}

const sizeClasses: Record<SpinnerSize, string> = {
  xs: "h-3.5 w-3.5 border-2",
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-9 w-9 border-3",
  xl: "h-14 w-14 border-4",
};

const colorClasses: Record<SpinnerColor, string> = {
  indigo: "border-indigo-600 border-t-transparent dark:border-indigo-400 dark:border-t-transparent",
  white: "border-white border-t-transparent",
  slate: "border-slate-500 border-t-transparent dark:border-slate-400 dark:border-t-transparent",
  emerald: "border-emerald-600 border-t-transparent dark:border-emerald-400 dark:border-t-transparent",
  rose: "border-rose-600 border-t-transparent dark:border-rose-400 dark:border-t-transparent",
  rainbow: "border-indigo-500 border-t-pink-500 border-r-cyan-400 border-b-amber-400",
  current: "border-current border-t-transparent",
};

export function LoadingSpinner({
  size = "md",
  color = "indigo",
  text,
  subtext,
  className = "",
  fullScreen = false,
  center = false,
  brandCard = false,
}: LoadingSpinnerProps) {
  // Ultra-Attractive Colorful Brand Card Loader
  if (fullScreen || brandCard || (center && text)) {
    const cardContent = (
      <div className="relative flex flex-col items-center justify-center p-4">
        {/* Ambient Multi-Color Aurora Glows */}
        <div className="pointer-events-none absolute -inset-10 -z-10 flex items-center justify-center overflow-hidden">
          {/* Cyan / Teal Aurora Orb */}
          <div className="animate-loader-aurora-1 absolute -top-12 -left-12 h-72 w-72 rounded-full bg-gradient-to-tr from-cyan-400/35 via-teal-400/25 to-blue-500/20 blur-3xl sm:h-96 sm:w-96 dark:from-cyan-500/30 dark:via-teal-500/20" />
          
          {/* Indigo / Violet Aurora Orb */}
          <div className="animate-loader-aurora-2 absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-indigo-600/35 via-purple-600/30 to-violet-500/25 blur-3xl sm:h-96 sm:w-96 dark:from-indigo-600/40 dark:via-purple-600/30" />
          
          {/* Fuchsia / Rose / Amber Aurora Orb */}
          <div className="animate-loader-aurora-1 absolute -bottom-12 -right-12 h-72 w-72 rounded-full bg-gradient-to-bl from-pink-500/35 via-rose-500/25 to-amber-400/25 blur-3xl sm:h-96 sm:w-96 dark:from-pink-500/30 dark:via-purple-600/25 dark:to-amber-500/20" />
        </div>

        {/* Ambient Light-Gray Luminous Scanning Beam (Moving from Left to Right) */}
        <div className="pointer-events-none absolute inset-y-0 w-72 sm:w-96 -skew-x-12 animate-sweep-screen bg-gradient-to-r from-transparent via-slate-300/40 via-slate-400/30 to-transparent blur-md dark:via-slate-500/20" />

        {/* Floating Card with Multi-Color Rainbow Glowing Border */}
        <div className="animate-loader-float relative w-full max-w-md rounded-[32px] bg-gradient-to-r from-cyan-400 via-indigo-500 via-purple-500 via-pink-500 to-amber-400 p-[2px] shadow-[0_20px_70px_-15px_rgba(99,102,241,0.35)] dark:shadow-[0_25px_80px_-15px_rgba(99,102,241,0.45)]">
          {/* Inner Frosted Glass Card */}
          <div className="relative flex flex-col items-center overflow-hidden rounded-[30px] border border-white/80 bg-white/95 px-8 py-9 text-center backdrop-blur-2xl sm:px-10 sm:py-10 dark:border-white/10 dark:bg-slate-900/95">
            
            {/* Moving Light-Gray Sheen Band across Card (Moving from Left to Right) */}
            <div className="pointer-events-none absolute inset-y-0 w-36 -skew-x-12 animate-sweep-gray bg-gradient-to-r from-transparent via-slate-200/60 via-slate-300/45 to-transparent dark:via-slate-600/30">
              <div className="mx-auto h-full w-[1.5px] bg-gradient-to-b from-transparent via-slate-400/60 to-transparent shadow-[0_0_8px_rgba(148,163,184,0.6)]" />
            </div>

            {/* Subtle Glass Sheen Diagonal Highlight */}
            <div className="pointer-events-none absolute -top-24 -left-24 h-48 w-48 rounded-full bg-gradient-to-br from-white/60 via-white/10 to-transparent blur-xl dark:from-white/15" />

            {/* Dynamic Multi-Ring & Orbiting Satellites Emblem */}
            <div className="relative flex h-24 w-24 items-center justify-center">
              
              {/* Outer Rainbow Gradient Spinning Ring */}
              <div className="animate-loader-orbit absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-400 via-indigo-500 via-purple-500 via-pink-500 to-amber-400 p-[2.5px]">
                <div className="h-full w-full rounded-full bg-white dark:bg-slate-900" />
              </div>

              {/* Orbiting Colorful Satellite 1 (Cyan Glow) */}
              <div className="animate-loader-orbit absolute inset-0">
                <div className="absolute -top-1 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-white bg-cyan-400 shadow-[0_0_12px_#22d3ee] dark:border-slate-900" />
              </div>

              {/* Reverse Dashed Ring with Orbiting Satellite 2 (Pink Glow) & 3 (Amber Glow) */}
              <div className="animate-loader-orbit-reverse absolute inset-2.5 rounded-full border-2 border-dashed border-indigo-300 dark:border-indigo-600/70">
                <div className="absolute -bottom-1 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white bg-pink-500 shadow-[0_0_12px_#ec4899] dark:border-slate-900" />
                <div className="absolute top-1/2 -right-1 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2 border-white bg-amber-400 shadow-[0_0_10px_#f59e0b] dark:border-slate-900" />
              </div>

              {/* Inner 3D Monogram Shield */}
              <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-base font-black text-white shadow-xl shadow-indigo-600/40 ring-2 ring-white/60 dark:ring-white/20">
                <span className="drop-shadow-md">WD</span>
              </div>

              {/* Active Radar Beacon in Emerald */}
              <span className="absolute right-0 bottom-0 flex h-4 w-4">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-80" />
                <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-white bg-emerald-500 shadow-[0_0_8px_#10b981] dark:border-slate-900" />
              </span>
            </div>

            {/* Corporate Badge with Vibrant Gradient & Sparkle */}
            <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-indigo-200/90 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 px-3.5 py-1 shadow-sm dark:border-indigo-800/90 dark:bg-indigo-950/40">
              <span className="text-amber-500 text-xs">✨</span>
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-[11px] font-black tracking-widest text-transparent uppercase dark:from-indigo-400 dark:via-purple-300 dark:to-pink-400">
                WEAR DYNAMITE TECHNOLOGIES
              </span>
            </div>

            {/* Main Action Text */}
            <h3 className="mt-3.5 text-center text-base font-black tracking-tight text-slate-900 sm:text-lg dark:text-white">
              {text || "Verifying session & enterprise workspace..."}
            </h3>

            {/* Subtext info */}
            <p className="mt-1.5 max-w-[310px] text-center text-xs font-medium text-slate-500 dark:text-slate-400">
              {subtext || "Authenticating encrypted credentials on Wear Dynamite gateway"}
            </p>

            {/* Multi-Stop Rainbow Animated Progress Bar */}
            <div className="relative mt-6 flex flex-col items-center">
              {/* Glowing Blur Underlay */}
              <div className="absolute -inset-x-2 -bottom-1 h-3 rounded-full bg-gradient-to-r from-cyan-400 via-indigo-500 via-purple-500 via-pink-500 to-amber-400 opacity-60 blur-sm" />
              
              {/* Progress Track */}
              <div className="relative h-2.5 w-48 overflow-hidden rounded-full bg-slate-100 p-[1.5px] sm:w-60 dark:bg-slate-800">
                <div className="animate-loader-gradient h-full w-full rounded-full bg-gradient-to-r from-cyan-400 via-indigo-500 via-purple-500 via-pink-500 to-amber-400" />
                {/* Shimmer Wave */}
                <div className="animate-loader-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent dark:via-white/40" />
              </div>
            </div>

            {/* Colorful Enterprise Status Micro-Pills */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-cyan-200/80 bg-cyan-50/80 px-2.5 py-0.5 text-[10px] font-bold text-cyan-700 shadow-xs dark:border-cyan-900/60 dark:bg-cyan-950/40 dark:text-cyan-300">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-pulse" />
                ⚡ Fast Gateway
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 shadow-xs dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                🔒 256-Bit SSL
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-purple-200/80 bg-purple-50/80 px-2.5 py-0.5 text-[10px] font-bold text-purple-700 shadow-xs dark:border-purple-900/60 dark:bg-purple-950/40 dark:text-purple-300">
                <span className="h-1.5 w-1.5 rounded-full bg-pink-500 animate-pulse" />
                ✨ Live Sync
              </span>
            </div>

            {/* Moving Light-Gray Radar Wave Bar (Moving from Left to Right) */}
            <div className="mt-5 flex items-center gap-2.5 text-[10px] font-medium text-slate-400 dark:text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-ping" />
              <div className="relative h-1 w-28 overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                <div className="animate-sweep-gray absolute inset-y-0 w-12 rounded-full bg-slate-400/70 dark:bg-slate-300/50" />
              </div>
              <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400">Verifying System</span>
            </div>

          </div>
        </div>
      </div>
    );

    if (fullScreen) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-md">
          {cardContent}
        </div>
      );
    }

    return (
      <div className={`flex w-full items-center justify-center py-12 ${className}`}>
        {cardContent}
      </div>
    );
  }

  // Inline / Small spinner with support for colorful rainbow mode
  const spinnerElement = (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2.5 ${className}`}
    >
      <div
        className={`animate-spin rounded-full ${sizeClasses[size]} ${colorClasses[color]}`}
        style={color === "rainbow" ? {} : { borderTopColor: "transparent" }}
      />
      {text && (
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          {text}
        </span>
      )}
      <span className="sr-only">Loading...</span>
    </div>
  );

  if (center) {
    return (
      <div className="flex w-full items-center justify-center py-8">
        {spinnerElement}
      </div>
    );
  }

  return spinnerElement;
}

