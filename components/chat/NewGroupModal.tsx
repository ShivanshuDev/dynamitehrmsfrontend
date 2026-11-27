"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  Users,
  Search,
  Check,
  Building2,
  Plus,
} from "lucide-react";
import { Employee } from "@/types/employee";
import { UserAvatar } from "@/components/common/UserAvatar";
import { chatService } from "@/services/chat.service";
import toast from "react-hot-toast";

interface NewGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  allEmployees: Employee[];
  currentUserId?: string;
  branchId?: string;
  branchName?: string;
  isGlobal?: boolean;
  onCreateGroup: (name: string, description: string, selectedEmployees: Employee[]) => void;
}

export function NewGroupModal({
  isOpen,
  onClose,
  allEmployees,
  currentUserId,
  branchId,
  branchName,
  isGlobal = false,
  onCreateGroup,
}: NewGroupModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const branchColleagues = useMemo(() => {
    return chatService.searchBranchColleagues(
      allEmployees,
      branchId,
      isGlobal,
      search,
      currentUserId
    );
  }, [allEmployees, branchId, isGlobal, search, currentUserId]);

  if (!isOpen) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a group name");
      return;
    }
    if (selectedIds.length === 0) {
      toast.error("Please select at least 1 colleague for the group");
      return;
    }

    const selectedEmployees = allEmployees.filter((e) => selectedIds.includes(e.id));
    onCreateGroup(name.trim(), description.trim(), selectedEmployees);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 dark:bg-purple-950/70 dark:text-purple-400">
              <Users size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Create Branch Group
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {branchName || "Current Branch"}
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

        <form onSubmit={handleCreate}>
          {/* Inputs */}
          <div className="p-5 space-y-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Group Channel Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Bangalore Tech & Architecture, HR Support Hub..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                Purpose / Description (Optional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is this channel for?"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {/* Member Selection Search */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Select Branch Members ({selectedIds.length} chosen)
              </span>
              <span className="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">
                {branchName || "Branch"}
              </span>
            </div>
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search colleagues to add by ID, Name, or Email..."
                className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-purple-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Member Checklist */}
          <div className="max-h-[35vh] overflow-y-auto divide-y divide-slate-100 p-2 dark:divide-slate-800/60">
            {branchColleagues.length === 0 ? (
              <p className="p-5 text-center text-xs text-slate-400">No colleagues found</p>
            ) : (
              branchColleagues.map((emp) => {
                const isSelected = selectedIds.includes(emp.id);
                return (
                  <div
                    key={emp.id}
                    onClick={() => toggleSelect(emp.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl p-2.5 transition ${
                      isSelected
                        ? "bg-purple-50/70 dark:bg-purple-950/30"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <UserAvatar name={emp.name} src={emp.avatar} size="sm" shape="circle" />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {emp.name}
                          </span>
                          <span className="font-mono text-[9px] text-slate-400">
                            {emp.employeeId}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          {emp.designation || "Staff"} • {emp.department}
                        </span>
                      </div>
                    </div>

                    <div
                      className={`flex h-5 w-5 items-center justify-center rounded-lg border transition ${
                        isSelected
                          ? "border-purple-600 bg-purple-600 text-white"
                          : "border-slate-300 dark:border-slate-700"
                      }`}
                    >
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-slate-100 p-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim() || selectedIds.length === 0}
              className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-purple-600/30 transition hover:bg-purple-700 disabled:opacity-50"
            >
              <Plus size={14} />
              <span>Create Channel ({selectedIds.length + 1} members)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
