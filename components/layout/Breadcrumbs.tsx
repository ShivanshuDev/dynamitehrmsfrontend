"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  return (
    <nav className="hidden items-center gap-2 text-xs font-medium text-slate-500 sm:flex dark:text-slate-400">
      <Link
        href="/dashboard"
        className="flex items-center gap-1 transition hover:text-indigo-600 dark:hover:text-indigo-400"
      >
        <Home size={14} />
        <span>Home</span>
      </Link>

      {segments.map((segment, index) => {
        const href = `/${segments.slice(0, index + 1).join("/")}`;
        const isLast = index === segments.length - 1;
        const formatted = segment
          .replace(/-/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());

        return (
          <React.Fragment key={href}>
            <ChevronRight size={12} className="text-slate-400" />
            {isLast ? (
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {formatted}
              </span>
            ) : (
              <Link
                href={href}
                className="transition hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                {formatted}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
