import React from "react";
import {
  StatCardSkeleton,
  ChartSkeleton,
  TableSkeleton,
  Skeleton,
} from "@/components/common/LoadingSkeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-6 pb-10">
      {/* Welcome Banner Skeleton */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-7 w-32 rounded-full" />
      </div>

      {/* 4 Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>

      {/* Quick Actions placeholder */}
      <div className="h-14 w-full rounded-2xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-8 flex-1 rounded-xl" />
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        <ChartSkeleton title="Headcount Growth" height="h-[240px]" />
        <ChartSkeleton title="Attendance Breakdown" height="h-[240px]" />
      </div>

      {/* Department Breakdown */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartSkeleton title="Department Allocation" height="h-[240px]" />
        </div>
        <div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        </div>
      </div>

      {/* Recent items */}
      <div className="grid gap-5 lg:grid-cols-2">
        <TableSkeleton rows={4} cols={3} />
        <TableSkeleton rows={4} cols={3} />
      </div>
    </div>
  );
}
