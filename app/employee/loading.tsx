import React from "react";
import {
  StatCardSkeleton,
  TableSkeleton,
  PageHeaderSkeleton,
  Skeleton,
} from "@/components/common/LoadingSkeleton";

export default function EmployeeLoading() {
  return (
    <div className="space-y-6 pb-12">
      <PageHeaderSkeleton />

      {/* 4 Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>

      {/* Filter toolbar placeholder */}
      <div className="h-14 w-full rounded-2xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4">
        <Skeleton className="h-8 flex-1 rounded-xl" />
        <Skeleton className="h-8 w-32 rounded-xl" />
        <Skeleton className="h-8 w-32 rounded-xl" />
      </div>

      {/* Employee Table Skeleton */}
      <TableSkeleton rows={8} cols={6} />
    </div>
  );
}
