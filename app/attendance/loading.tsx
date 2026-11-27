import React from "react";
import {
  PageHeaderSkeleton,
  StatCardSkeleton,
  TableSkeleton,
  Skeleton,
} from "@/components/common/LoadingSkeleton";

export default function AttendanceLoading() {
  return (
    <div className="space-y-6 pb-12">
      <PageHeaderSkeleton />

      {/* Hero Clock Widget Skeleton */}
      <div className="h-44 w-full rounded-3xl border border-slate-200/80 bg-slate-900 p-6 flex flex-col justify-between">
        <div className="space-y-2">
          <Skeleton className="h-4 w-32 bg-slate-800" />
          <Skeleton className="h-10 w-48 bg-slate-800" />
        </div>
        <div className="flex justify-between items-center">
          <Skeleton className="h-4 w-64 bg-slate-800" />
          <Skeleton className="h-10 w-36 rounded-2xl bg-slate-800" />
        </div>
      </div>

      {/* 4 Attendance Stat Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>

      {/* Search and Table */}
      <TableSkeleton rows={7} cols={6} />
    </div>
  );
}
