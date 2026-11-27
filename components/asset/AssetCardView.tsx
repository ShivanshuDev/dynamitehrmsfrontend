"use client";

import React, { useState } from "react";
import {
  Laptop,
  Monitor,
  Smartphone,
  KeyRound,
  Headphones,
  Sparkles,
  RotateCcw,
  UserCheck,
  Eye,
  Printer,
  Download,
  Pencil,
  Trash2,
  Copy,
  Check,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import { AssetItem, AssetCategory } from "@/types/asset";
import { formatCurrency } from "@/lib/utils";
import { UserAvatar } from "@/components/common/UserAvatar";
import { downloadAssetTagPdf } from "@/lib/pdf/generateAssetTagPdf";
import toast from "react-hot-toast";

interface AssetCardViewProps {
  assets: AssetItem[];
  onSelectAsset: (asset: AssetItem) => void;
  onAllocate: (asset: AssetItem) => void;
  onReturn: (asset: AssetItem) => void;
  onEdit: (asset: AssetItem) => void;
  onPrintTag: (asset: AssetItem) => void;
  onDelete: (assetId: string) => void;
}

function getCategoryIcon(category: AssetCategory) {
  switch (category) {
    case "Laptop / Workstation":
      return <Laptop size={17} className="text-indigo-500" />;
    case "Monitor & Display":
      return <Monitor size={17} className="text-sky-500" />;
    case "Mobile / Test Device":
      return <Smartphone size={17} className="text-violet-500" />;
    case "Security Access Fob":
      return <KeyRound size={17} className="text-amber-500" />;
    case "Peripheral & Accessories":
      return <Headphones size={17} className="text-emerald-500" />;
    default:
      return <Sparkles size={17} className="text-pink-500" />;
  }
}

export function AssetCardView({
  assets,
  onSelectAsset,
  onAllocate,
  onReturn,
  onEdit,
  onPrintTag,
  onDelete,
}: AssetCardViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopySerial = (id: string, sn: string) => {
    navigator.clipboard.writeText(sn);
    setCopiedId(id);
    toast.success("Serial number copied!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (assets.length === 0) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <p className="text-base font-bold text-slate-800 dark:text-slate-200">No hardware assets match the selected criteria</p>
        <p className="text-xs text-slate-400 mt-1">Try modifying your search or clearing status/category filters.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {assets.map((asset) => (
        <div
          key={asset.id}
          className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400/80 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500/50"
        >
          {/* Card Top: Category Icon, Asset Tag & Status Badge */}
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                  {getCategoryIcon(asset.category)}
                </div>
                <div>
                  <span className="font-mono text-xs font-black text-indigo-600 dark:text-indigo-400">
                    {asset.assetTag}
                  </span>
                  <p className="text-[10px] text-slate-400 truncate max-w-[120px]">{asset.category}</p>
                </div>
              </div>

              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                  asset.status === "allocated"
                    ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
                    : asset.status === "available"
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400"
                    : asset.status === "maintenance"
                    ? "bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400"
                    : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {asset.status === "allocated"
                  ? "In Use"
                  : asset.status === "available"
                  ? "Available"
                  : asset.status}
              </span>
            </div>

            {/* Device Name & Specs */}
            <div
              className="mt-3 cursor-pointer"
              onClick={() => onSelectAsset(asset)}
              title="Click to view Hardware Passport"
            >
              <h4 className="font-extrabold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400 text-sm line-clamp-1 transition-colors">
                {asset.name}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {asset.model || "Standard Model"}
              </p>
            </div>

            {/* Serial Number & Location */}
            <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[10px] uppercase text-slate-400 font-bold">SN:</span>
                <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                  {asset.serialNumber}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopySerial(asset.id, asset.serialNumber)}
                className="text-slate-400 hover:text-indigo-600 transition"
                title="Copy Serial Number"
              >
                {copiedId === asset.id ? (
                  <Check size={13} className="text-emerald-500" />
                ) : (
                  <Copy size={13} />
                )}
              </button>
            </div>

            {/* Custodian Section */}
            <div className="mt-3.5 border-t border-slate-100 pt-3 dark:border-slate-800">
              {asset.assignedToEmployeeName ? (
                <div className="flex items-center gap-2.5">
                  <UserAvatar name={asset.assignedToEmployeeName} size="sm" shape="circle" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {asset.assignedToEmployeeName}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {asset.assignedToDepartment || "Corporate Team"} • Since {asset.assignedDate}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50/60 px-2.5 py-1 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                  <span className="text-[11px] font-bold">Available in IT Storage Vault</span>
                </div>
              )}
            </div>
          </div>

          {/* Card Footer: Financial Value & Action Buttons */}
          <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Value</span>
                <p className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                  {formatCurrency(asset.purchaseCost)}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1">
                {asset.status === "available" ? (
                  <button
                    type="button"
                    onClick={() => onAllocate(asset)}
                    className="flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs shadow-indigo-600/30 hover:bg-indigo-700 transition"
                  >
                    <UserCheck size={13} />
                    <span>Allocate</span>
                  </button>
                ) : asset.status === "allocated" ? (
                  <button
                    type="button"
                    onClick={() => onReturn(asset)}
                    className="flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 transition"
                    title="Return / Check-In Asset"
                  >
                    <RotateCcw size={12} />
                    <span>Return</span>
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => onSelectAsset(asset)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition"
                  title="View Hardware Passport"
                >
                  <Eye size={14} />
                </button>

                <button
                  type="button"
                  onClick={() => onPrintTag(asset)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition"
                  title="Print Thermal Barcode Tag"
                >
                  <Printer size={14} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    downloadAssetTagPdf(asset, "Dynamite Technologies");
                    toast.success("Thermal Label PDF downloaded!");
                  }}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800 dark:hover:text-indigo-400 transition"
                  title="Download Thermal Label PDF"
                >
                  <Download size={14} />
                </button>

                <button
                  type="button"
                  onClick={() => onEdit(asset)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition"
                  title="Edit Asset Record"
                >
                  <Pencil size={13} />
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(asset.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 transition"
                  title="Decommission / Delete"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
