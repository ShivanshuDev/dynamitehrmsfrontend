"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Download,
  ExternalLink,
  Sparkles,
  Briefcase,
  Handshake,
  FileText,
  Printer,
} from "lucide-react";
import { Candidate, JobOpening } from "@/types/recruitment";
import {
  getCandidateProfilePdfBlobUrl,
  downloadCandidateProfilePdf,
} from "@/lib/pdf/generateCandidateProfilePdf";
import toast from "react-hot-toast";

interface CandidatePdfPreviewModalProps {
  isOpen: boolean;
  candidate: Candidate | null;
  job?: JobOpening | null;
  onClose: () => void;
}

export function CandidatePdfPreviewModal({
  isOpen,
  candidate,
  job,
  onClose,
}: CandidatePdfPreviewModalProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && candidate) {
      try {
        const url = getCandidateProfilePdfBlobUrl(candidate, job);
        setBlobUrl(url);
        return () => {
          if (url) {
            URL.revokeObjectURL(url);
          }
        };
      } catch (err) {
        console.error("Failed to generate candidate profile PDF preview:", err);
        toast.error("Could not generate PDF preview");
      }
    } else {
      setBlobUrl(null);
    }
  }, [isOpen, candidate, job]);

  if (!isOpen || !candidate) return null;

  const handleDownload = () => {
    try {
      downloadCandidateProfilePdf(candidate, job);
      toast.success(`Dossier PDF downloaded for ${candidate.name}`);
    } catch (err) {
      toast.error("Download failed. Please try again.");
    }
  };

  const handleOpenInNewTab = () => {
    if (blobUrl) {
      window.open(blobUrl, "_blank");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs" />
      <div className="relative flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/25">
              <FileText size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Candidate Dossier • {candidate.name}
                </h3>
                {candidate.jobMatchScore && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <Sparkles size={12} />
                    {candidate.jobMatchScore}% Match
                  </span>
                )}
                {candidate.isReferral && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                    <Handshake size={12} />
                    Ref: {candidate.referralEmployeeId}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Target Role: <strong className="text-slate-700 dark:text-slate-200">{candidate.appliedJobTitle}</strong> ({candidate.department}) • ID: {candidate.id}
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenInNewTab}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition"
              title="Open in new tab"
            >
              <ExternalLink size={14} />
              <span>New Window</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/25 hover:bg-indigo-700 transition"
            >
              <Download size={15} />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* PDF Viewer Body */}
        <div className="flex-1 bg-slate-100 p-2 dark:bg-slate-950 overflow-hidden">
          {blobUrl ? (
            <iframe
              src={blobUrl}
              title={`Candidate Profile PDF - ${candidate.name}`}
              className="h-full w-full rounded-2xl border border-slate-200/80 bg-white shadow-inner dark:border-slate-800 dark:bg-slate-900"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              Generating vector PDF dossier...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
