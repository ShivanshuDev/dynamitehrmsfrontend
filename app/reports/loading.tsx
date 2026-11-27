import React from "react";
import {
  PageHeaderSkeleton,
  StatCardSkeleton,
  TableSkeleton,
  Skeleton,
} from "@/components/common/LoadingSkeleton";

export default function ReportsLoading() {
  return (
    <div className="space-y-6 pb-12">
      <PageHeaderSkeleton />

      {/* Overview Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>

      {/* Category selector */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <Skeleton className="h-8 w-44 rounded-lg" />
        <Skeleton className="h-8 w-44 rounded-lg" />
        <Skeleton className="h-8 w-48 rounded-lg" />
      </div>

      {/* Report Table */}
      <TableSkeleton rows={8} cols={5} />
    </div>
  );
}
