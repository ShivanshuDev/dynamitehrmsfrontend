"use client";

import React, { useState } from "react";
import {
  X,
  Pencil,
  Clock,
  CheckCircle2,
  AlertTriangle,
  User,
  Building2,
  ShieldAlert,
  Save,
} from "lucide-react";
import { AttendanceRecord, AttendanceStatus } from "@/types/attendance";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { UserAvatar } from "@/components/common/UserAvatar";
import toast from "react-hot-toast";

interface ManualOverrideModalProps {
  isOpen: boolean;
  record: AttendanceRecord | null;
  onClose: () => void;
  onSaveOverride: (updatedRecord: AttendanceRecord) => void;
}

const STATUS_OPTIONS: SelectOption[] = [
  { value: "present", label: "Present (Full Day)", colorDot: "#10b981", badge: "Present", badgeColor: "emerald" },
  { value: "late", label: "Late Arrival", colorDot: "#f59e0b", badge: "Late", badgeColor: "amber" },
  { value: "half_day", label: "Half Day Shift", colorDot: "#8b5cf6", badge: "Half Day", badgeColor: "purple" },
  { value: "on_leave", label: "On Leave", colorDot: "#3b82f6", badge: "Leave", badgeColor: "blue" },
  { value: "absent", label: "Absent (Unplanned)", colorDot: "#f43f5e", badge: "Absent", badgeColor: "rose" },
];

const WORK_MODE_OPTIONS: SelectOption[] = [
  { value: "WFO", label: "Office Work (WFO)", badge: "Office", badgeColor: "indigo" },
  { value: "WFH", label: "Work From Home (Remote)", badge: "Remote", badgeColor: "blue" },
  { value: "On-Duty", label: "Client Visit / On-Duty", badge: "Onsite", badgeColor: "amber" },
];

export function ManualOverrideModal({
  isOpen,
  record,
  onClose,
  onSaveOverride,
}: ManualOverrideModalProps) {
  if (!isOpen || !record) return null;

  const [checkIn, setCheckIn] = useState(record.checkInFormatted || "09:00 AM");
  const [checkOut, setCheckOut] = useState(
    record.checkOutFormatted && !record.checkOutFormatted.includes("Active")
      ? record.checkOutFormatted
      : "06:30 PM"
  );
  const [status, setStatus] = useState<AttendanceStatus>(record.status);
  const [workMode, setWorkMode] = useState<string>(record.workMode || "WFO");
  const [notes, setNotes] = useState(record.notes || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const updated: AttendanceRecord = {
      ...record,
      checkInFormatted: checkIn,
      checkOutFormatted: checkOut,
      status,
      workMode,
      notes: notes.trim() ? notes.trim() : "Manually regularized by HR Supervisor",
      workingHours: 8.5,
      workingHoursFormatted: "8.5 hrs",
    };

    onSaveOverride(updated);
    toast.success(`Updated punch timestamps for ${record.employeeName}!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 p-5 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
              <Pencil size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Manual Punch Override
                </h3>
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                  Supervisor Audit
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Authorized correction of biometric clock-in / out timestamps
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {/* Employee Badge Snapshot */}
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <UserAvatar name={record.employeeName} size="md" shape="circle" />
            <div>
              <h4 className="font-extrabold text-slate-900 dark:text-white">
                {record.employeeName}
              </h4>
              <p className="font-mono text-[10.5px] text-slate-400">
                {record.internalEmployeeId || record.employeeId} • {record.department}
              </p>
            </div>
          </div>

          {/* Timestamps */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                Punch In Timestamp *
              </label>
              <input
                type="text"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                placeholder="e.g. 08:45 AM"
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono text-slate-900 outline-none transition focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                Punch Out Timestamp *
              </label>
              <input
                type="text"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                placeholder="e.g. 06:20 PM"
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono text-slate-900 outline-none transition focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Status & Work Mode */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                Attendance Status *
              </label>
              <CustomSelect
                value={status}
                onChange={(val) => setStatus(val as AttendanceStatus)}
                options={STATUS_OPTIONS}
                placeholder="Select status..."
                size="sm"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
                Work Mode *
              </label>
              <CustomSelect
                value={workMode}
                onChange={(val) => setWorkMode(val)}
                options={WORK_MODE_OPTIONS}
                placeholder="Select mode..."
                size="sm"
              />
            </div>
          </div>

          {/* Override Reason */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1">
              Audit Justification / Override Reason *
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Biometric sensor thumbprint mismatch at Main Gate, verified with team manager..."
              required
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-900 outline-none transition focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white placeholder:text-slate-400"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-xl bg-amber-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-amber-600/30 hover:bg-amber-700 transition"
            >
              <Save size={13} />
              <span>Apply Punch Override</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
