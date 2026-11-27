import React from "react";
import {
  PageHeaderSkeleton,
  CardGridSkeleton,
  Skeleton,
} from "@/components/common/LoadingSkeleton";

export default function DepartmentLoading() {
  return (
    <div className="space-y-6 pb-12">
      <PageHeaderSkeleton />

      {/* Search Toolbar */}
      <div className="h-14 w-full rounded-2xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-3">
        <Skeleton className="h-8 flex-1 rounded-xl" />
      </div>

      {/* Grid of Department Cards */}
      <CardGridSkeleton count={6} />
    </div>
  );
}
