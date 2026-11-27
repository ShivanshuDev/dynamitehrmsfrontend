"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  X,
  LifeBuoy,
  Clock,
  CheckCircle2,
  AlertTriangle,
  User,
  ShieldCheck,
  Send,
  Lock,
  MessageSquare,
  Paperclip,
  Star,
  RefreshCw,
  Building2,
  Mail,
  Briefcase,
  FileText,
  ShieldAlert,
  Sparkles,
  ChevronDown,
  UserCheck,
  Check,
  AlertCircle,
  CornerDownRight,
} from "lucide-react";
import {
  HelpdeskTicket,
  TicketStatus,
  TicketMessage,
  TicketAttachment,
} from "@/types/helpdesk";
import { UserAvatar } from "@/components/common/UserAvatar";
import { helpdeskService } from "@/services/helpdesk.service";
import toast from "react-hot-toast";

interface TicketDetailModalProps {
  isOpen: boolean;
  ticket: HelpdeskTicket | null;
  onUpdateStatus: (id: string, status: TicketStatus, notes?: string, agent?: string) => void;
  onClose: () => void;
  onTicketUpdated?: () => void;
}

const AVAILABLE_AGENTS = [
  { name: "Ananya Deshmukh", role: "Finance & Payroll Specialist" },
  { name: "Vikram Malhotra", role: "IT Systems Lead" },
  { name: "Aarav Sharma", role: "People Operations Lead" },
];

const CANNED_RESPONSES = [
  {
    label: "Form 16 Tax Schedule",
    text: "Form 16 Part A and Part B have been generated from TRACES. You can download the digitally verified PDF directly under Payroll > Salary Slips & Tax Dossier. Please let us know if any TDS clarification is needed.",
  },
  {
    label: "Biometric Missed Punch Regularized",
    text: "Your attendance regularization request has been reviewed and approved in accordance with company policy. Your attendance status has been updated in the biometric database.",
  },
  {
    label: "Mediclaim Dependent Endorsement",
    text: "The corporate Mediclaim policy window for dependent parent enrollment is currently open until April 30th. Please submit parent age proof and pre-existing medical declarations via the benefits portal.",
  },
  {
    label: "Hardware Pickup Ready",
    text: "Your hardware replacement request has been processed. The asset is ready for pickup at Bangalore HQ IT Helpdesk (Desk 4-C) with asset acknowledgment signed.",
  },
];

