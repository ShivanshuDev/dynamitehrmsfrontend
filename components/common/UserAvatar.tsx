"use client";

import React, { useState, useEffect } from "react";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "custom";
export type AvatarShape = "rounded" | "circle";

export interface UserAvatarProps {
  name?: string | null;
  src?: string | null;
  size?: AvatarSize;
  shape?: AvatarShape;
  className?: string;
  textClassName?: string;
  showStatus?: boolean;
  status?: "online" | "offline" | "busy";
  title?: string;
}

// Helper: Deterministic gradient based on string name
export function getAvatarGradient(name: string): string {
  const gradients = [
    "from-indigo-600 to-violet-600 ring-indigo-500/20",
    "from-emerald-600 to-teal-600 ring-emerald-500/20",
    "from-violet-600 to-fuchsia-600 ring-violet-500/20",
    "from-amber-500 to-orange-600 ring-amber-500/20",
    "from-rose-500 to-pink-600 ring-rose-500/20",
    "from-cyan-600 to-blue-600 ring-cyan-500/20",
    "from-blue-600 to-indigo-700 ring-blue-500/20",
  ];
  let hash = 0;
  const str = (name || "User").trim();
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return gradients[Math.abs(hash) % gradients.length];
}

const sizeClasses: Record<Exclude<AvatarSize, "custom">, { container: string; text: string }> = {
  xs: { container: "h-6 w-6", text: "text-[10px]" },
  sm: { container: "h-8 w-8", text: "text-xs" },
  md: { container: "h-9 w-9", text: "text-xs" },
  lg: { container: "h-11 w-11", text: "text-sm" },
  xl: { container: "h-14 w-14", text: "text-lg" },
  "2xl": { container: "h-24 w-24 sm:h-28 sm:w-28", text: "text-3xl sm:text-4xl" },
};

export function UserAvatar({
  name = "User",
  src,
  size = "md",
  shape = "rounded",
  className = "",
  textClassName = "",
  showStatus = false,
  status = "online",
  title,
}: UserAvatarProps) {
  const [hasError, setHasError] = useState(false);

  // Reset error state whenever src changes
  useEffect(() => {
    setHasError(false);
  }, [src]);

  const cleanName = (name || "User").trim();
  // Guaranteed first letter of the name in Capital
  const initial = cleanName.charAt(0).toUpperCase() || "U";
  const gradientClass = getAvatarGradient(cleanName);

  const roundedClass = shape === "circle" ? "rounded-full" : "rounded-xl";
  const sizeConfig = size !== "custom" ? sizeClasses[size] : { container: "", text: "text-sm" };

  // Filter out known broken placeholder patterns
  const isInvalidUrl =
    !src ||
    src.trim() === "" ||
    src.includes("photo-1534528741775") ||
    src.includes("photo-1507003211169-0a1dd7228f2d") ||
    src.includes("ui-avatars.com");

  const canShowImage = !isInvalidUrl && !hasError;

  return (
    <div
      className={`relative inline-flex shrink-0 select-none items-center justify-center ${roundedClass} ${sizeConfig.container} ${className}`}
      title={title || cleanName}
    >
      {canShowImage ? (
        <img
          src={src!}
          alt={cleanName}
          onError={() => setHasError(true)}
          className={`h-full w-full object-cover ${roundedClass}`}
        />
      ) : (
        <div
          className={`flex h-full w-full items-center justify-center bg-gradient-to-tr ${gradientClass} font-black text-white shadow-xs ${roundedClass}`}
        >
          <span className={`leading-none select-none ${sizeConfig.text} ${textClassName}`}>
            {initial}
          </span>
        </div>
      )}

      {/* Optional live status indicator */}
      {showStatus && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
            status === "online"
              ? "bg-emerald-500"
              : status === "busy"
              ? "bg-amber-500"
              : "bg-slate-400"
          }`}
        />
      )}
    </div>
  );
}

export default UserAvatar;
