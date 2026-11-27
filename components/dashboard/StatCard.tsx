"use client";

import React from "react";
import { ArrowDownRight, ArrowUpRight, LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  percentage: number;
  increase?: boolean;
  subtext?: string;
  onClick?: () => void;
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  color,
  percentage,
  increase = true,
  subtext = "vs last month",
  onClick,
}: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 ${
        onClick ? "cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-500" : ""
      }`}
    >
      <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-10 pointer-events-none ${color}`} />

      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {value}
          </h2>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-xs transition-transform duration-200 group-hover:scale-105 ${color}`}
        >
          <Icon size={20} />
        </div>
      </div>

      <div className="mt-4 flex items-center text-xs">
        <span
          className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-semibold text-[11px] ${
            increase
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
              : "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400"
          }`}
        >
          {increase ? (
            <ArrowUpRight size={13} className="stroke-[2.5]" />
          ) : (
            <ArrowDownRight size={13} className="stroke-[2.5]" />
          )}
          <span>{increase ? `+${percentage}%` : `-${percentage}%`}</span>
        </span>
        <span className="ml-2 text-[11px] text-slate-400 dark:text-slate-500">{subtext}</span>
      </div>
    </div>
  );
}