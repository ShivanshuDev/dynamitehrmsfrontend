"use client";

import React, { useState } from "react";
import {
  X,
  Laptop,
  Monitor,
  Smartphone,
  KeyRound,
  Headphones,
  CheckCircle2,
  Clock,
  Calendar,
  ShieldCheck,
  ShieldAlert,
  IndianRupee,
  MapPin,
  Building2,
  Cpu,
  UserCheck,
  Printer,
  Download,
  RotateCcw,
  Pencil,
  Copy,
  Check,
  Sparkles,
  Barcode,
} from "lucide-react";
import { AssetItem, AssetCategory } from "@/types/asset";
import { assetService } from "@/services/asset.service";
import { downloadAssetTagPdf } from "@/lib/pdf/generateAssetTagPdf";
import { formatCurrency } from "@/lib/utils";
import { UserAvatar } from "@/components/common/UserAvatar";
import toast from "react-hot-toast";

interface AssetDetailModalProps {
  isOpen: boolean;
  asset: AssetItem | null;
  onAllocate?: (asset: AssetItem) => void;
  onReturn?: (asset: AssetItem) => void;
  onEdit?: (asset: AssetItem) => void;
  onPrintTag?: (asset: AssetItem) => void;
  onClose: () => void;
}

export function getCategoryIcon(category: AssetCategory) {
  switch (category) {
    case "Laptop / Workstation":
      return <Laptop size={20} className="text-indigo-500" />;
    case "Monitor & Display":
      return <Monitor size={20} className="text-sky-500" />;
    case "Mobile / Test Device":
      return <Smartphone size={20} className="text-violet-500" />;
    case "Security Access Fob":
      return <KeyRound size={20} className="text-amber-500" />;
    case "Peripheral & Accessories":
      return <Headphones size={20} className="text-emerald-500" />;
    default:
      return <Sparkles size={20} className="text-pink-500" />;
  }
}

