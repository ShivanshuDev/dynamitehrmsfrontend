"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Play,
  Square,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Download,
  Plus,
  Send,
  FileText,
  ShieldCheck,
  ShieldAlert,
  User,
  ExternalLink,
  Target,
  Sparkles,
  BellRing,
  Lock,
  AlertCircle,
} from "lucide-react";
import { Task, TaskStatus, TaskTimeLog, TaskComment } from "@/types/task";
import { taskService } from "@/services/task.service";
import { taskNotificationService } from "@/services/taskNotification.service";
import { generateTaskDossierPdf } from "@/lib/pdf/generateTaskDossierPdf";
import { UserAvatar } from "@/components/common/UserAvatar";
import { useAuth } from "@/providers/AuthProvider";
import toast from "react-hot-toast";

interface TaskDetailModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onTaskUpdated: () => void;
  onAddSubtask: (task: Task) => void;
}

export function TaskDetailModal({
  task,
  isOpen,
  onClose,
  onTaskUpdated,
  onAddSubtask,
}: TaskDetailModalProps) {
  const { user } = useAuth();
  const [activeTask, setActiveTask] = useState<Task | null>(task);

  // Stopwatch state
  const [stopwatchRunning, setStopwatchRunning] = useState(false);
  const [stopwatchSeconds, setStopwatchSeconds] = useState(0);
  const [stopwatchNote, setStopwatchNote] = useState("");
  const [isBillable, setIsBillable] = useState(true);

  // Discussion state
  const [newComment, setNewComment] = useState("");

  // Blocker & Issue reporting state
  const [isBlockerDialogOpen, setIsBlockerDialogOpen] = useState(false);
  const [blockerReasonInput, setBlockerReasonInput] = useState("");

  useEffect(() => {
    setActiveTask(task);
  }, [task]);

  // Stopwatch ticking
  useEffect(() => {
    if (!stopwatchRunning) return;
    const timer = setInterval(() => {
      setStopwatchSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [stopwatchRunning]);

  if (!isOpen || !activeTask) return null;

  const formatSec = (total: number) => {
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleStatusChange = async (newStatus: TaskStatus, customReason?: string) => {
    try {
      const updated = await taskService.updateTaskStatus(
        activeTask.id,
        newStatus,
        customReason,
        user?.name || "Team Member"
      );
      setActiveTask(updated);
      toast.success(`Task status transitioned to ${newStatus.replace("_", " ")}`);
      onTaskUpdated();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleReportBlockerSubmit = async () => {
    if (!blockerReasonInput.trim()) {
      toast.error("Please enter a description for the blocker / issue.");
      return;
    }
    await handleStatusChange("blocked", blockerReasonInput.trim());
    setIsBlockerDialogOpen(false);
    setBlockerReasonInput("");
    toast.success(
      `Blocker alert dispatched privately to assignee (${activeTask.assigneeName || "designated assignee"})!`
    );
  };

  const handleSendManualTimeReminder = () => {
    taskNotificationService.notifyTimeBudget(activeTask);
    toast.success(
      `Time reminder notification sent privately to ${activeTask.assigneeName || "assignee"}. No one else receives this alert.`
    );
  };

  const handleStopwatchStart = async () => {
    setStopwatchRunning(true);
    if (activeTask.status === "todo" || activeTask.status === "backlog") {
      await handleStatusChange("in_progress");
    } else {
      taskNotificationService.notifyWorkStarted(activeTask, user?.name);
    }
    toast.success("Task execution stopwatch started! Work reminder sent to assignee.");
  };

  const handleStopwatchSave = async () => {
    setStopwatchRunning(false);
    const hours = Math.max(0.1, Number((stopwatchSeconds / 3600).toFixed(2)));

    try {
      await taskService.logTime(activeTask.id, {
        employeeId: user?.id || "EMP-001",
        employeeName: user?.name || "Active Team Member",
        hours,
        date: new Date().toISOString().slice(0, 10),
        note: stopwatchNote.trim() || "Active coding/testing sprint session",
        isBillable,
      });

      toast.success(`Logged ${hours} hours to task and overtime ledger!`);
      setStopwatchSeconds(0);
      setStopwatchNote("");

      // Reload task
      const fresh = await taskService.getTaskById(activeTask.id);
      if (fresh) setActiveTask(fresh);
      onTaskUpdated();
    } catch {
      toast.error("Failed to log time.");
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      await taskService.addComment(activeTask.id, {
        authorId: user?.id || "EMP-001",
        authorName: user?.name || "Team Member",
        authorRole: user?.role || "Staff",
        content: newComment.trim(),
      });
      setNewComment("");
      toast.success("Comment posted.");

      const fresh = await taskService.getTaskById(activeTask.id);
      if (fresh) setActiveTask(fresh);
      onTaskUpdated();
    } catch {
      toast.error("Failed to post comment.");
    }
  };

  const handleDownloadPdfDossier = () => {
    try {
      const doc = generateTaskDossierPdf(activeTask, "WEARDYNAMITE WORKFORCE");
      doc.save(`${activeTask.code}-Task-Dossier.pdf`);
      toast.success("Vector PDF Task Dossier exported successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF dossier.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/60 backdrop-blur-xs">
      <div className="relative h-full w-full max-w-2xl bg-white shadow-2xl dark:bg-slate-900 flex flex-col border-l border-slate-200 dark:border-slate-800 animate-in slide-in-from-right duration-200">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-black text-indigo-600 dark:text-indigo-400">
              {activeTask.code}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300 uppercase">
              {activeTask.roleSpecialization}
            </span>
            {activeTask.isLeaveConflict && (
              <span className="flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                <ShieldAlert size={12} />
                <span>Leave Conflict</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPdfDossier}
              title="Download Vector PDF Task Dossier"
              className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <Download size={13} />
              <span>Export PDF Dossier</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Title & Status */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                {activeTask.title}
              </h1>

              {/* Status Selector */}
              <div className="flex items-center gap-2">
                <select
                  value={activeTask.status}
                  onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white cursor-pointer"
                >
                  <option value="backlog">Backlog</option>
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="in_review">In Review / QA</option>
                  <option value="blocked">Blocked</option>
                  <option value="done">Done (Verified)</option>
                </select>

                {activeTask.status !== "blocked" && (
                  <button
                    type="button"
                    onClick={() => setIsBlockerDialogOpen(true)}
                    className="flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 cursor-pointer"
                    title="Report a blocker or issue. Only the assignee will receive the targeted alert."
                  >
                    <AlertTriangle size={13} />
                    <span>Report Blocker</span>
                  </button>
                )}
              </div>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {activeTask.description}
            </p>

            {/* Privacy Guarantee Badge */}
            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <Lock size={12} className="text-emerald-600 dark:text-emerald-400" />
              <span>
                Targeted Alert Guard: Only assignee (<strong>{activeTask.assigneeName || "Open"}</strong>) receives private reminders and blocker alerts.
              </span>
            </div>
          </div>

          {/* Active Blocker Alert Banner (if status is blocked) */}
          {activeTask.status === "blocked" && (
            <div className="rounded-2xl border border-rose-300 bg-rose-50/80 p-4 dark:border-rose-900 dark:bg-rose-950/50">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-900/60 dark:text-rose-300">
                    <AlertTriangle size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-rose-950 dark:text-rose-100">
                        Active Blocker / Impairment Reported
                      </h4>
                      <span className="flex items-center gap-0.5 rounded-full bg-rose-200/80 px-2 py-0.2 text-[9px] font-black text-rose-900 dark:bg-rose-900 dark:text-rose-200">
                        <Lock size={8} /> Private Assignee Alert
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-rose-800 dark:text-rose-200">
                      &ldquo;{activeTask.blockerReason || "Blocker reported. Work is paused until issue is resolved."}&rdquo;
                    </p>
                    <p className="mt-1 text-[10px] text-rose-600 dark:text-rose-400">
                      A targeted critical alert has been dispatched strictly to {activeTask.assigneeName || "the assigned employee"}. No other team members receive this notification.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleStatusChange("in_progress")}
                  className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-rose-700 transition cursor-pointer shrink-0"
                >
                  Unblock & Resume
                </button>
              </div>
            </div>
          )}

          {/* Report Blocker Inline Modal / Dialog */}
          {isBlockerDialogOpen && (
            <div className="rounded-2xl border border-rose-200 bg-white p-4 shadow-lg dark:border-rose-900/60 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-rose-100 pb-2 dark:border-rose-900/50">
                <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-bold text-xs">
                  <AlertTriangle size={15} />
                  <span>Report Blocker or Impairment for {activeTask.code}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsBlockerDialogOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="mt-3 space-y-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Specify the issue or blocking reason:
                  </label>
                  <textarea
                    rows={2}
                    value={blockerReasonInput}
                    onChange={(e) => setBlockerReasonInput(e.target.value)}
                    placeholder="e.g. Upstream API gateway returning 502, awaiting VPN credentials, UI specification missing..."
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">
                    🔒 Notification will only be sent to <strong>{activeTask.assigneeName || "Assignee"}</strong>.
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsBlockerDialogOpen(false)}
                      className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleReportBlockerSubmit}
                      className="rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-rose-700 cursor-pointer"
                    >
                      Mark Blocked & Notify Assignee
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Time Budget & SLA Warning Banner */}
          {activeTask.estimatedHours > 0 && (
            (() => {
              const usedPct = Math.round(((activeTask.actualHours || 0) / activeTask.estimatedHours) * 100);
              if (usedPct >= 100) {
                return (
                  <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 text-xs dark:border-rose-900/60 dark:bg-rose-950/40">
                    <div className="flex items-center gap-2 text-rose-800 dark:text-rose-200">
                      <AlertCircle size={16} className="text-rose-600 shrink-0" />
                      <div>
                        <span className="font-bold">Allocated Time Given Expired!</span>
                        <span className="ml-1 text-[11px] text-rose-600 dark:text-rose-300">
                          ({activeTask.actualHours}h logged of {activeTask.estimatedHours}h estimated • {usedPct}%)
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSendManualTimeReminder}
                      className="flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs hover:bg-rose-700 cursor-pointer"
                      title="Send targeted alert strictly to the assignee"
                    >
                      <BellRing size={12} />
                      <span>Send Time Alert</span>
                    </button>
                  </div>
                );
              }
              if (usedPct >= 80) {
                return (
                  <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs dark:border-amber-900/60 dark:bg-amber-950/40">
                    <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200">
                      <Clock size={16} className="text-amber-600 shrink-0" />
                      <div>
                        <span className="font-bold">Approaching Allocated Time Budget</span>
                        <span className="ml-1 text-[11px] text-amber-700 dark:text-amber-300">
                          ({activeTask.actualHours}h logged of {activeTask.estimatedHours}h • {usedPct}%)
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSendManualTimeReminder}
                      className="flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs hover:bg-amber-700 cursor-pointer"
                      title="Send targeted alert strictly to the assignee"
                    >
                      <BellRing size={12} />
                      <span>Remind Assignee</span>
                    </button>
                  </div>
                );
              }
              return null;
            })()
          )}

          {/* Live Task Stopwatch & Payroll Overtime Card */}
          <div className="rounded-2xl border border-indigo-200/90 bg-gradient-to-br from-indigo-50/60 to-purple-50/60 p-4 dark:border-indigo-900/50 dark:from-indigo-950/30 dark:to-purple-950/30">
            <div className="flex items-center justify-between border-b border-indigo-100 pb-2.5 dark:border-indigo-900/50">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  Live Task Stopwatch & Payroll Sync
                </h3>
              </div>
              <span className="font-mono text-base font-black text-indigo-700 dark:text-indigo-300">
                {formatSec(stopwatchSeconds)}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {!stopwatchRunning ? (
                <button
                  type="button"
                  onClick={handleStopwatchStart}
                  className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-500 cursor-pointer"
                >
                  <Play size={12} fill="currentColor" />
                  <span>Start Work Timer</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStopwatchRunning(false)}
                  className="flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-amber-500 cursor-pointer"
                >
                  <Square size={12} fill="currentColor" />
                  <span>Pause Timer</span>
                </button>
              )}

              {stopwatchSeconds > 0 && (
                <button
                  type="button"
                  onClick={handleStopwatchSave}
                  className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-500 cursor-pointer"
                >
                  <CheckCircle2 size={12} />
                  <span>Log {Number((stopwatchSeconds / 3600).toFixed(2))}h to Overtime Ledger</span>
                </button>
              )}
            </div>

            {stopwatchSeconds > 0 && (
              <div className="mt-3 flex items-center gap-3">
                <input
                  type="text"
                  value={stopwatchNote}
                  onChange={(e) => setStopwatchNote(e.target.value)}
                  placeholder="Note: what work did you accomplish?"
                  className="flex-1 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:outline-hidden dark:border-indigo-800 dark:bg-slate-900 dark:text-white"
                />
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={isBillable}
                    onChange={(e) => setIsBillable(e.target.checked)}
                    className="rounded-sm border-slate-300 text-indigo-600"
                  />
                  <span>Billable</span>
                </label>
              </div>
            )}
          </div>

          {/* Metadata Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Assignee</span>
              <p className="mt-1 font-bold text-slate-900 dark:text-white">
                {activeTask.assigneeName || "Open Pool"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Schedule</span>
              <p className="mt-1 font-bold text-slate-900 dark:text-white">
                {activeTask.startDate} → {activeTask.dueDate}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Hours Logged</span>
              <p className="mt-1 font-bold text-indigo-600 dark:text-indigo-400">
                {activeTask.actualHours || 0}h / {activeTask.estimatedHours}h
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/40">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Rollup Progress</span>
              <p className="mt-1 font-bold text-emerald-600 dark:text-emerald-400">
                {activeTask.progressPercent}%
              </p>
            </div>
          </div>

          {/* Subtask Tree Section */}
          <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  Nested Sub-Tasks ({activeTask.subtasks?.length || 0})
                </h3>
                <p className="text-[10px] text-slate-400">
                  Infinitely recursive tree with automatic progress rollup
                </p>
              </div>
              <button
                type="button"
                onClick={() => onAddSubtask(activeTask)}
                className="flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300 cursor-pointer"
              >
                <Plus size={13} />
                <span>Add Sub-Task</span>
              </button>
            </div>

            <div className="mt-3 space-y-2">
              {(!activeTask.subtasks || activeTask.subtasks.length === 0) ? (
                <p className="py-2 text-center text-xs text-slate-400">
                  No child sub-tasks yet. Click &quot;Add Sub-Task&quot; to break down this work.
                </p>
              ) : (
                activeTask.subtasks.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/50"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {sub.code}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {sub.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-500">
                        {sub.status.replace("_", " ")}
                      </span>
                      <span className="text-[11px] text-slate-400">({sub.progressPercent}%)</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Document Attachments */}
          <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white mb-2">
              Document Specifications & Attachments ({activeTask.attachments?.length || 0})
            </h3>
            {(!activeTask.attachments || activeTask.attachments.length === 0) ? (
              <p className="text-xs text-slate-400">No documents attached.</p>
            ) : (
              <div className="space-y-1.5">
                {activeTask.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 p-2 text-xs dark:bg-slate-800/50"
                  >
                    <div className="flex items-center gap-2">
                      <FileText size={14} className="text-indigo-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {att.name}
                      </span>
                      <span className="text-[10px] text-slate-400">({att.size})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toast.success(`Simulating download of ${att.name}`)}
                      className="text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400 cursor-pointer"
                    >
                      Download
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Collaboration Comments Stream */}
          <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white mb-3">
              Collaborative Discussion & Sign-Offs ({activeTask.comments?.length || 0})
            </h3>

            <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
              {(!activeTask.comments || activeTask.comments.length === 0) ? (
                <p className="text-xs text-slate-400">No comments yet. Start the conversation!</p>
              ) : (
                activeTask.comments.map((cm) => (
                  <div
                    key={cm.id}
                    className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {cm.authorName} ({cm.authorRole})
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(cm.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {cm.content}
                    </p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handlePostComment} className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a message, spec update, or sign-off comment..."
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-hidden"
              />
              <button
                type="submit"
                className="flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500 cursor-pointer"
              >
                <Send size={13} />
                <span>Post</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
