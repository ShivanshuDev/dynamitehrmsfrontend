"use client";

import React, { useMemo, useState } from "react";
import {
  X,
  Printer,
  Download,
  Copy,
  Check,
  Shield,
  FileCheck2,
  Sparkles,
} from "lucide-react";
import { AssetItem } from "@/types/asset";
import {
  getCode39BarSequence,
  generateQrMatrix,
  downloadAssetTagPdf,
} from "@/lib/pdf/generateAssetTagPdf";
import toast from "react-hot-toast";

interface AssetPrintTagModalProps {
  isOpen: boolean;
  asset: AssetItem | null;
  onClose: () => void;
}

export function AssetPrintTagModal({ isOpen, asset, onClose }: AssetPrintTagModalProps) {
  const [copied, setCopied] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  // Generate real Code 39 Barcode sequence
  const barcodeSequence = useMemo(() => {
    if (!asset) return [];
    return getCode39BarSequence(asset.assetTag);
  }, [asset]);

  // Generate real QR Code matrix
  const qrMatrix = useMemo(() => {
    if (!asset) return [];
    return generateQrMatrix(asset.assetTag);
  }, [asset]);

  if (!isOpen || !asset) return null;

  const handleCopyTag = () => {
    navigator.clipboard.writeText(asset.assetTag);
    setCopied(true);
    toast.success(`Asset Tag ${asset.assetTag} copied!`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPdf = () => {
    try {
      setIsDownloadingPdf(true);
      downloadAssetTagPdf(asset, "Dynamite Technologies");
      toast.success("Thermal Label PDF downloaded!");
    } catch (err) {
      console.error("PDF generation failed:", err);
      toast.error("Failed to generate PDF. Please try printing directly.");
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Calculate barcode SVG layout
  const totalBarcodeUnits = barcodeSequence.reduce((acc, bar) => acc + bar.width, 0);

  return (
    <>
      {/* Isolated Print Stylesheet to guarantee only the white thermal label is printed */}
      <style jsx global>{`
        @media print {
          /* Hide everything on the page */
          body * {
            visibility: hidden !important;
          }
          /* Make only the thermal label visible */
          #thermal-asset-sticker,
          #thermal-asset-sticker * {
            visibility: visible !important;
          }
          #thermal-asset-sticker {
            position: fixed !important;
            left: 50% !important;
            top: 50% !important;
            transform: translate(-50%, -50%) !important;
            width: 3.5in !important;
            max-width: 3.5in !important;
            margin: 0 !important;
            padding: 14px !important;
            background: #ffffff !important;
            color: #000000 !important;
            border: 2px solid #000000 !important;
            border-radius: 8px !important;
            box-shadow: none !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: 3.5in 2.2in;
            margin: 0;
          }
        }
      `}</style>

      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs" />
        <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <FileCheck2 size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Physical Barcode &amp; Asset Tag
                </h3>
                <p className="text-xs text-slate-400">
                  Thermal label for physical equipment tracking &amp; barcode scanning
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

          {/* Thermal Sticker Label Container */}
          <div className="mt-5 rounded-2xl border-2 border-dashed border-indigo-200 bg-slate-100/70 p-4 dark:border-indigo-900/60 dark:bg-slate-950/60">
            {/* The Actual Thermal Label Sticker (White Background, Black Text, Clean Vector Barcode) */}
            <div
              id="thermal-asset-sticker"
              className="mx-auto w-full max-w-sm rounded-2xl border-2 border-slate-900 bg-white p-4 shadow-xl text-slate-900 font-sans"
            >
              {/* Top Banner */}
              <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2">
                <div className="flex items-center gap-1.5">
                  <Shield size={14} className="text-slate-900 fill-slate-900" />
                  <span className="font-black text-xs uppercase tracking-wider text-slate-900">
                    Dynamite Technologies
                  </span>
                </div>
                <span className="rounded bg-slate-900 px-2 py-0.5 text-[9px] font-mono font-bold text-white tracking-wider">
                  PROPERTY OF IT
                </span>
              </div>

              {/* Middle Section: Tag, Specs & Real QR Code */}
              <div className="mt-2.5 flex items-start justify-between gap-3">
                <div className="space-y-0.5 min-w-0 flex-1">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    Asset Identifier
                  </span>
                  <p className="font-mono text-xl font-black tracking-wider text-slate-900 leading-none">
                    {asset.assetTag}
                  </p>
                  <p className="pt-1 text-xs font-bold text-slate-900 line-clamp-1">
                    {asset.name}
                  </p>
                  <p className="text-[10px] text-slate-600 truncate">
                    Model: {asset.model || "Standard"} • {asset.category}
                  </p>
                  <p className="font-mono text-[10px] font-bold text-slate-800">
                    SN: {asset.serialNumber}
                  </p>
                  <p className="text-[9px] text-slate-600 truncate">
                    {asset.assignedToEmployeeName
                      ? `Custody: ${asset.assignedToEmployeeName} (${asset.assignedToEmployeeId || "EMP"})`
                      : `Location: ${asset.location || "Bangalore HQ IT Vault"}`}
                  </p>
                </div>

                {/* Real Vector QR Code */}
                <div className="flex flex-col items-center shrink-0">
                  <div className="h-18 w-18 p-1 rounded-md border border-slate-300 bg-white shadow-2xs">
                    <svg
                      viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                      className="w-full h-full"
                      shapeRendering="crispEdges"
                    >
                      {qrMatrix.map((row, r) =>
                        row.map((isDark, c) =>
                          isDark ? (
                            <rect
                              key={`${r}-${c}`}
                              x={c}
                              y={r}
                              width="1"
                              height="1"
                              fill="#000000"
                            />
                          ) : null
                        )
                      )}
                    </svg>
                  </div>
                  <span className="mt-0.5 text-[7px] font-mono font-bold tracking-widest text-slate-500">
                    SCAN ME
                  </span>
                </div>
              </div>

              {/* Bottom Section: REAL Code 39 Barcode (Uniform Height) */}
              <div className="mt-2 border-t-2 border-slate-900 pt-2 text-center">
                <div className="flex justify-center">
                  <svg
                    viewBox={`0 0 ${totalBarcodeUnits} 32`}
                    className="h-10 w-full max-w-[280px]"
                    preserveAspectRatio="none"
                    shapeRendering="crispEdges"
                  >
                    {(() => {
                      let currentX = 0;
                      return barcodeSequence.map((bar, idx) => {
                        const x = currentX;
                        currentX += bar.width;
                        if (!bar.isBar) return null;
                        return (
                          <rect
                            key={idx}
                            x={x}
                            y={0}
                            width={bar.width}
                            height={32}
                            fill="#000000"
                          />
                        );
                      });
                    })()}
                  </svg>
                </div>
                {/* Human-readable Code 39 string */}
                <p className="mt-1 font-mono text-[10px] font-bold tracking-widest text-slate-900">
                  * {asset.assetTag} *
                </p>
              </div>
            </div>
          </div>

          {/* Action Helper Note */}
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-indigo-50/70 p-3 text-[11px] text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300">
            <Sparkles size={15} className="text-indigo-500 shrink-0" />
            <span>
              Formatted for industrial thermal label printers (Zebra, Brother, Dymo 3.5&quot; x 2&quot;).
              Download as PDF or print directly to your thermal printer.
            </span>
          </div>

          {/* Modal Footer Actions */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
            <button
              type="button"
              onClick={handleCopyTag}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 transition"
            >
              {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
              <span>{copied ? "Copied" : "Copy Tag ID"}</span>
            </button>

            <div className="flex items-center gap-2">
              {/* Direct PDF Download Button */}
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isDownloadingPdf}
                className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 transition"
              >
                <Download size={14} />
                <span>{isDownloadingPdf ? "Generating..." : "Download PDF Sticker"}</span>
              </button>

              {/* Print Thermal Label Button */}
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/30 transition"
              >
                <Printer size={14} />
                <span>Print Thermal Label</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