export function TicketDetailModal({
  isOpen,
  ticket: initialTicket,
  onUpdateStatus,
  onClose,
  onTicketUpdated,
}: TicketDetailModalProps) {
  const [ticket, setTicket] = useState<HelpdeskTicket | null>(initialTicket);
  const [replyMode, setReplyMode] = useState<"public" | "internal">("public");
  const [replyMessage, setReplyMessage] = useState("");
  const [replyAttachments, setReplyAttachments] = useState<TicketAttachment[]>([]);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [showCannedDropdown, setShowCannedDropdown] = useState(false);

  // CSAT state
  const [csatScore, setCsatScore] = useState(initialTicket?.csatRating || 5);
  const [csatHover, setCsatHover] = useState(0);
  const [csatFeedback, setCsatFeedback] = useState("");
  const [hasSubmittedCsat, setHasSubmittedCsat] = useState(!!initialTicket?.csatRating);

  // Reopen prompt state
  const [isReopening, setIsReopening] = useState(false);
  const [reopenReason, setReopenReason] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTicket(initialTicket);
    setCsatScore(initialTicket?.csatRating || 5);
    setHasSubmittedCsat(!!initialTicket?.csatRating);
    setReplyAttachments([]);
    setReplyMessage("");
  }, [initialTicket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ticket?.messages]);

  if (!isOpen || !ticket) return null;

  // SLA Calculation helper
  const getSlaRemaining = () => {
    if (ticket.status === "resolved" || ticket.status === "closed") {
      return { text: "SLA Fulfilled", isBreached: false, level: "resolved" };
    }
    if (!ticket.slaDeadline) {
      return { text: `${ticket.slaDueHours}h SLA Standard`, isBreached: false, level: "normal" };
    }
    const diff = new Date(ticket.slaDeadline).getTime() - Date.now();
    const isBreached = diff < 0;
    const absDiff = Math.abs(diff);
    const hours = Math.floor(absDiff / 3600000);
    const minutes = Math.floor((absDiff % 3600000) / 60000);

    if (isBreached) {
      return {
        text: `Breached by ${hours > 0 ? `${hours}h ` : ""}${minutes}m`,
        isBreached: true,
        level: "breached",
      };
    }
    if (hours < 4) {
      return {
        text: `${hours}h ${minutes}m left`,
        isBreached: false,
        level: "critical",
      };
    }
    if (hours < 12) {
      return {
        text: `${hours}h ${minutes}m left`,
        isBreached: false,
        level: "warning",
      };
    }
    return {
      text: `${hours}h ${minutes}m left`,
      isBreached: false,
      level: "normal",
    };
  };

  const slaInfo = getSlaRemaining();

  const handleSendReply = () => {
    if (!replyMessage.trim() && replyAttachments.length === 0) {
      toast.error("Please enter a response message.");
      return;
    }

    setIsSubmittingReply(true);
    const isInternal = replyMode === "internal";
    const senderRole = isInternal ? "agent" : "agent";
    const senderName = isInternal
      ? "HR Operations Team (Internal)"
      : (ticket.assignedToAgent || "HR People Support");

    const updated = helpdeskService.addMessage(
      ticket.id,
      replyMessage.trim(),
      isInternal,
      senderRole,
      senderName,
      replyAttachments.length > 0 ? replyAttachments : undefined
    );

    if (updated) {
      setTicket({ ...updated });
      setReplyMessage("");
      setReplyAttachments([]);
      toast.success(isInternal ? "Internal HR note recorded." : "Reply sent to employee.");
      onTicketUpdated?.();
    }
    setIsSubmittingReply(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleSendReply();
    }
  };

  const handleAddSampleAttachment = () => {
    const newAtt: TicketAttachment = {
      id: `ATT-${Date.now()}`,
      name: `Signed_Resolution_Document_${Math.floor(100 + Math.random() * 900)}.pdf`,
      size: "340 KB",
      type: "application/pdf",
    };
    setReplyAttachments((prev) => [...prev, newAtt]);
    toast.success("Attached document preview");
  };

  const handleRemoveAttachment = (attId: string) => {
    setReplyAttachments((prev) => prev.filter((a) => a.id !== attId));
  };

  const handleStatusChange = (newStatus: TicketStatus) => {
    const updated = helpdeskService.updateTicketStatus(ticket.id, newStatus);
    if (updated) {
      setTicket({ ...updated });
      onUpdateStatus(ticket.id, newStatus);
      onTicketUpdated?.();
      toast.success(`Ticket status changed to ${newStatus.toUpperCase()}`);
    }
  };

  const handleAssignAgent = (agent: { name: string; role: string }) => {
    const updated = helpdeskService.assignTicket(ticket.id, agent.name, agent.role);
    if (updated) {
      setTicket({ ...updated });
      onTicketUpdated?.();
      toast.success(`Assigned to ${agent.name}`);
    }
  };

  const handleSubmitCsat = () => {
    const updated = helpdeskService.submitCsat(ticket.id, csatScore, csatFeedback);
    if (updated) {
      setTicket({ ...updated });
      setHasSubmittedCsat(true);
      onTicketUpdated?.();
      toast.success("Thank you for your rating!");
    }
  };

  const handleReopenTicket = () => {
    if (!reopenReason.trim()) {
      toast.error("Please provide a reason to reopen this ticket.");
      return;
    }
    const updated = helpdeskService.reopenTicket(ticket.id, reopenReason.trim());
    if (updated) {
      setTicket({ ...updated });
      setIsReopening(false);
      setReopenReason("");
      onTicketUpdated?.();
      toast.success("Ticket has been re-opened.");
    }
  };

  const messages: TicketMessage[] = ticket.messages || [
    {
      id: "MSG-INIT",
      senderId: ticket.employeeId,
      senderName: ticket.employeeName,
      senderRole: "employee",
      message: ticket.description,
      isInternalNote: false,
      createdAt: ticket.createdAt,
      attachments: ticket.attachments,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />

      {/* Main Split-Screen Modal Container */}
      <div className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 my-auto flex flex-col max-h-[92vh]">
        {/* Top Header Banner */}
        <div className="flex flex-wrap items-center justify-between border-b border-slate-100 bg-slate-50/60 px-5 py-4 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
              <LifeBuoy size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs font-black tracking-tight text-indigo-600 dark:text-indigo-400">
                  {ticket.ticketNumber}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[9.5px] font-black uppercase tracking-wider ${
                    ticket.priority === "urgent"
                      ? "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200/60 dark:border-rose-900/40"
                      : ticket.priority === "high"
                      ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200/60 dark:border-amber-900/40"
                      : ticket.priority === "medium"
                      ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-900/40"
                      : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {ticket.priority} Priority
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[9.5px] font-black uppercase ${
                    ticket.status === "resolved"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                      : ticket.status === "in_progress"
                      ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400"
                      : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400"
                  }`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
                  {ticket.status.replace("_", " ")}
                </span>
                {ticket.isAnonymous && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2 py-0.5 text-[9.5px] font-bold text-purple-700 dark:bg-purple-950/60 dark:text-purple-300">
                    <ShieldAlert size={10} /> Confidential (POSH / Ethics)
                  </span>
                )}
              </div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white mt-1 line-clamp-1">
                {ticket.subject}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2 sm:mt-0">
            <button
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition"
              title="Close Workspace"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* 2-Column Body Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-0 overflow-hidden">
          {/* Main Column (Conversation Thread & Composer) - 68% */}
          <div className="lg:col-span-8 flex flex-col min-h-0 border-b lg:border-b-0 lg:border-r border-slate-100 dark:border-slate-800">
            {/* Scrollable Conversation Stream */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* Category banner */}
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-600 dark:bg-slate-800/40 dark:text-slate-400">
                <span className="font-semibold">
                  Category: <strong className="text-slate-800 dark:text-slate-200">{ticket.category}</strong>
                </span>
                <span className="text-[11px] text-slate-400">
                  Opened on {ticket.createdAt}
                </span>
              </div>

              {/* Message Feed */}
              {messages.map((msg) => {
                const isEmployee = msg.senderRole === "employee";
                const isSystem = msg.senderRole === "system";
                const isInternal = msg.isInternalNote;

                if (isSystem) {
                  return (
                    <div key={msg.id} className="flex justify-center my-2">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                        <Sparkles size={12} className="text-indigo-500" />
                        <span>{msg.message}</span>
                        <span className="text-[10px] text-slate-400 ml-1">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </div>
                  );
                }

                if (isInternal) {
                  return (
                    <div
                      key={msg.id}
                      className="rounded-2xl border border-amber-200/90 bg-amber-50/70 p-3.5 shadow-2xs dark:border-amber-900/40 dark:bg-amber-950/30"
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-300">
                          <Lock size={12} className="text-amber-600 dark:text-amber-400" />
                          <span>Internal HR Note</span>
                          <span className="text-[10px] font-medium text-amber-700/80 dark:text-amber-400/80">
                            (Hidden from employee) • by {msg.senderName}
                          </span>
                        </div>
                        <span className="text-[10px] text-amber-700/70 dark:text-amber-400/70 font-mono">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <p className="text-xs text-amber-950 dark:text-amber-200 leading-relaxed whitespace-pre-line">
                        {msg.message}
                      </p>
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${isEmployee ? "justify-start" : "justify-end"}`}
                  >
                    {isEmployee && (
                      <UserAvatar
                        name={ticket.isAnonymous ? "Anon" : msg.senderName}
                        size="sm"
                        shape="circle"
                      />
                    )}

                    <div
                      className={`max-w-[85%] rounded-2xl p-3.5 shadow-2xs text-xs ${
                        isEmployee
                          ? "border border-slate-200/80 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200"
                          : "border border-indigo-200/60 bg-indigo-600 text-white dark:border-indigo-500/30 dark:bg-indigo-600"
                      }`}
                    >
                      <div
                        className={`flex items-center justify-between gap-4 text-[10px] mb-1.5 font-semibold ${
                          isEmployee ? "text-slate-500 dark:text-slate-400" : "text-indigo-100"
                        }`}
                      >
                        <span className="font-bold">
                          {isEmployee
                            ? (ticket.isAnonymous ? "Anonymous Employee" : msg.senderName)
                            : `${msg.senderName} (HR Support)`}
                        </span>
                        <span className="font-mono">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <p className="leading-relaxed whitespace-pre-line text-xs font-normal">
                        {msg.message}
                      </p>

                      {/* Attachments if any */}
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="mt-2.5 pt-2 border-t border-black/10 dark:border-white/10 space-y-1.5">
                          <span className={`text-[10px] font-bold uppercase tracking-wider block ${isEmployee ? "text-slate-400" : "text-indigo-200"}`}>
                            Attached Documentation ({msg.attachments.length})
                          </span>
                          {msg.attachments.map((att) => (
                            <div
                              key={att.id}
                              className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-[11px] ${
                                isEmployee
                                  ? "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                                  : "bg-indigo-700/50 text-indigo-50 border border-indigo-400/30"
                              }`}
                            >
                              <div className="flex items-center gap-1.5 truncate">
                                <FileText size={13} className="shrink-0" />
                                <span className="font-mono truncate">{att.name}</span>
                              </div>
                              <span className="text-[9.5px] opacity-75 shrink-0">{att.size}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {!isEmployee && (
                      <UserAvatar name={msg.senderName} size="sm" shape="circle" />
                    )}
                  </div>
                );
              })}

              {/* CSAT Survey Banner (if resolved or closed) */}
              {(ticket.status === "resolved" || ticket.status === "closed") && (
                <div className="rounded-2xl border border-emerald-200/90 bg-emerald-50/70 p-4 dark:border-emerald-950 dark:bg-emerald-950/30">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
                        <CheckCircle2 size={16} />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-emerald-950 dark:text-emerald-200">
                          Support Ticket Resolved
                        </h4>
                        <p className="text-[10px] text-emerald-800 dark:text-emerald-400">
                          {ticket.resolvedAt ? `Completed on ${ticket.resolvedAt}` : "Marked as completed by Support"}
                        </p>
                      </div>
                    </div>

                    {/* Reopen button */}
                    {!isReopening && (
                      <button
                        type="button"
                        onClick={() => setIsReopening(true)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                      >
                        <RefreshCw size={12} />
                        <span>Re-open</span>
                      </button>
                    )}
                  </div>

                  {/* Reopen Inline Form */}
                  {isReopening && (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 space-y-2">
                      <label className="text-[10.5px] font-bold text-slate-700 dark:text-slate-300">
                        Reason for Re-opening Ticket *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Issue persisted after restart or document had discrepancy..."
                        value={reopenReason}
                        onChange={(e) => setReopenReason(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setIsReopening(false)}
                          className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleReopenTicket}
                          className="rounded-lg bg-indigo-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-indigo-700"
                        >
                          Confirm Reopen
                        </button>
                      </div>
                    </div>
                  )}

                  {/* CSAT Rating block */}
                  <div className="mt-3 border-t border-emerald-200/60 dark:border-emerald-900/40 pt-3">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 block mb-1.5">
                      Employee Experience (CSAT Rating)
                    </span>
                    {hasSubmittedCsat ? (
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 text-amber-500">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              size={16}
                              className={s <= (ticket.csatRating || 5) ? "fill-amber-400 text-amber-400" : "text-slate-300"}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {ticket.csatComment ? `"${ticket.csatComment}"` : "Rated 5 out of 5 stars"}
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setCsatScore(s)}
                              onMouseEnter={() => setCsatHover(s)}
                              onMouseLeave={() => setCsatHover(0)}
                              className="p-1 hover:scale-110 transition"
                            >
                              <Star
                                size={18}
                                className={
                                  s <= (csatHover || csatScore)
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-slate-300 dark:text-slate-600"
                                }
                              />
                            </button>
                          ))}
                          <span className="ml-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                            {csatScore} / 5 Stars
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Optional feedback note..."
                            value={csatFeedback}
                            onChange={(e) => setCsatFeedback(e.target.value)}
                            className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={handleSubmitCsat}
                            className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs"
                          >
                            Submit Rating
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Dual-Channel Composer Box */}
            <div className="border-t border-slate-100 bg-slate-50/50 p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-900/50">
              {/* Channel Selector & Canned Response Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1 rounded-xl bg-slate-200/70 p-1 text-[11px] font-bold dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setReplyMode("public")}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 transition ${
                      replyMode === "public"
                        ? "bg-white text-indigo-700 shadow-2xs dark:bg-slate-900 dark:text-indigo-400"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    <MessageSquare size={13} />
                    <span>Public Reply</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyMode("internal")}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 transition ${
                      replyMode === "internal"
                        ? "bg-amber-500 text-white shadow-2xs"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    <Lock size={13} />
                    <span>Internal Note</span>
                  </button>
                </div>

                {/* Canned Templates Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowCannedDropdown((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                  >
                    <Sparkles size={12} className="text-indigo-500" />
                    <span>Insert Template</span>
                    <ChevronDown size={12} />
                  </button>

                  {showCannedDropdown && (
                    <div className="absolute right-0 bottom-full mb-1.5 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900 z-30">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1 block">
                        Canned Responses
                      </span>
                      <div className="space-y-1">
                        {CANNED_RESPONSES.map((tmpl, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setReplyMessage(tmpl.text);
                              setShowCannedDropdown(false);
                            }}
                            className="w-full text-left rounded-xl p-2 text-xs hover:bg-indigo-50 hover:text-indigo-700 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-300 transition"
                          >
                            <p className="font-bold text-slate-800 dark:text-slate-200">{tmpl.label}</p>
                            <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">{tmpl.text}</p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Textarea */}
              <div
                className={`relative rounded-2xl border p-2.5 transition ${
                  replyMode === "internal"
                    ? "border-amber-300 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/20"
                    : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                }`}
              >
                {replyMode === "internal" && (
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1">
                    <Lock size={10} /> Private Note: Visible strictly to HR team
                  </div>
                )}
                <textarea
                  rows={3}
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    replyMode === "internal"
                      ? "Add private investigation findings, verification status, or handoff comments..."
                      : "Type your official response to the employee (Ctrl + Enter to send)..."
                  }
                  className="w-full resize-none bg-transparent text-xs text-slate-900 outline-none dark:text-white placeholder:text-slate-400"
                />

                {/* Staged Attachments */}
                {replyAttachments.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 border-t border-slate-100 dark:border-slate-800 pt-2">
                    {replyAttachments.map((att) => (
                      <span
                        key={att.id}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2 py-0.5 text-[10.5px] font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                      >
                        <FileText size={11} />
                        <span className="font-mono">{att.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveAttachment(att.id)}
                          className="hover:text-rose-600"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Composer footer */}
                <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2 mt-1">
                  <button
                    type="button"
                    onClick={handleAddSampleAttachment}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                  >
                    <Paperclip size={13} />
                    <span>Attach Resolution Proof</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <span className="hidden sm:inline text-[10px] text-slate-400">
                      Ctrl + Enter
                    </span>
                    <button
                      type="button"
                      disabled={isSubmittingReply}
                      onClick={handleSendReply}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold text-white shadow-md transition active:scale-95 ${
                        replyMode === "internal"
                          ? "bg-amber-600 hover:bg-amber-700 shadow-amber-600/30"
                          : "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/30"
                      }`}
                    >
                      <Send size={13} />
                      <span>{replyMode === "internal" ? "Add Internal Note" : "Send Reply"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar (SLA, Context & Actions) - 32% */}
          <div className="lg:col-span-4 bg-slate-50/40 p-4 sm:p-5 space-y-4 overflow-y-auto dark:bg-slate-900/40">
            {/* SLA Radar Card */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  SLA Target & Radar
                </span>
                <Clock
                  size={15}
                  className={
                    slaInfo.level === "breached"
                      ? "text-rose-500 animate-pulse"
                      : slaInfo.level === "critical"
                      ? "text-rose-500"
                      : slaInfo.level === "warning"
                      ? "text-amber-500"
                      : "text-emerald-500"
                  }
                />
              </div>

              <div className="mt-2.5">
                <div className="flex items-baseline gap-2">
                  <span
                    className={`font-mono text-xl font-black ${
                      slaInfo.level === "breached"
                        ? "text-rose-600 dark:text-rose-400"
                        : slaInfo.level === "critical"
                        ? "text-rose-600 dark:text-rose-400"
                        : slaInfo.level === "warning"
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {slaInfo.text}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Standard Resolution: {ticket.slaDueHours} Hours SLA policy
                </p>
              </div>

              {/* Status Switcher Quick Buttons */}
              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Update Ticket State
                </span>
                <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => handleStatusChange("open")}
                    className={`rounded-xl border p-2 text-center transition ${
                      ticket.status === "open"
                        ? "border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 font-bold"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange("in_progress")}
                    className={`rounded-xl border p-2 text-center transition ${
                      ticket.status === "in_progress"
                        ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 font-bold"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    In Progress
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange("resolved")}
                    className={`col-span-2 rounded-xl border p-2 text-center flex items-center justify-center gap-1.5 transition ${
                      ticket.status === "resolved"
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    <CheckCircle2 size={13} />
                    <span>Mark as Resolved</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Assigned Specialist */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Assigned HR Specialist
                </span>
                <UserCheck size={14} className="text-slate-400" />
              </div>

              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <UserAvatar name={ticket.assignedToAgent || "Unassigned"} size="sm" shape="circle" />
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {ticket.assignedToAgent || "Unassigned Queue"}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {ticket.assignedToAgentRole || "Desk Escalation"}
                  </p>
                </div>
              </div>

              {/* Reassign dropdown options */}
              <div className="mt-2.5 space-y-1">
                <span className="text-[10px] font-semibold text-slate-400 block">
                  Quick Reassign:
                </span>
                {AVAILABLE_AGENTS.map((agent) => (
                  <button
                    key={agent.name}
                    type="button"
                    onClick={() => handleAssignAgent(agent)}
                    className={`w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[11px] text-left transition ${
                      ticket.assignedToAgent === agent.name
                        ? "bg-indigo-50 font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
                    }`}
                  >
                    <span>{agent.name}</span>
                    {ticket.assignedToAgent === agent.name && <Check size={12} />}
                  </button>
                ))}
              </div>
            </div>

            {/* Employee 360 Context Card */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                Employee 360° Profile
              </span>

              {ticket.isAnonymous ? (
                <div className="rounded-xl border border-purple-200 bg-purple-50/50 p-3 text-xs dark:border-purple-900/40 dark:bg-purple-950/20">
                  <div className="flex items-center gap-1.5 font-bold text-purple-900 dark:text-purple-300">
                    <ShieldCheck size={14} /> Identity Redacted
                  </div>
                  <p className="mt-1 text-[11px] text-purple-800/80 dark:text-purple-400/80">
                    This inquiry was submitted under corporate Ethics & Whistleblower protection. Personal identifying markers are masked.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center gap-2.5">
                    <UserAvatar name={ticket.employeeName} size="md" shape="circle" />
                    <div>
                      <h4 className="font-extrabold text-slate-900 dark:text-white">
                        {ticket.employeeName}
                      </h4>
                      <p className="text-[10.5px] font-mono text-indigo-600 dark:text-indigo-400">
                        {ticket.employeeId}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Briefcase size={12} className="text-slate-400 shrink-0" />
                      <span className="truncate">{ticket.designation || "Workforce Member"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building2 size={12} className="text-slate-400 shrink-0" />
                      <span className="truncate">{ticket.department}</span>
                    </div>
                    {ticket.employeeEmail && (
                      <div className="flex items-center gap-2">
                        <Mail size={12} className="text-slate-400 shrink-0" />
                        <span className="truncate font-mono">{ticket.employeeEmail}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-white px-5 py-3 dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[11px] text-slate-400">
            Dynamite HRSD Helpdesk Protocol v2.4 • SLA Monitored
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 transition"
          >
            Close Workspace
          </button>
        </div>
      </div>
    </div>
  );
}

