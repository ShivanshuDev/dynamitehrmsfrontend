"use client";

import React, { useState, useEffect } from "react";
import { X, Award, Target, Calendar } from "lucide-react";
import { OkrObjective, OkrScope, OkrStatus } from "@/types/performance";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { useAuth } from "@/providers/AuthProvider";

const SCOPE_OPTIONS: SelectOption[] = [
  { value: "company", label: "Company-Wide Strategic", badge: "Org", badgeColor: "purple" },
  { value: "department", label: "Department Functional", badge: "Team", badgeColor: "indigo" },
  { value: "individual", label: "Individual Contributor", badge: "IC", badgeColor: "blue" },
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: "on_track", label: "On Track", description: "Pacing well towards target", colorDot: "#10b981", badge: "Good", badgeColor: "emerald" },
  { value: "at_risk", label: "At Risk", description: "Needs immediate attention", colorDot: "#f59e0b", badge: "Warning", badgeColor: "amber" },
  { value: "behind", label: "Behind Schedule", description: "Intervention required", colorDot: "#f43f5e", badge: "Critical", badgeColor: "rose" },
  { value: "completed", label: "Completed / Achieved", description: "Successfully delivered", colorDot: "#6366f1", badge: "Done", badgeColor: "indigo" },
];

interface OkrModalProps {
  isOpen: boolean;
  okr: OkrObjective | null;
  onSave: (okr: Partial<OkrObjective>) => void;
  onClose: () => void;
}

export function OkrModal({ isOpen, okr, onSave, onClose }: OkrModalProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scope, setScope] = useState<OkrScope>("department");
  const [department, setDepartment] = useState(() => user?.department || "Operations");
  const [ownerName, setOwnerName] = useState(() => user?.name || "Team Lead");
  const [progress, setProgress] = useState(50);
  const [status, setStatus] = useState<OkrStatus>("on_track");
  const [dueDate, setDueDate] = useState("2026-12-31");
  const [quarter, setQuarter] = useState("Q4 2026");

  useEffect(() => {
    if (okr) {
      setTitle(okr.title);
      setDescription(okr.description);
      setScope(okr.scope);
      setDepartment(okr.department || user?.department || "Operations");
      setOwnerName(okr.ownerName || user?.name || "Team Lead");
      setProgress(okr.progress);
      setStatus(okr.status);
      setDueDate(okr.dueDate);
      setQuarter(okr.quarter);
    } else {
      setTitle("");
      setDescription("");
      setScope("department");
      setDepartment(user?.department || "Operations");
      setOwnerName(user?.name || "Team Lead");
      setProgress(50);
      setStatus("on_track");
      setDueDate("2026-12-31");
      setQuarter("Q4 2026");
    }
  }, [okr, user]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      id: okr?.id,
      title,
      description,
      scope,
      department,
      ownerName,
      progress: Number(progress),
      status,
      dueDate,
      quarter,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
              <Target size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {okr ? "Edit Objective & Key Result" : "Establish New OKR"}
              </h3>
              <p className="text-xs text-slate-400">Align corporate and departmental performance targets</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 max-h-[75vh] overflow-y-auto pr-1">
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Objective Goal Statement *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Expand Core Platform Throughput by 40%"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block mb-1">
                Alignment Scope
              </label>
              <CustomSelect
                value={scope}
                onChange={(val) => setScope(val as OkrScope)}
                options={SCOPE_OPTIONS}
                placeholder="Select scope..."
                size="md"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Quarter / Cycle
              </label>
              <input
                type="text"
                value={quarter}
                onChange={(e) => setQuarter(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Goal Owner
              </label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Target Deadline
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {/* Progress Slider */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Execution Progress
              </label>
              <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 font-mono">
                {progress}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-600 cursor-pointer"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block mb-1">
              Trajectory Health Status
            </label>
            <CustomSelect
              value={status}
              onChange={(val) => setStatus(val as OkrStatus)}
              options={STATUS_OPTIONS}
              placeholder="Select status..."
              size="md"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Key Results Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="State the measurable outcomes, milestones, and metrics required to achieve this objective..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/30"
            >
              {okr ? "Update Objective" : "Save Objective"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
