"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, CalendarDays, Loader2 } from "lucide-react";
import { LeaveType, ApplyLeaveDTO } from "@/types/leave";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";

const ApplyLeaveSchema = z
  .object({
    leaveType: z.enum(["casual", "sick", "earned", "compensatory", "maternity", "paternity"]),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    reason: z.string().min(5, "Please provide a detailed reason (at least 5 characters)"),
  })
  .refine(
    (data) => new Date(data.endDate) >= new Date(data.startDate),
    {
      message: "End date must be on or after start date",
      path: ["endDate"],
    }
  );

type ApplyLeaveFormData = z.infer<typeof ApplyLeaveSchema>;

interface ApplyLeaveModalProps {
  isOpen: boolean;
  isLoading: boolean;
  onSubmit: (dto: ApplyLeaveDTO) => Promise<void>;
  onClose: () => void;
}

const LEAVE_TYPE_OPTIONS: SelectOption[] = [
  { value: "casual", label: "Casual Leave (9 Days Available)", colorDot: "#3b82f6", badge: "9 Days", badgeColor: "blue" },
  { value: "sick", label: "Sick Leave (8 Days Available)", colorDot: "#f59e0b", badge: "8 Days", badgeColor: "amber" },
  { value: "earned", label: "Privilege / Earned Leave (13 Days Available)", colorDot: "#10b981", badge: "13 Days", badgeColor: "emerald" },
  { value: "compensatory", label: "Compensatory Off (3 Days Available)", colorDot: "#8b5cf6", badge: "3 Days", badgeColor: "purple" },
];

export function ApplyLeaveModal({
  isOpen,
  isLoading,
  onSubmit,
  onClose,
}: ApplyLeaveModalProps) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ApplyLeaveFormData>({
    resolver: zodResolver(ApplyLeaveSchema),
    defaultValues: {
      leaveType: "casual",
      startDate: "2026-11-21",
      endDate: "2026-11-21",
      reason: "",
    },
  });

  if (!isOpen) return null;

  const startDate = watch("startDate");
  const endDate = watch("endDate");

  let calculatedDays = 1;
  if (startDate && endDate) {
    const s = new Date(startDate);
    const e = new Date(endDate);
    if (!isNaN(s.getTime()) && !isNaN(e.getTime()) && e >= s) {
      calculatedDays = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    }
  }

  const handleFormSubmit = async (data: ApplyLeaveFormData) => {
    await onSubmit(data);
    reset();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" />

      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <CalendarDays size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Request Time Off
              </h3>
              <p className="text-xs text-slate-400">Submit leave application for manager approval</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
              Leave Category *
            </label>
            <CustomSelect
              value={watch("leaveType")}
              onChange={(val) => setValue("leaveType", val as any)}
              options={LEAVE_TYPE_OPTIONS}
              placeholder="Select leave category..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                From Date *
              </label>
              <input
                {...register("startDate")}
                type="date"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
              {errors.startDate && <p className="mt-1 text-xs text-rose-500">{errors.startDate.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                To Date *
              </label>
              <input
                {...register("endDate")}
                type="date"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
              {errors.endDate && <p className="mt-1 text-xs text-rose-500">{errors.endDate.message}</p>}
            </div>
          </div>

          {/* Days summary pill */}
          <div className="rounded-xl bg-indigo-50 p-3 text-xs font-bold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300">
            Total Duration: {calculatedDays} Day{calculatedDays > 1 ? "s" : ""}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Reason / Justification *
            </label>
            <textarea
              {...register("reason")}
              rows={3}
              placeholder="State the purpose of your time off request..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
            />
            {errors.reason && <p className="mt-1 text-xs text-rose-500">{errors.reason.message}</p>}
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-700 disabled:opacity-60"
            >
              {isLoading && <Loader2 size={14} className="animate-spin" />}
              <span>Submit Request</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
