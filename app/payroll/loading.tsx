import React from "react";
import {
  PageHeaderSkeleton,
  StatCardSkeleton,
  TableSkeleton,
  Skeleton,
} from "@/components/common/LoadingSkeleton";

export default function PayrollLoading() {
  return (
    <div className="space-y-6 pb-12">
      <PageHeaderSkeleton />

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>

      {/* Search Toolbar */}
      <div className="h-14 w-full rounded-2xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-3">
        <Skeleton className="h-8 flex-1 rounded-xl" />
      </div>

      {/* Ledger Table */}
      <TableSkeleton rows={7} cols={6} />
    </div>
  );
}
