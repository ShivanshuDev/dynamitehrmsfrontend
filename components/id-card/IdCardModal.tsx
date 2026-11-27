"use client";

import React, { useState } from "react";
import { Employee } from "@/types/employee";
import { CompanyProfile } from "@/types/company";
import { IdCardBadge } from "./IdCardBadge";
import { IdCardTemplateModal } from "./IdCardTemplateModal";
import { generateIndividualIdCardPdf } from "@/lib/pdf/generateIdCardPdf";
import { useIdCardTemplate } from "@/lib/idCardTemplateManager";
import { IdCardTemplateId } from "@/types/idCardTemplate";
import {
  X,
  Download,
  Copy,
  Check,
  Building2,
  Calendar,
  Phone,
  HeartPulse,
  MapPin,
  ShieldCheck,
  Palette,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

interface IdCardModalProps {
  employee: Employee | null;
  company?: CompanyProfile | null;
  isOpen: boolean;
  onClose: () => void;
}

export function IdCardModal({
  employee,
  company,
  isOpen,
  onClose,
}: IdCardModalProps) {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"flip" | "side-by-side">("side-by-side");
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const { currentTemplate, setTemplate, templates } = useIdCardTemplate();

  if (!isOpen || !employee) return null;

  const handleCopyId = () => {
    if (employee.employeeId) {
      navigator.clipboard.writeText(employee.employeeId);
      setCopied(true);
      toast.success(`Copied ID: ${employee.employeeId}`);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadPdf = () => {
    try {
      const doc = generateIndividualIdCardPdf(employee, company, currentTemplate);
      const safeName = (employee.name || employee.firstName || "Employee").replace(/\s+/g, "_");
      doc.save(`ID_Card_${employee.employeeId || "EMP"}_${safeName}.pdf`);
      toast.success("Downloaded high-resolution ID Card PDF!");
    } catch (err) {
      console.error("PDF download error:", err);
      toast.error("Failed to generate ID Card PDF");
    }
  };

  const handleSelectTemplate = (id: IdCardTemplateId, name: string) => {
    setTemplate(id);
    toast.success(`Default template updated to "${name}" across all cards!`);
  };

  const joiningDateFormatted = employee.dateOfJoining
    ? new Date(Number(employee.dateOfJoining) || employee.dateOfJoining).toLocaleDateString("en-US", {
        dateStyle: "medium",
      })
    : "Active Staff";

  const bloodGroup = employee.bloodGroup || "O+";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 max-h-[92vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Official Employee Identity Card
              </h3>
              <p className="text-xs text-slate-400">
                Front and back verification dossier for {employee.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setViewMode("side-by-side")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewMode === "side-by-side"
                    ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400"
                }`}
              >
                Side-by-Side
              </button>
              <button
                type="button"
                onClick={() => setViewMode("flip")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewMode === "flip"
                    ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400"
                }`}
              >
                3D Flip Card
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* Left Column: Visual Badge Render */}
            <div className="lg:col-span-7 flex justify-center py-6 bg-slate-50/70 rounded-3xl border border-slate-100 dark:bg-slate-800/30 dark:border-slate-800 shadow-inner">
              <IdCardBadge
                employee={employee}
                company={company}
                template={currentTemplate}
                mode={viewMode}
                onDownloadSingle={handleDownloadPdf}
              />
            </div>

            {/* Right Column: Template Selector & Demographic Specs */}
            <div className="lg:col-span-5 space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Credential Specification
                </span>
                <h4 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {employee.name}
                </h4>
                <p className="text-xs text-slate-500">{employee.designation}</p>
              </div>

              {/* Template Selector Section */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex items-center justify-between mb-2">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                    <Palette size={13} className="text-indigo-500" />
                    <span>Card Design Template</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsTemplateModalOpen(true)}
                      className="flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-[9px] font-bold text-indigo-600 transition hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-400"
                      title="Open full template design modal"
                    >
                      <Sparkles size={10} className="text-amber-500" />
                      <span>Popup Gallery</span>
                    </button>
                    <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      Default
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {templates.map((tmpl) => {
                    const isSelected = tmpl.id === currentTemplate;
                    return (
                      <button
                        key={tmpl.id}
                        type="button"
                        onClick={() => handleSelectTemplate(tmpl.id, tmpl.name)}
                        className={`flex flex-col text-left p-2 rounded-xl border transition-all ${
                          isSelected
                            ? "border-indigo-600 bg-white shadow-sm ring-2 ring-indigo-500/20 dark:border-indigo-500 dark:bg-slate-800"
                            : "border-slate-200 bg-white/70 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/80"
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="text-[11px] font-bold text-slate-900 dark:text-white truncate">
                            {tmpl.name}
                          </span>
                          {isSelected && (
                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-white">
                              <Check size={10} />
                            </span>
                          )}
                        </div>
                        <span className="text-[9px] text-slate-400 truncate">
                          {tmpl.category}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Data Table */}
              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white p-3 text-xs dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-400">Employee ID:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {employee.employeeId}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyId}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                      title="Copy ID"
                    >
                      {copied ? <Check size={12} className="text-emerald-500" /> : <Copy size={12} />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-400">Blood Group:</span>
                  <span className="rounded-md bg-rose-50 px-2 py-0.5 font-bold text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                    {bloodGroup}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-400">Department:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {typeof employee.department === "string" ? employee.department : (employee.department as any)?.name}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-400">Emergency Contact:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[170px]">
                    {employee.emergencyContact?.phone || employee.phone || "N/A"}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-slate-400">Joining Date:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {joiningDateFormatted}
                  </span>
                </div>

                <div className="py-2">
                  <span className="block text-slate-400 mb-0.5">Residential Address:</span>
                  <span className="text-slate-600 dark:text-slate-400 text-[11px] leading-tight block">
                    {employee.address
                      ? [employee.address.street, employee.address.city, employee.address.state, employee.address.postalCode].filter(Boolean).join(", ")
                      : "42 High Street, Sector 4, Bangalore 560001"}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-bold text-white shadow-md shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-95"
                >
                  <Download size={14} />
                  <span>Download Print-Ready ID Card (PDF)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Global Template Selection Modal */}
      <IdCardTemplateModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        company={company}
      />
    </div>
  );
}
