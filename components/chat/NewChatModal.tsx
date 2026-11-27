"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  Search,
  MessageSquare,
  User,
  Building2,
  Mail,
  Hash,
  ShieldCheck,
  Check,
} from "lucide-react";
import { Employee } from "@/types/employee";
import { UserAvatar } from "@/components/common/UserAvatar";
import { chatService } from "@/services/chat.service";

interface NewChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  allEmployees: Employee[];
  currentUserId?: string;
  branchId?: string;
  branchName?: string;
  isGlobal?: boolean;
  onSelectEmployee: (employee: Employee) => void;
}

export function NewChatModal({
  isOpen,
  onClose,
  allEmployees,
  currentUserId,
  branchId,
  branchName,
  isGlobal = false,
  onSelectEmployee,
}: NewChatModalProps) {
  const [search, setSearch] = useState("");

  const searchResults = useMemo(() => {
    return chatService.searchBranchColleagues(
      allEmployees,
      branchId,
      isGlobal,
      search,
      currentUserId
    );
  }, [allEmployees, branchId, isGlobal, search, currentUserId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <MessageSquare size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Start New Direct Chat
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isGlobal
                  ? "Global Scope: All Company Locations"
                  : `Branch Scope: ${branchName || "Assigned Location"}`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40">
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Employee ID (e.g. EMP-1002), Name, or Email..."
              className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white placeholder:text-slate-400 shadow-xs"
            />
          </div>
          <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              Found <strong className="text-indigo-600 dark:text-indigo-400">{searchResults.length}</strong> colleagues
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              Branch ID: {branchId || "All"}
            </span>
          </div>
        </div>

        {/* Results List */}
        <div className="max-h-[50vh] overflow-y-auto divide-y divide-slate-100 p-2 dark:divide-slate-800/60">
          {searchResults.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <User size={32} className="mx-auto mb-2 text-slate-300 dark:text-slate-600" />
              <p className="text-xs font-semibold">No colleagues found matching &quot;{search}&quot;</p>
              <p className="text-[11px] text-slate-400 mt-1">
                Try searching by exact Employee ID, First/Last Name, or Email prefix.
              </p>
            </div>
          ) : (
            searchResults.map((emp) => (
              <button
                key={emp.id}
                type="button"
                onClick={() => {
                  onSelectEmployee(emp);
                  onClose();
                }}
                className="group flex w-full items-center justify-between rounded-2xl p-3 text-left transition hover:bg-indigo-50/60 dark:hover:bg-indigo-950/30"
              >
                <div className="flex items-center gap-3">
                  <UserAvatar
                    name={emp.name}
                    src={emp.avatar}
                    size="md"
                    shape="circle"
                    className="ring-2 ring-indigo-500/20"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                        {emp.name}
                      </span>
                      <span className="font-mono rounded-md bg-slate-100 px-1.5 py-0.2 text-[9.5px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {emp.employeeId}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 text-[10.5px] text-slate-500 dark:text-slate-400">
                      <span>{emp.designation || "Staff"}</span>
                      <span>•</span>
                      <span>{emp.department}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                      {emp.email}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  <span className="rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[10.5px] font-bold text-indigo-700 opacity-0 group-hover:opacity-100 dark:border-indigo-900 dark:bg-indigo-950/80 dark:text-indigo-300 transition">
                    Chat Now &rarr;
                  </span>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 p-4 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <span>Click any colleague to open instant conversation</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
