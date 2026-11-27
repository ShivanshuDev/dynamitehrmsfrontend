import React from "react";
import {
  PageHeaderSkeleton,
  LeaveBalanceCardsSkeleton,
  TableSkeleton,
  Skeleton,
} from "@/components/common/LoadingSkeleton";

export default function LeaveLoading() {
  return (
    <div className="space-y-6 pb-12">
      <PageHeaderSkeleton />

      {/* Leave Entitlement Cards */}
      <LeaveBalanceCardsSkeleton />

      {/* Filter Toolbar */}
      <div className="h-12 w-full rounded-2xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 rounded-lg" />
          <Skeleton className="h-6 w-16 rounded-lg" />
          <Skeleton className="h-6 w-16 rounded-lg" />
        </div>
        <Skeleton className="h-4 w-28" />
      </div>

      {/* Approval & History Table */}
      <TableSkeleton rows={6} cols={6} />
    </div>
  );
}
