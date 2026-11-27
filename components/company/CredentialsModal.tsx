"use client";

import React, { useState } from "react";
import { Copy, Check, Download, ExternalLink, ShieldCheck, KeyRound } from "lucide-react";
import { CompanyProfile, SuperAdminCredentials } from "@/types/company";
import { generateWelcomePdf } from "@/lib/pdf/generateWelcomePdf";
import toast from "react-hot-toast";

interface CredentialsModalProps {
  isOpen: boolean;
  onClose: () => void;
  company: CompanyProfile;
  credentials: SuperAdminCredentials;
}

export function CredentialsModal({ isOpen, onClose, company, credentials }: CredentialsModalProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, type: "email" | "password") => {
    navigator.clipboard.writeText(text);
    if (type === "email") {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } else {
      setCopiedPassword(true);
      setTimeout(() => setCopiedPassword(false), 2000);
    }
    toast.success(`Copied ${type} to clipboard!`);
  };

  const handleDownloadPdf = () => {
    setIsGeneratingPdf(true);
    try {
      const doc = generateWelcomePdf(company, credentials);
      const filename = `${company.companyName.replace(/[^a-zA-Z0-9]/g, "_")}_Onboarding_Manual.pdf`;
      doc.save(filename);
      toast.success("Downloaded 5-Page Onboarding Manual PDF!");
    } catch (err) {
      console.error("PDF generation failed:", err);
      toast.error("Failed to generate PDF. Please try again.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-indigo-200/80 bg-white p-7 shadow-2xl dark:border-indigo-900/60 dark:bg-slate-900">
        {/* Header Icon */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white shadow-xl shadow-emerald-500/30">
          <ShieldCheck size={32} />
        </div>

        <div className="mt-4 text-center">
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            Enterprise Registration Completed
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome to Dynamite HRMS
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {company.companyName} is registered. Your Super Admin credentials and official 5-page onboarding manual have been provisioned.
          </p>
          {(company.businessSector || company.businessCategory) && (
            <div className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3 py-1 text-[11px] font-semibold text-indigo-700 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
              <span>{company.businessSector || "Information Technology"}</span>
              {company.businessCategory && <span>• {company.businessCategory}</span>}
            </div>
          )}
        </div>

        {/* Credentials Box */}
        <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5 dark:border-indigo-950 dark:bg-indigo-950/30">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
            <KeyRound size={16} />
            <span>Super Admin Root Access Credentials</span>
          </div>

          <div className="mt-4 space-y-3">
            {/* Email */}
            <div className="flex items-center justify-between rounded-xl bg-white p-3 shadow-sm dark:bg-slate-800">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Super Admin Email
                </span>
                <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {credentials.email}
                </span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(credentials.email, "email")}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                {copiedEmail ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                <span>{copiedEmail ? "Copied" : "Copy"}</span>
              </button>
            </div>

            {/* Password */}
            <div className="flex items-center justify-between rounded-xl bg-white p-3 shadow-sm dark:bg-slate-800">
              <div>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Temporary Access Key
                </span>
                <span className="font-mono text-sm font-bold text-rose-600 dark:text-rose-400">
                  {credentials.temporaryPassword}
                </span>
              </div>
              <button
                type="button"
                onClick={() => copyToClipboard(credentials.temporaryPassword, "password")}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                {copiedPassword ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                <span>{copiedPassword ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          <p className="mt-3 text-[11px] text-indigo-900/70 dark:text-indigo-300/70">
            ⚠️ Please save these credentials in a secure credential vault. You will be prompted to reset the password on initial login.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isGeneratingPdf}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-700 disabled:opacity-60"
          >
            <Download size={18} />
            <span>{isGeneratingPdf ? "Generating PDF..." : "Download 5-Page Onboarding PDF"}</span>
          </button>

          <a
            href="/login"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ExternalLink size={16} />
            <span>Go to Login</span>
          </a>
        </div>

        <div className="mt-3 text-center">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
          >
            Close Dialog
          </button>
        </div>
      </div>
    </div>
  );
}