export function AssetDetailModal({
  isOpen,
  asset,
  onAllocate,
  onReturn,
  onEdit,
  onPrintTag,
  onClose,
}: AssetDetailModalProps) {
  const [copiedSerial, setCopiedSerial] = useState(false);
  const [copiedTag, setCopiedTag] = useState(false);

  if (!isOpen || !asset) return null;

  const depreciation = assetService.calculateDepreciation(asset);

  const handleCopySerial = () => {
    navigator.clipboard.writeText(asset.serialNumber);
    setCopiedSerial(true);
    toast.success("Serial number copied to clipboard!");
    setTimeout(() => setCopiedSerial(false), 2000);
  };

  const handleCopyTag = () => {
    navigator.clipboard.writeText(asset.assetTag);
    setCopiedTag(true);
    toast.success(`Asset Tag ${asset.assetTag} copied!`);
    setTimeout(() => setCopiedTag(false), 2000);
  };

  // Warranty calculation
  const warrantyDaysLeft = asset.warrantyExpiry
    ? Math.round(
        (new Date(asset.warrantyExpiry).getTime() - new Date().getTime()) /
          (1000 * 3600 * 24)
      )
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs" />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 shadow-inner dark:bg-indigo-950/60">
              {getCategoryIcon(asset.category)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-black text-indigo-600 dark:text-indigo-400">
                  {asset.assetTag}
                </span>
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                    asset.status === "allocated"
                      ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                      : asset.status === "available"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                      : asset.status === "maintenance"
                      ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400"
                      : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {asset.status === "allocated"
                    ? "In Active Custody"
                    : asset.status === "available"
                    ? "Available in IT Vault"
                    : asset.status}
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  Condition: {asset.condition}
                </span>
              </div>
              <h3 className="mt-1 text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
                {asset.name}
              </h3>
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
        <div className="mt-4 space-y-4 max-h-[70vh] overflow-y-auto pr-1">
          {/* Quick Identifier Pill Banner */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-slate-800 dark:bg-slate-800/40">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Model</span>
              <p className="font-semibold text-slate-800 dark:text-slate-200 text-xs truncate mt-0.5">
                {asset.model || "Standard"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Serial No</span>
                <button
                  type="button"
                  onClick={handleCopySerial}
                  className="text-slate-400 hover:text-indigo-600"
                  title="Copy Serial Number"
                >
                  {copiedSerial ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                </button>
              </div>
              <p className="font-mono font-bold text-slate-900 dark:text-white text-xs truncate mt-0.5">
                {asset.serialNumber}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-slate-800 dark:bg-slate-800/40">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Branch Custody</span>
              <p className="font-semibold text-emerald-600 dark:text-emerald-400 text-xs truncate mt-0.5">
                {asset.branchName || "Bangalore Global Tech HQ"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5 dark:border-slate-800 dark:bg-slate-800/40">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Room / Bay / Floor</span>
              <p className="font-semibold text-slate-800 dark:text-slate-200 text-xs truncate mt-0.5">
                {asset.roomOrBay || asset.location || "General Vault"}
              </p>
            </div>
          </div>

          {/* Preventive Maintenance & Calibration (if present) */}
          {asset.calibrationSchedule && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-300 flex items-center justify-between">
              <div>
                <span className="font-bold block text-[11px] uppercase tracking-wider text-amber-400">
                  Preventive Maintenance / Calibration:
                </span>
                <span className="mt-0.5 block">{asset.calibrationSchedule}</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold">
                ISO / NABL Compliance
              </span>
            </div>
          )}

          {/* Technical Specifications */}
          {asset.specs && (
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Cpu size={14} className="text-indigo-500" />
                <span>Technical Specifications</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200 font-mono">
                {asset.specs}
              </p>
            </div>
          )}

          {/* Active Custody Dossier */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-700">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <UserCheck size={14} className="text-indigo-500" />
                <span>Active Digital Custody</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">CHAIN OF CUSTODY</span>
            </div>

            {asset.assignedToEmployeeName ? (
              <div className="mt-3 flex items-center gap-3">
                <UserAvatar name={asset.assignedToEmployeeName} size="md" shape="circle" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                      {asset.assignedToEmployeeName}
                    </h4>
                    {asset.assignedToEmployeeId && (
                      <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {asset.assignedToEmployeeId}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {asset.assignedToDepartment || "Corporate Team"} • Handover on {asset.assignedDate}
                  </p>
                  {asset.assignedToEmail && (
                    <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-mono mt-0.5">
                      {asset.assignedToEmail}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50/70 p-3 text-xs text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                <div>
                  <p className="font-bold">Hardware is Unallocated &amp; Ready in IT Vault</p>
                  <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400 font-normal">
                    Available for immediate assignment during employee onboarding or hardware replacement.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Financial & Depreciation Matrix */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-800/60">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-700">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <IndianRupee size={14} className="text-amber-500" />
                <span>Financial &amp; Depreciation Matrix</span>
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                3-Year IT Straight-Line
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Procurement Cost
                </span>
                <p className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-white">
                  {formatCurrency(asset.purchaseCost)}
                </p>
                <p className="text-[10px] text-slate-400">Invoice: {asset.purchaseDate}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Current Book Value
                </span>
                <p className="mt-0.5 font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(depreciation.currentBookValue)}
                </p>
                <p className="text-[10px] text-slate-400">Fleet Valuation</p>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Depreciation
                </span>
                <p className="mt-0.5 font-mono text-base font-bold text-amber-600 dark:text-amber-400">
                  {depreciation.depreciationRatePercent}%
                </p>
                <p className="text-[10px] text-slate-400">{formatCurrency(depreciation.depreciatedAmount)} written down</p>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Warranty Status
                </span>
                <p className="mt-0.5 font-semibold text-xs text-slate-900 dark:text-white">
                  {asset.warrantyExpiry || "N/A"}
                </p>
                {warrantyDaysLeft !== null ? (
                  <span
                    className={`inline-block rounded px-1.5 py-0.2 text-[9px] font-bold ${
                      warrantyDaysLeft > 90
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        : warrantyDaysLeft > 0
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                        : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                    }`}
                  >
                    {warrantyDaysLeft > 0 ? `${warrantyDaysLeft}d remaining` : "Expired"}
                  </span>
                ) : null}
              </div>
            </div>

            {/* Depreciation Progress Bar */}
            <div className="mt-3">
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>Depreciation Runway ({depreciation.ageInMonths} / 36 Months)</span>
                <span>{depreciation.depreciationRatePercent}%</span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500"
                  style={{ width: `${Math.min(100, depreciation.depreciationRatePercent)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Notes & Security Policies */}
          {asset.notes && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
              <span className="font-bold text-slate-700 dark:text-slate-200">Inventory Remarks: </span>
              {asset.notes}
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onPrintTag) onPrintTag(asset);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              <Printer size={14} />
              <span>Print Barcode Label</span>
            </button>

            <button
              type="button"
              onClick={() => {
                downloadAssetTagPdf(asset, "Dynamite Technologies");
                toast.success("Thermal Label PDF downloaded!");
              }}
              className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 transition"
              title="Download 3.5x2 Thermal Sticker PDF"
            >
              <Download size={14} />
              <span>Download PDF</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {asset.status === "available" && onAllocate && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAllocate(asset);
                }}
                className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/30"
              >
                <UserCheck size={14} />
                <span>Allocate to Employee</span>
              </button>
            )}

            {asset.status === "allocated" && onReturn && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReturn(asset);
                }}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                <RotateCcw size={14} />
                <span>Check-in / Return</span>
              </button>
            )}

            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(asset);
                }}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                <Pencil size={13} />
                <span>Edit Record</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
