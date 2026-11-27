"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  IndianRupee,
  Calculator,
  CheckCircle2,
  Clock,
  AlertCircle,
  Building2,
  FileCheck2,
  CreditCard,
  Send,
} from "lucide-react";
import { ExitCase, FnfBreakdown } from "@/types/offboarding";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

interface FnFModalProps {
  isOpen: boolean;
  exitCase: ExitCase | null;
  onUpdateFnf: (id: string, breakdown: Partial<FnfBreakdown>) => void;
  onDisburseFnf: (id: string, paymentReference: string) => void;
  onClose: () => void;
}

export function FnFModal({
  isOpen,
  exitCase,
  onUpdateFnf,
  onDisburseFnf,
  onClose,
}: FnFModalProps) {
  const [baseSalary, setBaseSalary] = useState("65000");
  const [leaveDays, setLeaveDays] = useState("8");
  const [leaveEncashment, setLeaveEncashment] = useState("17500");
  const [gratuity, setGratuity] = useState("0");
  const [bonus, setBonus] = useState("10000");
  const [noticeBuyout, setNoticeBuyout] = useState("0");
  const [assetDamage, setAssetDamage] = useState("0");
  const [taxDeduction, setTaxDeduction] = useState("5000");
  const [paymentReference, setPaymentReference] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<"pending" | "approved" | "disbursed">("pending");

  useEffect(() => {
    if (isOpen && exitCase) {
      const fb = exitCase.fnfBreakdown;
      if (fb) {
        setBaseSalary(String(fb.baseSalary || 65000));
        setLeaveDays(String(fb.leaveEncashmentDays || 0));
        setLeaveEncashment(String(fb.leaveEncashmentAmount || 0));
        setGratuity(String(fb.gratuityAmount || 0));
        setBonus(String(fb.bonusOrIncentive || 0));
        setNoticeBuyout(String(fb.noticeBuyoutDeduction || 0));
        setAssetDamage(String(fb.assetDamageDeduction || 0));
        setTaxDeduction(String(fb.taxDeduction || 0));
        setPaymentStatus(fb.paymentStatus || "pending");
        setPaymentReference(fb.paymentReference || "");
      } else {
        const est = exitCase.fnfAmount || 75000;
        setBaseSalary(String(est));
        setLeaveDays("6");
        setLeaveEncashment(String(Math.round(est * 0.2)));
        setGratuity("0");
        setBonus("0");
        setNoticeBuyout("0");
        setAssetDamage("0");
        setTaxDeduction(String(Math.round(est * 0.1)));
        setPaymentStatus("pending");
        setPaymentReference("");
      }
    }
  }, [isOpen, exitCase]);

  if (!isOpen || !exitCase) return null;

  const totalEarnings =
    (Number(baseSalary) || 0) +
    (Number(leaveEncashment) || 0) +
    (Number(gratuity) || 0) +
    (Number(bonus) || 0);

  const totalDeductions =
    (Number(noticeBuyout) || 0) +
    (Number(assetDamage) || 0) +
    (Number(taxDeduction) || 0);

  const netPayable = Math.max(0, totalEarnings - totalDeductions);

  const handleSaveCalculation = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateFnf(exitCase.id, {
      baseSalary: Number(baseSalary) || 0,
      leaveEncashmentDays: Number(leaveDays) || 0,
      leaveEncashmentAmount: Number(leaveEncashment) || 0,
      gratuityAmount: Number(gratuity) || 0,
      bonusOrIncentive: Number(bonus) || 0,
      noticeBuyoutDeduction: Number(noticeBuyout) || 0,
      assetDamageDeduction: Number(assetDamage) || 0,
      taxDeduction: Number(taxDeduction) || 0,
      paymentStatus: paymentStatus,
    });
    toast.success("FnF settlement calculation updated!");
  };

  const handleDisbursePayment = () => {
    if (!paymentReference.trim()) {
      toast.error("Please enter bank transaction reference (UTR / IMPS) number");
      return;
    }
    onDisburseFnf(exitCase.id, paymentReference.trim());
    toast.success(`FnF settlement of ₹${netPayable.toLocaleString("en-IN")} marked as Disbursed!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs" />
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <IndianRupee size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Full &amp; Final (FnF) Settlement Hub
                </h3>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {exitCase.employeeId}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Prorated salary, earned leave encashment, statutory gratuity, and reconciliation
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="mt-4 flex-1 overflow-y-auto pr-1 space-y-4 text-xs">
          {/* Employee Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40 flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                {exitCase.employeeId}
              </span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">{exitCase.employeeName}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">{exitCase.designation} • {exitCase.department}</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">Net Payable</span>
              <p className="text-lg font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                ₹{netPayable.toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveCalculation} className="space-y-4">
            {/* Earnings Breakdown */}
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-4 dark:border-emerald-950/70 dark:bg-emerald-950/20 space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 block">
                1. Earnings &amp; Entitlements (+)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Prorated Final Month Base Salary (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={baseSalary}
                    onChange={(e) => setBaseSalary(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Leave Encashment Days &amp; Amount (₹)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      placeholder="Days"
                      value={leaveDays}
                      onChange={(e) => {
                        const days = Number(e.target.value) || 0;
                        setLeaveDays(e.target.value);
                        setLeaveEncashment(String(Math.round((Number(baseSalary) / 30) * days)));
                      }}
                      className="w-20 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                    />
                    <input
                      type="number"
                      min="0"
                      value={leaveEncashment}
                      onChange={(e) => setLeaveEncashment(e.target.value)}
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Statutory Gratuity (₹) (Tenure &gt; 5 Yrs)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={gratuity}
                    onChange={(e) => setGratuity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Performance Bonus / Pending Reimbursement (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={bonus}
                    onChange={(e) => setBonus(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="text-right text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                Gross Entitlements: ₹{totalEarnings.toLocaleString("en-IN")}
              </div>
            </div>

            {/* Deductions Breakdown */}
            <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4 dark:border-rose-950/70 dark:bg-rose-950/20 space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-800 dark:text-rose-400 block">
                2. Deductions &amp; Recoveries (-)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Notice Buyout Deduction (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={noticeBuyout}
                    onChange={(e) => setNoticeBuyout(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Asset Damage / Loss (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={assetDamage}
                    onChange={(e) => setAssetDamage(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Tax &amp; TDS Deductions (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={taxDeduction}
                    onChange={(e) => setTaxDeduction(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="text-right text-[11px] font-bold text-rose-700 dark:text-rose-400">
                Total Deductions: ₹{totalDeductions.toLocaleString("en-IN")}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="submit"
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 font-bold text-xs text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              >
                Save Calculations
              </button>
            </div>
          </form>

          {/* Bank Disbursal Action Card */}
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/20">
            <div className="flex items-center justify-between mb-3">
              <span className="font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
                <CreditCard size={15} />
                Bank Transfer &amp; Disbursal Execution
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                paymentStatus === "disbursed"
                  ? "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800/50"
                  : "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800/50"
              }`}>
                Status: {paymentStatus.toUpperCase()}
              </span>
            </div>

            {paymentStatus === "disbursed" ? (
              <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between">
                <div>
                  <p className="font-bold">Settlement Disbursed via Bank Transfer</p>
                  <p className="font-mono text-[11px] mt-0.5">Reference UTR: {paymentReference || "UTR-VERIFIED-99182"}</p>
                </div>
                <CheckCircle2 size={24} className="text-emerald-500" />
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Bank Transaction / NEFT / RTGS Reference Number (UTR) *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. UTR-HDFC-2026112800192"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    className="w-full rounded-xl border border-indigo-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 dark:border-indigo-900/60 dark:bg-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Action will notify accounts &amp; update payroll audit trail.
                  </span>
                  <button
                    type="button"
                    onClick={handleDisbursePayment}
                    className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white shadow-md shadow-emerald-600/30 hover:bg-emerald-500 transition cursor-pointer"
                  >
                    <CheckCircle2 size={15} />
                    Confirm Bank Disbursal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
