"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Download,
  Building,
  Laptop,
  CreditCard,
  UserCheck,
  FileText,
  Award,
  Layers,
  CheckSquare,
  Square,
  AlertCircle,
  Eye,
} from "lucide-react";
import { ExitCase, ClearanceStatus } from "@/types/offboarding";
import { downloadRelievingLetter } from "@/lib/pdf/generateRelievingLetterPdf";
import { companyService } from "@/services/company.service";
import { assetService } from "@/services/asset.service";
import { offboardingService } from "@/services/offboarding.service";
import { AssetItem } from "@/types/asset";
import { CompanyProfile } from "@/types/company";
import toast from "react-hot-toast";

interface ClearanceModalProps {
  isOpen: boolean;
  exitCase: ExitCase | null;
  onClearanceChange: (id: string, dept: "it" | "finance" | "hr", status: ClearanceStatus) => void;
  onMarkRelieved: (id: string, notes?: string) => void;
  onPreviewLetter?: (item: ExitCase) => void;
  onClose: () => void;
}

export function ClearanceModal({
  isOpen,
  exitCase,
  onClearanceChange,
  onMarkRelieved,
  onPreviewLetter,
  onClose,
}: ClearanceModalProps) {
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [assignedAssets, setAssignedAssets] = useState<AssetItem[]>([]);
  const [isDownloading, setIsDownloading] = useState(false);

  // Local checklist states for reactive toggles
  const [itChecklist, setItChecklist] = useState({
    hardwareReturned: false,
    emailSuspended: false,
    cloudRevoked: false,
    securityKeyReturned: false,
  });

  const [financeChecklist, setFinanceChecklist] = useState({
    creditCardReturned: false,
    expensesReconciled: false,
    loansCleared: false,
    taxDeclarationSubmitted: false,
  });

  const [hrChecklist, setHrChecklist] = useState({
    idBadgeSurrendered: false,
    exitInterviewDone: false,
    ktSignedOff: false,
    ndaAcknowledged: false,
  });

  useEffect(() => {
    if (isOpen && exitCase) {
      companyService.getCurrentCompany().then((res) => {
        if (res) setCompany(res);
      });

      // Cross-reference hardware assets assigned to this employee
      try {
        const assets = assetService.getRawAssets().filter(
          (a) => a.assignedToEmployeeId === exitCase.employeeId
        );
        setAssignedAssets(assets);
      } catch {
        setAssignedAssets([]);
      }

      // Initialize checklists
      setItChecklist({
        hardwareReturned: exitCase.itChecklist?.hardwareReturned ?? exitCase.itClearance === "approved",
        emailSuspended: exitCase.itChecklist?.emailSuspended ?? exitCase.itClearance === "approved",
        cloudRevoked: exitCase.itChecklist?.cloudRevoked ?? exitCase.itClearance === "approved",
        securityKeyReturned: exitCase.itChecklist?.securityKeyReturned ?? exitCase.itClearance === "approved",
      });

      setFinanceChecklist({
        creditCardReturned: exitCase.financeChecklist?.creditCardReturned ?? exitCase.financeClearance === "approved",
        expensesReconciled: exitCase.financeChecklist?.expensesReconciled ?? exitCase.financeClearance === "approved",
        loansCleared: exitCase.financeChecklist?.loansCleared ?? true,
        taxDeclarationSubmitted: exitCase.financeChecklist?.taxDeclarationSubmitted ?? exitCase.financeClearance === "approved",
      });

      setHrChecklist({
        idBadgeSurrendered: exitCase.hrChecklist?.idBadgeSurrendered ?? exitCase.hrClearance === "approved",
        exitInterviewDone: exitCase.hrChecklist?.exitInterviewDone ?? exitCase.hrClearance === "approved",
        ktSignedOff: exitCase.hrChecklist?.ktSignedOff ?? exitCase.hrClearance === "approved",
        ndaAcknowledged: exitCase.hrChecklist?.ndaAcknowledged ?? true,
      });
    }
  }, [isOpen, exitCase]);

  if (!isOpen || !exitCase) return null;

  const isAllApproved =
    exitCase.itClearance === "approved" &&
    exitCase.financeClearance === "approved" &&
    exitCase.hrClearance === "approved";

  const handleDownloadPdf = () => {
    setIsDownloading(true);
    try {
      downloadRelievingLetter(exitCase, company);
      toast.success("Downloaded Relieving Letter PDF");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleToggleChecklist = (
    dept: "it" | "finance" | "hr",
    field: string,
    currentValue: boolean
  ) => {
    const newValue = !currentValue;
    if (dept === "it") {
      setItChecklist((prev) => ({ ...prev, [field]: newValue }));
    } else if (dept === "finance") {
      setFinanceChecklist((prev) => ({ ...prev, [field]: newValue }));
    } else if (dept === "hr") {
      setHrChecklist((prev) => ({ ...prev, [field]: newValue }));
    }

    offboardingService.updateChecklistItem(exitCase.id, dept, field, newValue);
    toast.success(`Checklist item updated!`, { id: "check-toast" });
  };

  const getStatusBadge = (status: ClearanceStatus) => {
    if (status === "approved") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
          <CheckCircle2 size={12} /> Approved
        </span>
      );
    }
    if (status === "rejected") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-bold text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
          <AlertTriangle size={12} /> Flagged
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
        <Clock size={12} /> Pending NOC
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs" />
      <div className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <ShieldCheck size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Multi-Department NOC Clearance Matrix
                </h3>
                <span className="rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 font-mono text-[11px] font-bold">
                  {exitCase.id}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Itemized hardware return, finance reconciliation &amp; HR exit certification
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

        {/* Scrollable Content */}
        <div className="mt-4 space-y-4 overflow-y-auto pr-1 flex-1 text-xs">
          {/* Employee Summary Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                  {exitCase.employeeId}
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {exitCase.employeeName}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {exitCase.designation} • {exitCase.department}
                </p>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Settlement (FnF)</span>
                <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                  ₹{exitCase.fnfAmount.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5 border-t border-slate-200/80 pt-3 dark:border-slate-800 text-[11px]">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Resignation:</span>{" "}
                <strong className="text-slate-800 dark:text-slate-200">{exitCase.resignationDate}</strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Last Day (LWD):</span>{" "}
                <strong className="text-slate-800 dark:text-slate-200">{exitCase.lastWorkingDay}</strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Branch:</span>{" "}
                <strong className="text-slate-800 dark:text-slate-200">{exitCase.branchName || "HQ Hub"}</strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Phase:</span>{" "}
                <strong className="capitalize text-indigo-600 dark:text-indigo-400">
                  {exitCase.status.replace(/_/g, " ")}
                </strong>
              </div>
            </div>
          </div>

          {/* Assigned Hardware Assets Cross-Reference */}
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/40 p-3.5 dark:border-indigo-900/60 dark:bg-indigo-950/20">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
                <Laptop size={14} className="text-indigo-500" />
                Assigned Enterprise Hardware in Custody ({assignedAssets.length})
              </span>
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400">
                Asset Registry Cross-Check
              </span>
            </div>

            {assignedAssets.length === 0 ? (
              <div className="text-[11px] text-slate-500 dark:text-slate-400 py-1 flex items-center gap-2">
                <CheckCircle2 size={13} className="text-emerald-500" />
                <span>No company hardware assets currently checked out to this employee.</span>
              </div>
            ) : (
              <div className="space-y-1.5">
                {assignedAssets.map((asset) => (
                  <div
                    key={asset.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-white border border-indigo-100 dark:bg-slate-900 dark:border-slate-800 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">{asset.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono ml-2">[{asset.assetTag}]</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 font-semibold">
                      Must Be Surrendered for IT Clearance
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Department NOC Itemized Clearance Cards */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Department Clearance Checklists
            </h4>

            {/* 1. IT Clearance Card */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Laptop size={16} className="text-indigo-600 dark:text-indigo-400" />
                  <span className="font-bold text-slate-900 dark:text-white">Information Technology NOC</span>
                  {getStatusBadge(exitCase.itClearance)}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onClearanceChange(exitCase.id, "it", "approved")}
                    className={`rounded-lg px-2.5 py-1 font-semibold text-xs transition cursor-pointer ${
                      exitCase.itClearance === "approved"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300"
                    }`}
                  >
                    Approve IT NOC
                  </button>
                  <button
                    type="button"
                    onClick={() => onClearanceChange(exitCase.id, "it", "pending")}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition cursor-pointer"
                  >
                    Pending
                  </button>
                  <button
                    type="button"
                    onClick={() => onClearanceChange(exitCase.id, "it", "rejected")}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 font-semibold text-xs text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60 transition cursor-pointer"
                  >
                    Flag
                  </button>
                </div>
              </div>

              {/* Itemized Checkboxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <label
                  onClick={() => handleToggleChecklist("it", "hardwareReturned", itChecklist.hardwareReturned)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition select-none cursor-pointer ${
                    itChecklist.hardwareReturned
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={itChecklist.hardwareReturned}
                    onChange={() => {}}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-0 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <span className="font-medium">Company Laptop &amp; Accessories Returned</span>
                </label>

                <label
                  onClick={() => handleToggleChecklist("it", "emailSuspended", itChecklist.emailSuspended)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition select-none cursor-pointer ${
                    itChecklist.emailSuspended
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={itChecklist.emailSuspended}
                    onChange={() => {}}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-0 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <span className="font-medium">Corporate Google Workspace Suspended</span>
                </label>

                <label
                  onClick={() => handleToggleChecklist("it", "cloudRevoked", itChecklist.cloudRevoked)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition select-none cursor-pointer ${
                    itChecklist.cloudRevoked
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={itChecklist.cloudRevoked}
                    onChange={() => {}}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-0 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <span className="font-medium">GitHub, AWS &amp; Cloud IAM Keys Revoked</span>
                </label>

                <label
                  onClick={() => handleToggleChecklist("it", "securityKeyReturned", itChecklist.securityKeyReturned)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition select-none cursor-pointer ${
                    itChecklist.securityKeyReturned
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={itChecklist.securityKeyReturned}
                    onChange={() => {}}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-0 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <span className="font-medium">YubiKey &amp; Security Token Surrendered</span>
                </label>
              </div>
            </div>

            {/* 2. Finance Clearance Card */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <CreditCard size={16} className="text-emerald-600 dark:text-emerald-400" />
                  <span className="font-bold text-slate-900 dark:text-white">Finance &amp; Accounts NOC</span>
                  {getStatusBadge(exitCase.financeClearance)}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onClearanceChange(exitCase.id, "finance", "approved")}
                    className={`rounded-lg px-2.5 py-1 font-semibold text-xs transition cursor-pointer ${
                      exitCase.financeClearance === "approved"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300"
                    }`}
                  >
                    Approve Finance NOC
                  </button>
                  <button
                    type="button"
                    onClick={() => onClearanceChange(exitCase.id, "finance", "pending")}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition cursor-pointer"
                  >
                    Pending
                  </button>
                  <button
                    type="button"
                    onClick={() => onClearanceChange(exitCase.id, "finance", "rejected")}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 font-semibold text-xs text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60 transition cursor-pointer"
                  >
                    Flag
                  </button>
                </div>
              </div>

              {/* Itemized Checkboxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <label
                  onClick={() => handleToggleChecklist("finance", "creditCardReturned", financeChecklist.creditCardReturned)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition select-none cursor-pointer ${
                    financeChecklist.creditCardReturned
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={financeChecklist.creditCardReturned}
                    onChange={() => {}}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-0 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <span className="font-medium">Corporate Credit Card Returned</span>
                </label>

                <label
                  onClick={() => handleToggleChecklist("finance", "expensesReconciled", financeChecklist.expensesReconciled)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition select-none cursor-pointer ${
                    financeChecklist.expensesReconciled
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={financeChecklist.expensesReconciled}
                    onChange={() => {}}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-0 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <span className="font-medium">Expense Reports Audited &amp; Reconciled</span>
                </label>

                <label
                  onClick={() => handleToggleChecklist("finance", "loansCleared", financeChecklist.loansCleared)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition select-none cursor-pointer ${
                    financeChecklist.loansCleared
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={financeChecklist.loansCleared}
                    onChange={() => {}}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-0 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <span className="font-medium">Salary Advances &amp; Company Loans Cleared</span>
                </label>

                <label
                  onClick={() => handleToggleChecklist("finance", "taxDeclarationSubmitted", financeChecklist.taxDeclarationSubmitted)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition select-none cursor-pointer ${
                    financeChecklist.taxDeclarationSubmitted
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={financeChecklist.taxDeclarationSubmitted}
                    onChange={() => {}}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-0 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <span className="font-medium">Tax Proofs &amp; Form 16 Exit Filing Complete</span>
                </label>
              </div>
            </div>

            {/* 3. HR Clearance Card */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <UserCheck size={16} className="text-purple-600 dark:text-purple-400" />
                  <span className="font-bold text-slate-900 dark:text-white">People Operations &amp; HR NOC</span>
                  {getStatusBadge(exitCase.hrClearance)}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onClearanceChange(exitCase.id, "hr", "approved")}
                    className={`rounded-lg px-2.5 py-1 font-semibold text-xs transition cursor-pointer ${
                      exitCase.hrClearance === "approved"
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300"
                    }`}
                  >
                    Approve HR NOC
                  </button>
                  <button
                    type="button"
                    onClick={() => onClearanceChange(exitCase.id, "hr", "pending")}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition cursor-pointer"
                  >
                    Pending
                  </button>
                  <button
                    type="button"
                    onClick={() => onClearanceChange(exitCase.id, "hr", "rejected")}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 font-semibold text-xs text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60 transition cursor-pointer"
                  >
                    Flag
                  </button>
                </div>
              </div>

              {/* Itemized Checkboxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <label
                  onClick={() => handleToggleChecklist("hr", "idBadgeSurrendered", hrChecklist.idBadgeSurrendered)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition select-none cursor-pointer ${
                    hrChecklist.idBadgeSurrendered
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={hrChecklist.idBadgeSurrendered}
                    onChange={() => {}}
                    className="h-4 w-4 rounded border-slate-300 text-purple-600 focus:ring-0 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <span className="font-medium">ID Card &amp; Office Access Badge Returned</span>
                </label>

                <label
                  onClick={() => handleToggleChecklist("hr", "exitInterviewDone", hrChecklist.exitInterviewDone)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition select-none cursor-pointer ${
                    hrChecklist.exitInterviewDone
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={hrChecklist.exitInterviewDone}
                    onChange={() => {}}
                    className="h-4 w-4 rounded border-slate-300 text-purple-600 focus:ring-0 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <span className="font-medium">Exit Interview Questionnaire Completed</span>
                </label>

                <label
                  onClick={() => handleToggleChecklist("hr", "ktSignedOff", hrChecklist.ktSignedOff)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition select-none cursor-pointer ${
                    hrChecklist.ktSignedOff
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={hrChecklist.ktSignedOff}
                    onChange={() => {}}
                    className="h-4 w-4 rounded border-slate-300 text-purple-600 focus:ring-0 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <span className="font-medium">Knowledge Transfer (KT) Sign-off Documented</span>
                </label>

                <label
                  onClick={() => handleToggleChecklist("hr", "ndaAcknowledged", hrChecklist.ndaAcknowledged)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition select-none cursor-pointer ${
                    hrChecklist.ndaAcknowledged
                      ? "border-emerald-200 bg-emerald-50/50 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200"
                      : "border-slate-200/80 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={hrChecklist.ndaAcknowledged}
                    onChange={() => {}}
                    className="h-4 w-4 rounded border-slate-300 text-purple-600 focus:ring-0 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <span className="font-medium">Non-Disclosure (NDA) &amp; IP Rights Acknowledged</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (onPreviewLetter) {
                  onPreviewLetter(exitCase);
                } else {
                  handleDownloadPdf();
                }
              }}
              className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300 transition cursor-pointer"
            >
              <Eye size={14} />
              Preview Relieving Letter
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isDownloading}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Download Relieving Letter PDF"
            >
              <Download size={14} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Close
            </button>
            {exitCase.status !== "relieved" && (
              <button
                type="button"
                onClick={() => {
                  onMarkRelieved(exitCase.id, "Full and final settlement disbursed. NOC complete across all departments.");
                  onClose();
                }}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition cursor-pointer ${
                  isAllApproved
                    ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30"
                    : "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/30"
                }`}
              >
                <Award size={14} />
                {isAllApproved ? "Relieve Employee & Issue Certificate" : "Finalize & Relieve"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

