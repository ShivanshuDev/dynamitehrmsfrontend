"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Download,
  Printer,
  ShieldCheck,
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  Award,
} from "lucide-react";
import { ExitCase } from "@/types/offboarding";
import { downloadRelievingLetter } from "@/lib/pdf/generateRelievingLetterPdf";
import { companyService } from "@/services/company.service";
import { CompanyProfile } from "@/types/company";
import toast from "react-hot-toast";

interface LetterPreviewModalProps {
  isOpen: boolean;
  exitCase: ExitCase | null;
  onClose: () => void;
}

export function LetterPreviewModal({ isOpen, exitCase, onClose }: LetterPreviewModalProps) {
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      companyService.getCurrentCompany().then((res) => {
        if (res) setCompany(res);
      });
    }
  }, [isOpen]);

  if (!isOpen || !exitCase) return null;

  const companyName = company?.companyName || "Wear Dynamite Technologies Private Limited";
  const companyAddress = company?.address || "Bangalore Global Technology HQ, Karnataka, India";
  const issueDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const refNumber = `WD/REL/${exitCase.employeeId}/${new Date().getFullYear()}`;

  const handleDownload = () => {
    setIsDownloading(true);
    try {
      downloadRelievingLetter(exitCase, company);
      toast.success("Relieving Letter PDF downloaded successfully!");
    } catch {
      toast.error("Failed to generate PDF");
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 print:p-0">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs print:hidden" />

      {/* Main Modal Shell (Theme-Adaptive matching ViewOfferLetterModal) */}
      <div className="relative z-10 max-h-[96vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-slate-200 bg-slate-100 p-3 shadow-2xl dark:border-slate-800 dark:bg-slate-950 sm:p-6 print:m-0 print:max-h-none print:w-full print:border-none print:bg-white print:p-0">
        
        {/* Sticky Top Control Bar */}
        <div className="print:hidden sticky top-0 z-30 mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/95 px-5 py-3.5 shadow-md backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60 shrink-0">
              <FileText size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  Official Relieving &amp; Experience Certificate
                </h3>
                <span className="rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40 px-2.5 py-0.5 text-[10px] font-bold">
                  Verified &amp; Sealed
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ref: {refNumber} • {exitCase.employeeName} ({exitCase.employeeId})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Printer size={14} />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-600/30 transition hover:bg-indigo-700 cursor-pointer disabled:opacity-50"
            >
              <Download size={14} />
              <span>{isDownloading ? "Generating..." : "Download Official PDF"}</span>
            </button>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Paper Document Preview Canvas */}
        <div className="relative mx-auto w-full max-w-3xl flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-8 sm:p-14 shadow-xl text-slate-900 leading-relaxed font-serif text-xs min-h-[920px]">
          
          {/* Subtle Watermark */}
          <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden select-none">
            <div className="flex flex-col items-center justify-center opacity-[0.035] transform -rotate-12">
              <div className="flex h-56 w-56 items-center justify-center rounded-full border-8 border-slate-900 font-sans font-black text-7xl text-slate-900">
                WD
              </div>
              <span className="mt-4 font-sans font-black text-xl uppercase tracking-widest text-slate-900">
                {companyName}
              </span>
              <span className="font-sans font-bold text-[10px] tracking-widest text-slate-700">
                OFFICIAL SERVICE DOSSIER • CONFIDENTIAL
              </span>
            </div>
          </div>

          <div className="relative z-10 space-y-6">
            {/* Top Corporate Branding */}
            <div className="flex items-start justify-between border-b-2 border-slate-900 pb-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white font-sans font-black text-base shadow-sm">
                  WD
                </div>
                <div>
                  <h1 className="font-sans text-base font-black uppercase tracking-wide text-slate-900">
                    {companyName}
                  </h1>
                  <p className="font-sans text-[11px] text-slate-600">{companyAddress}</p>
                  <p className="font-sans text-[9px] text-slate-400">
                    CIN: U72900KA2024PTC188201 • ISO 9001:2015 Certified Organization
                  </p>
                </div>
              </div>

              <div className="text-right font-sans text-[11px] text-slate-600">
                <p className="font-mono font-bold text-slate-900">{refNumber}</p>
                <p className="mt-1">Date: {issueDate}</p>
              </div>
            </div>

            {/* Document Title */}
            <div className="my-6 text-center font-sans">
              <div className="inline-block border-b-2 border-indigo-600 pb-1.5">
                <h2 className="text-sm font-black tracking-widest uppercase text-slate-900">
                  Relieving Letter &amp; Service Experience Certificate
                </h2>
              </div>
            </div>

            {/* Salutation */}
            <div className="font-sans font-bold text-slate-900 mb-3 tracking-wide text-xs">
              TO WHOMSOEVER IT MAY CONCERN
            </div>

            {/* Body */}
            <div className="space-y-4 text-slate-700 text-justify text-xs leading-relaxed">
              <p>
                This is to formally certify that <strong className="font-sans text-slate-900 font-bold">{exitCase.employeeName}</strong> (Employee ID: <span className="font-mono font-bold text-slate-900">{exitCase.employeeId}</span>) was employed with <strong className="font-sans text-slate-900 font-bold">{companyName}</strong> in the professional capacity of <strong className="font-sans text-slate-900 font-bold">{exitCase.designation}</strong> within the <strong className="font-sans text-slate-900 font-bold">{exitCase.department}</strong> department.
              </p>

              <p>
                Consequent to the voluntary tender of resignation dated <strong className="font-sans text-slate-900 font-bold">{exitCase.resignationDate}</strong>, <strong className="font-sans text-slate-900 font-bold">{exitCase.employeeName}</strong> stands formally relieved of all operational, corporate, and fiduciary responsibilities at the close of official business hours on <strong className="font-sans text-slate-900 font-bold">{exitCase.lastWorkingDay}</strong>.
              </p>

              <p>
                We hereby confirm that the employee has systematically completed all operational handover procedures, fulfilled knowledge transfer protocols, and successfully procured full <strong>No-Objection Certificates (NOC)</strong> from all respective departments, including:
              </p>

              <div className="my-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 font-sans space-y-2 text-[11px]">
                <div className="flex items-start gap-2">
                  <CheckCircle2 size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                  <p><strong className="text-slate-900">Information Technology (IT):</strong> All enterprise hardware assets, encryption tokens, and cloud identity access privileges surrendered.</p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                  <p><strong className="text-slate-900">Finance &amp; Accounts:</strong> Corporate credit card surrendered, travel expense claims audited, and Full &amp; Final settlement reconciled.</p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 size={13} className="text-emerald-600 shrink-0 mt-0.5" />
                  <p><strong className="text-slate-900">People Operations &amp; HR:</strong> Access credentials returned, exit documentation recorded, and continuous confidentiality obligations reaffirmed.</p>
                </div>
              </div>

              <p>
                During the period of tenure with our enterprise, {exitCase.employeeName} demonstrated high standards of technical competence, professional integrity, and team dedication.
              </p>

              <p>
                We take this opportunity to thank {exitCase.employeeName.split(" ")[0]} for their valuable contributions to our organization and convey our sincere best wishes for all future professional pursuits.
              </p>
            </div>

            {/* Signatures & Seal */}
            <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap items-end justify-between gap-6 font-sans">
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider">For and on behalf of</p>
                <p className="text-xs font-black text-slate-900 mt-0.5">{companyName}</p>
                <div className="mt-8">
                  <div className="h-0.5 w-40 bg-slate-800" />
                  <p className="text-xs font-bold text-slate-900 mt-1.5">Aarav Sharma</p>
                  <p className="text-[10px] text-slate-500">Head of People &amp; Corporate HR</p>
                  <p className="text-[9px] text-slate-400">Authorized Signatory</p>
                </div>
              </div>

              {/* Digital Verification Stamp */}
              <div className="text-right">
                <div className="inline-block p-3 rounded-2xl border border-indigo-200 bg-indigo-50/60 text-center text-[10px] text-indigo-900 shadow-2xs">
                  <ShieldCheck size={22} className="mx-auto text-indigo-600 mb-1" />
                  <p className="font-black uppercase tracking-wider">DIGITALLY VERIFIED</p>
                  <p className="font-mono text-[9px] text-slate-500 mt-0.5">ID: {exitCase.id}-SEC</p>
                  <p className="text-[9px] text-emerald-600 font-bold mt-0.5">NOC Cleared &amp; Settled</p>
                </div>
              </div>
            </div>
          </div>

          {/* Running Document Footer */}
          <div className="relative z-10 mt-10 pt-4 border-t border-slate-100 flex items-center justify-between text-[9px] text-slate-400 font-sans">
            <span>Bangalore Global Technology HQ • Strictly Confidential</span>
            <span>This is a system-verified digital legal credential.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
