"use client";

import React, { useState } from "react";
import {
  Bell,
  Mail,
  Smartphone,
  MessageSquare,
  AlertOctagon,
  ShieldAlert,
  Info,
  CheckCircle2,
  Pin,
  Calendar,
  Clock,
  Users,
  Paperclip,
  Download,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileText,
  Share2,
  Trash2,
  Send,
} from "lucide-react";
import {
  BroadcastMessage,
  BroadcastChannel,
  BroadcastAttachment,
} from "@/types/broadcast";
import { BroadcastService } from "@/services/broadcast.service";
import { useAuth } from "@/providers/AuthProvider";
import { useConfirm } from "@/providers/ConfirmProvider";
import { MentionParser } from "./MentionParser";
import { jsPDF } from "jspdf";
import toast from "react-hot-toast";

interface BroadcastCardProps {
  broadcast: BroadcastMessage;
  onOpenAudit: (broadcast: BroadcastMessage) => void;
  onRefresh: () => void;
  canDelete?: boolean;
}

export default function BroadcastCard({
  broadcast,
  onOpenAudit,
  onRefresh,
  canDelete = false,
}: BroadcastCardProps) {
  const { user } = useAuth();
  const { confirm: confirmDialog } = useConfirm();
  const [expanded, setExpanded] = useState(false);
  const [isAcknowledging, setIsAcknowledging] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Check if current user has already acknowledged
  const audits = BroadcastService.getAuditsForBroadcast(broadcast.id);
  const userAudit = audits.find(
    (a) =>
      (user?.id && a.employeeId === user.id) ||
      (user?.email && a.employeeEmail.toLowerCase() === user.email.toLowerCase())
  );
  const hasUserAcknowledged = userAudit?.status === "acknowledged";

  const handleAcknowledge = () => {
    if (!user) return;
    setIsAcknowledging(true);
    setTimeout(() => {
      BroadcastService.acknowledgeBroadcast(
        broadcast.id,
        user.id || "current-user",
        "Acknowledged via Corporate Portal"
      );
      setIsAcknowledging(false);
      toast.success("Electronic sign-off confirmed!");
      onRefresh();
    }, 400);
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.href);
      setCopied(true);
      toast.success("Link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadAttachment = (att: BroadcastAttachment) => {
    const url =
      att.dataUrl ||
      `data:text/plain;charset=utf-8,${encodeURIComponent(
        `Wear Dynamite Enterprise Communications Repository\nDocument: ${att.name}\nSize: ${att.size}\nType: ${att.type}\nDispatched via Dynamite HRMS Broadcast Gateway\nTimestamp: ${new Date().toISOString()}`
      )}`;
    const a = document.createElement("a");
    a.href = url;
    a.download = att.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success(`Downloaded: ${att.name}`);
  };

  const handleExportPdf = () => {
    try {
      const doc = new jsPDF();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("WEAR DYNAMITE HRMS", 20, 20);

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("OFFICIAL CORPORATE CIRCULAR & EXECUTIVE BULLETIN", 20, 26);
      doc.setLineWidth(0.5);
      doc.line(20, 29, 190, 29);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.text(`Subject: ${broadcast.title}`, 20, 38);

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.text(`Ref ID: ${broadcast.id}`, 20, 45);
      doc.text(`Priority: ${broadcast.priority.toUpperCase()}`, 70, 45);
      doc.text(`Category: ${broadcast.category.replace("_", " ").toUpperCase()}`, 120, 45);
      doc.text(`Date: ${new Date(broadcast.createdAt).toLocaleString()}`, 20, 51);
      doc.text(`Sender: ${broadcast.sender.name} (${broadcast.sender.role})`, 20, 57);
      doc.text(`Target Scope: ${broadcast.audience.targetType.toUpperCase()} (${broadcast.targetRecipientCount} Recipients)`, 20, 63);

      doc.line(20, 67, 190, 67);

      doc.setFont("helvetica", "bold");
      doc.text("EXECUTIVE BULLETIN CONTENT:", 20, 75);

      doc.setFont("helvetica", "normal");
      const splitContent = doc.splitTextToSize(broadcast.content, 170);
      doc.text(splitContent, 20, 82);

      let currentY = 82 + splitContent.length * 5 + 10;

      if (broadcast.attachments && broadcast.attachments.length > 0) {
        doc.setFont("helvetica", "bold");
        doc.text("ATTACHED STATUTORY FILES & RUNBOOKS:", 20, currentY);
        currentY += 6;
        doc.setFont("helvetica", "normal");
        broadcast.attachments.forEach((att) => {
          doc.text(`• ${att.name} (${att.size})`, 24, currentY);
          currentY += 5;
        });
        currentY += 5;
      }

      if (broadcast.requireAcknowledgment) {
        doc.setFont("helvetica", "bold");
        doc.text("COMPLIANCE & LEGAL ACKNOWLEDGMENT AUDIT:", 20, currentY);
        currentY += 6;
        doc.setFont("helvetica", "normal");
        doc.text(
          `Status: Mandatory Sign-off Required. Total Acknowledged: ${broadcast.totalAcknowledged} / ${broadcast.targetRecipientCount} (${Math.round(
            (broadcast.totalAcknowledged / Math.max(1, broadcast.targetRecipientCount)) * 100
          )}%)`,
          24,
          currentY
        );
      }

      doc.setFontSize(8);
      doc.setTextColor(130, 130, 130);
      doc.text(
        "Confidential • Generated by Dynamite HRMS Multi-Channel Communications Gateway",
        20,
        285
      );

      doc.save(`Corporate_Bulletin_${broadcast.id}.pdf`);
      toast.success("Official PDF Circular downloaded");
    } catch {
      toast.error("Failed to generate PDF circular");
    }
  };

  const handleToggleReaction = (emoji: string, label: string) => {
    if (!user) return;
    BroadcastService.toggleReaction(broadcast.id, emoji, user.id || "current-user", label);
    onRefresh();
  };

  const handleTogglePin = () => {
    const newPinned = BroadcastService.togglePin(broadcast.id);
    toast.success(newPinned ? "Bulletin pinned to top" : "Bulletin unpinned");
    onRefresh();
  };

  const handleDelete = async () => {
    const ok = await confirmDialog({
      title: "Delete Broadcast Dispatch",
      message: "Are you sure you want to permanently delete this broadcast dispatch?",
      confirmText: "Delete Dispatch",
      isDestructive: true,
    });
    if (!ok) return;

    BroadcastService.deleteBroadcast(broadcast.id);
    toast.success("Broadcast removed");
    onRefresh();
  };

  const handleAddComment = () => {
    if (!commentText.trim() || !user) return;
    setIsSubmittingComment(true);
    setTimeout(() => {
      BroadcastService.addComment(broadcast.id, {
        employeeId: user.id || "current-user",
        employeeName: user.name || "Enterprise Employee",
        employeeAvatar: user.avatar,
        employeeRole: user.designation || user.role,
        department: user.department,
        content: commentText.trim(),
      });
      setCommentText("");
      setIsSubmittingComment(false);
      toast.success("Comment posted");
      onRefresh();
    }, 300);
  };

  // Priority Styles
  const priorityConfig = {
    critical: {
      border: "border-rose-500/80 dark:border-rose-600/80",
      accentBg: "bg-rose-500",
      badge: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-900/60",
      icon: AlertOctagon,
      label: "Critical Alert",
    },
    high: {
      border: "border-amber-400 dark:border-amber-600",
      accentBg: "bg-amber-500",
      badge: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-900/60",
      icon: ShieldAlert,
      label: "High Priority",
    },
    normal: {
      border: "border-blue-300 dark:border-blue-700/60",
      accentBg: "bg-blue-500",
      badge: "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-900/60",
      icon: Info,
      label: "Notice",
    },
    low: {
      border: "border-slate-200 dark:border-slate-800",
      accentBg: "bg-emerald-500",
      badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60",
      icon: CheckCircle2,
      label: "General Update",
    },
  }[broadcast.priority];

  const PriorityIcon = priorityConfig.icon;

  const channelTitles: Record<BroadcastChannel, string> = {
    in_app: "In-App Banner & Bell",
    email: "Corporate Email",
    push: "Mobile Push Notification",
    sms: "SMS Alert",
  };

  const getChannelIcon = (ch: BroadcastChannel) => {
    switch (ch) {
      case "in_app":
        return <Bell className="w-3.5 h-3.5" />;
      case "email":
        return <Mail className="w-3.5 h-3.5" />;
      case "push":
        return <Smartphone className="w-3.5 h-3.5" />;
      case "sms":
        return <MessageSquare className="w-3.5 h-3.5" />;
    }
  };

  const ackPercentage =
    broadcast.targetRecipientCount > 0
      ? Math.round((broadcast.totalAcknowledged / broadcast.targetRecipientCount) * 100)
      : 0;

  return (
    <div
      className={`relative bg-white dark:bg-slate-900 rounded-2xl border ${priorityConfig.border} shadow-sm hover:shadow-md transition duration-200 overflow-hidden flex flex-col`}
    >
      {/* Top Accent Stripe for critical/high priorities */}
      <div className={`h-1.5 w-full ${priorityConfig.accentBg}`} />

      <div className="p-5 sm:p-6 space-y-4 flex-1">
        {/* Top Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePin}
              className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md transition shadow-xs ${
                broadcast.pinned
                  ? "bg-amber-500 text-white hover:bg-amber-600"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-amber-600"
              }`}
              title={broadcast.pinned ? "Pinned to Top (Click to Unpin)" : "Click to Pin to Top"}
            >
              <Pin className="w-3 h-3 fill-current" />
              <span>{broadcast.pinned ? "Pinned" : "Pin"}</span>
            </button>

            <span
              className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${priorityConfig.badge}`}
            >
              <PriorityIcon className="w-3 h-3" />
              {priorityConfig.label}
            </span>

            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 uppercase tracking-wide">
              {broadcast.category.replace("_", " ")}
            </span>
          </div>

          {/* Delivery Channels */}
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-medium mr-1 hidden sm:inline">Dispatched on:</span>
            {broadcast.channels.map((ch) => (
              <div
                key={ch}
                title={channelTitles[ch]}
                className="p-1 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                {getChannelIcon(ch)}
              </div>
            ))}
          </div>
        </div>

        {/* Title & Summary */}
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
            {broadcast.title}
          </h3>
          {broadcast.summary && (
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
              {broadcast.summary}
            </p>
          )}
        </div>

        {/* Cover Banner Image (if available) */}
        {broadcast.bannerImage && (
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-48">
            <img
              src={broadcast.bannerImage}
              alt={broadcast.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Body Content with MentionParser & Expand/Collapse */}
        <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
          <div className={expanded ? "whitespace-pre-wrap" : "line-clamp-3 whitespace-pre-wrap"}>
            <MentionParser content={broadcast.content} mentions={broadcast.mentions} />
          </div>
          {broadcast.content.length > 180 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-2 text-indigo-600 dark:text-indigo-400 font-semibold hover:underline inline-flex items-center gap-1 text-xs"
            >
              {expanded ? (
                <>
                  Show Less <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Read Full Announcement <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          )}
        </div>

        {/* Action Button & Attachments */}
        {(broadcast.actionButton || (broadcast.attachments && broadcast.attachments.length > 0)) && (
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {broadcast.actionButton && (
              <a
                href={broadcast.actionButton.url}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-xs transition ${
                  broadcast.actionButton.variant === "danger"
                    ? "bg-rose-600 hover:bg-rose-700 text-white"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white"
                }`}
              >
                {broadcast.actionButton.label}
                <ExternalLink className="w-3 h-3" />
              </a>
            )}

            {broadcast.attachments?.map((att) => (
              <button
                key={att.id}
                type="button"
                onClick={() => handleDownloadAttachment(att)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/60 dark:bg-indigo-950/30 text-xs text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 transition cursor-pointer shadow-xs"
                title={`Click to download ${att.name}`}
              >
                <Paperclip className="w-3.5 h-3.5 text-indigo-500" />
                <span className="font-semibold truncate max-w-[150px]">{att.name}</span>
                <span className="text-[10px] text-indigo-400">({att.size})</span>
                <Download className="w-3 h-3 text-indigo-600 ml-0.5" />
              </button>
            ))}
          </div>
        )}

        {/* Tags */}
        {broadcast.tags && broadcast.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {broadcast.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Compliance Sign-off & Audit Box */}
        {broadcast.requireAcknowledgment && (
          <div className="p-3.5 rounded-xl border border-indigo-100 dark:border-indigo-950/60 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Compliance Sign-Off Required
                </span>
                {broadcast.acknowledgmentDeadline && (
                  <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Due by {new Date(broadcast.acknowledgmentDeadline).toLocaleDateString()}
                  </span>
                )}
              </div>

              {/* Individual Acknowledgment CTA */}
              {hasUserAcknowledged ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  You Acknowledged
                </span>
              ) : (
                <button
                  onClick={handleAcknowledge}
                  disabled={isAcknowledging}
                  className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition disabled:opacity-50"
                >
                  {isAcknowledging ? "Signing..." : "I Acknowledge & Confirm"}
                </button>
              )}
            </div>

            {/* Progress Bar & Roster trigger */}
            <div className="flex items-center gap-3 pt-1">
              <div className="flex-1 bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${ackPercentage}%` }}
                />
              </div>
              <button
                onClick={() => onOpenAudit(broadcast)}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
              >
                {broadcast.totalAcknowledged} / {broadcast.targetRecipientCount} Signed (
                {ackPercentage}%) • View Roster →
              </button>
            </div>
          </div>
        )}

        {/* Social Reactions Bar & Engagement Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { emoji: "👍", label: "Agree" },
              { emoji: "❤️", label: "Love" },
              { emoji: "👏", label: "Kudos" },
              { emoji: "💡", label: "Insightful" },
              { emoji: "⚠️", label: "Urgent" },
            ].map((re) => {
              const existing = broadcast.reactions?.find((r) => r.emoji === re.emoji);
              const hasReacted = existing?.users.includes(user?.id || "current-user") || false;

              return (
                <button
                  key={re.emoji}
                  type="button"
                  onClick={() => handleToggleReaction(re.emoji, re.label)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
                    hasReacted
                      ? "bg-indigo-50 border-indigo-300 text-indigo-700 dark:bg-indigo-950/60 dark:border-indigo-700 dark:text-indigo-300"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
                  }`}
                  title={`${re.label}: ${existing?.count || 0}`}
                >
                  <span>{re.emoji}</span>
                  <span className="text-[11px] font-bold">{existing?.count || 0}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {broadcast.allowComments !== false && (
              <button
                type="button"
                onClick={() => setShowComments(!showComments)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                  showComments
                    ? "bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Discussion ({broadcast.comments?.length || 0})</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExportPdf}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-rose-600 transition"
              title="Download Official PDF Circular"
            >
              <FileText className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Comments Stream Drawer */}
        {showComments && broadcast.allowComments !== false && (
          <div className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3 animate-fadeIn">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
              Employee Comments & Q&A ({broadcast.comments?.length || 0})
            </span>

            {broadcast.comments && broadcast.comments.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                {broadcast.comments.map((cm) => (
                  <div
                    key={cm.id}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {cm.employeeName}
                        <span className="font-normal text-slate-400 text-[10px] ml-1.5">
                          {cm.employeeRole || cm.department}
                        </span>
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(cm.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700 dark:text-slate-300 leading-relaxed">
                      {cm.content}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-slate-400">
                No comments posted yet. Be the first to share questions or feedback.
              </p>
            )}

            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                placeholder="Write a comment or question..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleAddComment();
                  }
                }}
                className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={handleAddComment}
                disabled={isSubmittingComment || !commentText.trim()}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer: Sender, Target Scope & Action Links */}
      <div className="px-5 py-3 sm:px-6 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        {/* Sender details */}
        <div className="flex items-center gap-2">
          {broadcast.sender.avatar ? (
            <img
              src={broadcast.sender.avatar}
              alt={broadcast.sender.name}
              className="w-6 h-6 rounded-full object-cover"
            />
          ) : (
            <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold flex items-center justify-center text-[10px]">
              {broadcast.sender.name.slice(0, 2).toUpperCase()}
            </div>
          )}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {broadcast.sender.name}
          </span>
          <span className="text-slate-400">• {broadcast.sender.role}</span>
          <span className="text-slate-400">
            • {new Date(broadcast.createdAt).toLocaleDateString()}
          </span>
        </div>

        {/* Audience Scope & Actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 text-[11px] font-medium bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md text-slate-600 dark:text-slate-300">
            <Users className="w-3 h-3 text-slate-400" />
            <span>
              Target:{" "}
              {broadcast.audience.targetType === "all"
                ? "Company-Wide"
                : broadcast.audience.targetType.toUpperCase()}{" "}
              ({broadcast.targetRecipientCount})
            </span>
          </div>

          <button
            onClick={handleCopyLink}
            className="hover:text-slate-800 dark:hover:text-slate-200 p-1 transition"
            title="Copy broadcast reference"
          >
            {copied ? (
              <span className="text-emerald-600 font-bold text-[10px]">Copied!</span>
            ) : (
              <Share2 className="w-3.5 h-3.5" />
            )}
          </button>

          {canDelete && (
            <button
              onClick={handleDelete}
              className="p-1 text-slate-400 hover:text-rose-600 transition"
              title="Delete this broadcast"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
