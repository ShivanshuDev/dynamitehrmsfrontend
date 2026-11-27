"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  LifeBuoy,
  AlertCircle,
  Paperclip,
  Shield,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  FileText,
  UploadCloud,
} from "lucide-react";
import { TicketCategory, TicketPriority, HelpdeskTicket, TicketAttachment } from "@/types/helpdesk";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { helpdeskService } from "@/services/helpdesk.service";

interface TicketModalProps {
  isOpen: boolean;
  initialCategory?: TicketCategory;
  onSave: (ticket: Partial<HelpdeskTicket>) => void;
  onClose: () => void;
}

const CATEGORY_OPTIONS: SelectOption[] = [
  { value: "Payroll & Compensation", label: "Payroll & Compensation", colorDot: "#10b981" },
  { value: "Attendance & Leave", label: "Attendance & Leave", colorDot: "#3b82f6" },
  { value: "IT & Hardware Assets", label: "IT & Hardware Assets", colorDot: "#6366f1" },
  { value: "HR Policies & Benefits", label: "HR Policies & Benefits", colorDot: "#8b5cf6" },
  { value: "Workplace & Facilities", label: "Workplace & Facilities", colorDot: "#f59e0b" },
  { value: "General Grievance", label: "General Grievance", colorDot: "#ec4899" },
];

const PRIORITY_OPTIONS: SelectOption[] = [
  { value: "low", label: "Low (General Inquiry - 72h SLA)", colorDot: "#10b981", badge: "72h", badgeColor: "emerald" },
  { value: "medium", label: "Medium (Standard - 48h SLA)", colorDot: "#3b82f6", badge: "48h", badgeColor: "blue" },
  { value: "high", label: "High (Urgent Attention - 24h SLA)", colorDot: "#f59e0b", badge: "24h", badgeColor: "amber" },
  { value: "urgent", label: "Critical (Work Blocker - 12h SLA)", colorDot: "#f43f5e", badge: "12h", badgeColor: "rose" },
];

export function TicketModal({ isOpen, initialCategory, onSave, onClose }: TicketModalProps) {
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<TicketCategory>(initialCategory || "Payroll & Compensation");
  const [priority, setPriority] = useState<TicketPriority>("medium");
  const [description, setDescription] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [attachments, setAttachments] = useState<TicketAttachment[]>([]);
  const [selectedFaq, setSelectedFaq] = useState<string | null>(null);

  const kbArticles = useMemo(() => helpdeskService.getKnowledgeBase(), []);

  // Smart deflection suggestions based on subject search
  const suggestedArticles = useMemo(() => {
    if (!subject.trim() || subject.length < 3) return [];
    const term = subject.toLowerCase();
    return kbArticles.filter(
      (art) =>
        art.title.toLowerCase().includes(term) ||
        art.tags.some((t) => t.toLowerCase().includes(term)) ||
        art.category.toLowerCase().includes(term)
    );
  }, [subject, kbArticles]);

  if (!isOpen) return null;

  const handleSimulateAttachment = () => {
    const sampleFiles: TicketAttachment[] = [
      { id: `ATT-${Date.now()}-1`, name: "Form26AS_Tax_Report.pdf", size: "480 KB", type: "application/pdf" },
      { id: `ATT-${Date.now()}-2`, name: "Biometric_Error_Terminal.png", size: "1.2 MB", type: "image/png" },
      { id: `ATT-${Date.now()}-3`, name: "Medical_Prescription_Receipt.pdf", size: "620 KB", type: "application/pdf" },
    ];
    const picked = sampleFiles[Math.floor(Math.random() * sampleFiles.length)];
    if (!attachments.some((a) => a.name === picked.name)) {
      setAttachments((prev) => [...prev, picked]);
    }
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      subject,
      category,
      priority,
      description,
      isAnonymous,
      attachments,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <LifeBuoy size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Raise Support Ticket
              </h3>
              <p className="text-xs text-slate-400">Submit an inquiry or grievance to HR &amp; Operations</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4 overflow-y-auto pr-1 flex-1 text-xs">
          {/* Ticket Subject */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1">
              Ticket Subject *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Form 16 Part A/B Digital Certificate & TDS Computation..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white dark:focus:bg-slate-800"
            />
          </div>

          {/* Smart FAQ Deflection Banner */}
          {suggestedArticles.length > 0 && (
            <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-3.5 dark:border-indigo-900/60 dark:bg-indigo-950/30">
              <div className="flex items-center gap-1.5 text-indigo-900 dark:text-indigo-300 font-bold mb-1.5 text-[11px]">
                <Sparkles size={14} className="text-amber-500" />
                <span>Suggested Self-Service Solutions (Click to view):</span>
              </div>
              <div className="space-y-1.5">
                {suggestedArticles.slice(0, 2).map((art) => (
                  <div
                    key={art.id}
                    onClick={() => setSelectedFaq(selectedFaq === art.id ? null : art.id)}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-slate-800 cursor-pointer hover:border-indigo-300 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white text-[11px]">{art.title}</span>
                      <ExternalLink size={12} className="text-indigo-500" />
                    </div>
                    {selectedFaq === art.id && (
                      <p className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
                        {art.summary}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Category & Priority Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1">
                Department Category
              </label>
              <CustomSelect
                value={category}
                onChange={(val) => setCategory(val as TicketCategory)}
                options={CATEGORY_OPTIONS}
                placeholder="Select category..."
                size="md"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1">
                Urgency Level &amp; SLA
              </label>
              <CustomSelect
                value={priority}
                onChange={(val) => setPriority(val as TicketPriority)}
                options={PRIORITY_OPTIONS}
                placeholder="Select urgency..."
                size="md"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1">
              Detailed Description &amp; Specific Assistance Required *
            </label>
            <textarea
              rows={4}
              required
              placeholder="Provide exact dates, transaction details, error messages, or specific assistance required..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white dark:focus:bg-slate-800 resize-none"
            />
          </div>

          {/* Attachment Dropzone */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Paperclip size={13} className="text-indigo-500" />
                Supporting Attachments &amp; Screenshots
              </label>
              <button
                type="button"
                onClick={handleSimulateAttachment}
                className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                + Add Sample Document
              </button>
            </div>

            {attachments.length === 0 ? (
              <div
                onClick={handleSimulateAttachment}
                className="flex flex-col items-center justify-center p-3.5 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/20 cursor-pointer transition text-center"
              >
                <UploadCloud size={20} className="text-slate-400 mb-1" />
                <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  Drag and drop proof files or <span className="text-indigo-600 dark:text-indigo-400">click to upload</span>
                </p>
                <p className="text-[10px] text-slate-400">PDF, PNG, JPG, DOCX (up to 10 MB)</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <FileText size={15} className="text-indigo-500" />
                      <span className="font-semibold text-slate-900 dark:text-white text-[11px]">{att.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">({att.size})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(att.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Confidential / POSH Grievance Option */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-0 dark:border-slate-700 dark:bg-slate-900"
              />
              <div>
                <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Shield size={13} className="text-purple-500" />
                  Confidential &amp; Sensitive Grievance (POSH &amp; Ethics Mode)
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Your identity will be masked in the general department queue and routed exclusively to the Internal Complaints Committee (ICC) &amp; Head of HR.
                </p>
              </div>
            </label>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/30 transition cursor-pointer"
            >
              Submit Ticket
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
