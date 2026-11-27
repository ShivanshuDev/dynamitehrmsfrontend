import React from "react";
import { getStatusBadgeClass } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  const formatted = status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const colorClass = getStatusBadgeClass(status);

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize tracking-wide transition-colors ${colorClass} ${className}`}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {formatted}
    </span>
  );
}
