"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Zap } from "lucide-react";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { CursorPageInfo } from "@/lib/pagination/cursorPagination";

const PAGE_SIZE_OPTIONS: SelectOption[] = [
  { value: "8", label: "8 / batch" },
  { value: "15", label: "15 / batch" },
  { value: "25", label: "25 / batch" },
  { value: "50", label: "50 / batch" },
];

interface CursorPaginationProps {
  pageInfo: CursorPageInfo;
  onNext: (cursor: string) => void;
  onPrev: (cursor: string) => void;
  onLimitChange?: (limit: number) => void;
  isLoading?: boolean;
}

export function CursorPagination({
  pageInfo,
  onNext,
  onPrev,
  onLimitChange,
  isLoading = false,
}: CursorPaginationProps) {
  const { hasNextPage, hasPrevPage, startCursor, endCursor, totalCount, limit } = pageInfo;

  return (
    <div className="flex flex-col items-center justify-between gap-4 py-4 sm:flex-row">
      <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
          <Zap size={13} className="text-indigo-600 dark:text-indigo-400" />
          <span>Cursor Mode</span>
        </div>
        <span>
          Streaming <strong className="text-slate-800 dark:text-slate-200">{limit}</strong> items per window{" "}
          (total indexed: <strong className="text-slate-800 dark:text-slate-200">{totalCount}</strong>)
        </span>
        {onLimitChange && (
          <div className="ml-1 w-32">
            <CustomSelect
              value={String(limit)}
              onChange={(val) => onLimitChange(Number(val))}
              options={PAGE_SIZE_OPTIONS}
              size="sm"
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => startCursor && onPrev(startCursor)}
          disabled={!hasPrevPage || isLoading || !startCursor}
          className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <ChevronLeft size={15} />
          <span>Previous</span>
        </button>

        <span className="px-2 text-xs font-medium text-slate-400">
          {isLoading ? (
            <span className="animate-pulse">Loading...</span>
          ) : (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-mono font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {startCursor ? `idx:${startCursor.slice(0, 6)}...` : "head"}
            </span>
          )}
        </span>

        <button
          type="button"
          onClick={() => endCursor && onNext(endCursor)}
          disabled={!hasNextPage || isLoading || !endCursor}
          className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <span>Next</span>
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
