"use client";

import React, { useState } from "react";
import { X, RotateCcw, ShieldAlert, CheckCircle2, AlertTriangle, Wrench, PackageCheck } from "lucide-react";
import { AssetItem, AssetCondition, AssetStatus } from "@/types/asset";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { UserAvatar } from "@/components/common/UserAvatar";

interface AssetReturnModalProps {
  isOpen: boolean;
  asset: AssetItem | null;
  onConfirmReturn: (
    assetId: string,
    options: {
      condition: AssetCondition;
      destinationStatus: AssetStatus;
      notes: string;
    }
  ) => void;
  onClose: () => void;
}

const CONDITION_OPTIONS: SelectOption[] = [
  { value: "Good", label: "Good Working Order (Clean)", colorDot: "#10b981", badge: "A", badgeColor: "emerald" },
  { value: "New", label: "Pristine / Like New", colorDot: "#3b82f6", badge: "A+", badgeColor: "blue" },
  { value: "Fair", label: "Fair / Normal Wear & Tear", colorDot: "#f59e0b", badge: "B", badgeColor: "amber" },
  { value: "Damaged", label: "Damaged / Hardware Defect", colorDot: "#ef4444", badge: "Defect", badgeColor: "rose" },
];

export function AssetReturnModal({
  isOpen,
  asset,
  onConfirmReturn,
  onClose,
}: AssetReturnModalProps) {
  const [condition, setCondition] = useState<AssetCondition>("Good");
  const [destinationStatus, setDestinationStatus] = useState<AssetStatus>("available");
  const [notes, setNotes] = useState("");
  const [checkAccessories, setCheckAccessories] = useState(true);
  const [checkChassis, setCheckChassis] = useState(true);
  const [checkReset, setCheckReset] = useState(true);

  if (!isOpen || !asset) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmReturn(asset.id, {
      condition,
      destinationStatus,
      notes: notes.trim() || `Returned by ${asset.assignedToEmployeeName}. Standard physical IT check completed.`,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs" />
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <RotateCcw size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Hardware Return & Exit Check-in
              </h3>
              <p className="text-xs text-slate-400">Inspect condition and return device to inventory</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 max-h-[75vh] overflow-y-auto pr-1">
          {/* Target Asset & Returning Custodian */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {asset.assetTag}
              </span>
              <span className="rounded bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {asset.category}
              </span>
            </div>
            <h4 className="mt-1 font-bold text-slate-900 dark:text-white text-sm">{asset.name}</h4>
            <p className="font-mono text-[11px] text-slate-400">SN: {asset.serialNumber}</p>

            {asset.assignedToEmployeeName && (
              <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white p-2.5 dark:border-slate-700 dark:bg-slate-800">
                <UserAvatar name={asset.assignedToEmployeeName} size="sm" shape="circle" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {asset.assignedToEmployeeName}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Assigned on {asset.assignedDate} • {asset.assignedToDepartment || "Corporate Team"}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Condition Assessment */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Return Condition Assessment *
            </label>
            <CustomSelect
              value={condition}
              onChange={(val) => {
                const c = val as AssetCondition;
                setCondition(c);
                if (c === "Damaged") {
                  setDestinationStatus("maintenance");
                }
              }}
              options={CONDITION_OPTIONS}
              className="mt-1.5"
            />
          </div>

          {/* Return Destination */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Destination Post-Return *
            </label>
            <div className="mt-1.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDestinationStatus("available")}
                className={`flex items-center gap-2 rounded-xl border p-2.5 text-left text-xs transition ${
                  destinationStatus === "available"
                    ? "border-emerald-500 bg-emerald-50/50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-200 font-bold"
                    : "border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                <PackageCheck size={16} className="text-emerald-500 shrink-0" />
                <div>
                  <p className="font-semibold">IT Storage Vault</p>
                  <p className="text-[10px] text-slate-400 font-normal">Available for new hires</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDestinationStatus("maintenance")}
                className={`flex items-center gap-2 rounded-xl border p-2.5 text-left text-xs transition ${
                  destinationStatus === "maintenance"
                    ? "border-amber-500 bg-amber-50/50 text-amber-900 dark:border-amber-500 dark:bg-amber-950/40 dark:text-amber-200 font-bold"
                    : "border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                <Wrench size={16} className="text-amber-500 shrink-0" />
                <div>
                  <p className="font-semibold">Maintenance Lab</p>
                  <p className="text-[10px] text-slate-400 font-normal">Sent for diagnostics</p>
                </div>
              </button>
            </div>
          </div>

          {/* IT Return Inspection Checklist */}
          <div className="space-y-2 rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Mandatory IT Check-in Inspection
            </span>
            <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={checkAccessories}
                onChange={(e) => setCheckAccessories(e.target.checked)}
                className="rounded text-indigo-600 focus:ring-indigo-500"
              />
              <span>OEM Power adapter, charging cables, and fobs returned</span>
            </label>
            <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={checkChassis}
                onChange={(e) => setCheckChassis(e.target.checked)}
                className="rounded text-indigo-600 focus:ring-indigo-500"
              />
              <span>Screen, keyboard, hinges, and enclosure inspected</span>
            </label>
            <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={checkReset}
                onChange={(e) => setCheckReset(e.target.checked)}
                className="rounded text-indigo-600 focus:ring-indigo-500"
              />
              <span>Device unenrolled from MDM &amp; sanitized for re-deployment</span>
            </label>
          </div>

          {/* Notes */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Inspection Notes / Service Remarks
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Returned in clean condition, charger verified, wiped and ready for new hire..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Actions */}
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
              className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-700 shadow-md shadow-rose-600/30"
            >
              <RotateCcw size={14} />
              <span>Confirm Return to Inventory</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
