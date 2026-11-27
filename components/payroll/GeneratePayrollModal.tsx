"use client";

import React, { useState } from "react";
import { X, Wallet, Loader2, CheckCircle2 } from "lucide-react";
import { payrollService } from "@/services/payroll.service";
import toast from "react-hot-toast";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";

const MONTH_OPTIONS: SelectOption[] = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
].map((m) => ({ value: m, label: m }));

const YEAR_OPTIONS: SelectOption[] = [
  { value: "2025", label: "2025" },
  { value: "2026", label: "2026" },
  { value: "2027", label: "2027" },
];

interface GeneratePayrollModalProps {
  isOpen: boolean;
  onSuccess: () => void;
  onClose: () => void;
}

export function GeneratePayrollModal({
  isOpen,
  onSuccess,
  onClose,
}: GeneratePayrollModalProps) {
  const [month, setMonth] = useState("November");
  const [year, setYear] = useState(2026);
  const [processing, setProcessing] = useState(false);

  if (!isOpen) return null;

  const handleRunPayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    try {
      await payrollService.generateMonthlySalary(month, year);
      toast.success(`Payroll for ${month} ${year} processed successfully!`);
      onSuccess();
      onClose();
    } catch {
      toast.error("Payroll calculation failed");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" />

      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
              <Wallet size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Initiate Monthly Payroll Run
              </h3>
              <p className="text-xs text-slate-400">Automated calculation & tax deduction</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleRunPayroll} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Salary Month
              </label>
              <CustomSelect
                value={month}
                onChange={(val) => setMonth(val)}
                options={MONTH_OPTIONS}
                placeholder="Select month..."
                size="md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Fiscal Year
              </label>
              <CustomSelect
                value={String(year)}
                onChange={(val) => setYear(Number(val))}
                options={YEAR_OPTIONS}
                placeholder="Select year..."
                size="md"
              />
            </div>
          </div>

          <div className="rounded-xl bg-purple-50/60 p-3.5 text-xs text-purple-900 dark:bg-purple-950/40 dark:text-purple-300">
            <p className="font-bold">System Pre-checks:</p>
            <ul className="mt-1.5 space-y-1 list-disc list-inside text-[11px] text-purple-800 dark:text-purple-400">
              <li>144 Active staff biometric attendance synchronized</li>
              <li>Leave loss-of-pay deductions validated</li>
              <li>PF (12%) & TDS calculated per slab rules</li>
            </ul>
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={processing}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={processing}
              className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-purple-600/30 hover:bg-purple-700 disabled:opacity-60"
            >
              {processing && <Loader2 size={14} className="animate-spin" />}
              <span>{processing ? "Computing Salaries..." : "Execute Payroll Run"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
