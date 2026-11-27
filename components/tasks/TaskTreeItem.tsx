"use client";

import React, { useState } from "react";
import {
  ChevronRight,
  ChevronDown,
  Plus,
  Clock,
  AlertTriangle,
  User,
  CheckCircle2,
  FileText,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import { Task, TaskPriority, TaskSeverity, TaskStatus } from "@/types/task";
import { UserAvatar } from "@/components/common/UserAvatar";

interface TaskTreeItemProps {
  task: Task;
  onSelectTask: (task: Task) => void;
  onAddSubtask: (parentTask: Task) => void;
  onClaimTask: (task: Task) => void;
  currentUserId?: string;
}

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  urgent: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900",
  high: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900",
  medium: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900",
  low: "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
};

const SEVERITY_COLORS: Record<TaskSeverity, string> = {
  blocker: "bg-red-600 text-white animate-pulse",
  critical: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
  major: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  moderate: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  minor: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

const STATUS_COLORS: Record<TaskStatus, { bg: string; text: string }> = {
  backlog: { bg: "bg-slate-100 dark:bg-slate-800", text: "text-slate-600 dark:text-slate-400" },
  todo: { bg: "bg-blue-50 dark:bg-blue-950/50", text: "text-blue-700 dark:text-blue-400" },
  in_progress: { bg: "bg-indigo-50 dark:bg-indigo-950/50", text: "text-indigo-700 dark:text-indigo-400" },
  in_review: { bg: "bg-purple-50 dark:bg-purple-950/50", text: "text-purple-700 dark:text-purple-400" },
  blocked: { bg: "bg-rose-50 dark:bg-rose-950/50", text: "text-rose-700 dark:text-rose-400" },
  done: { bg: "bg-emerald-50 dark:bg-emerald-950/50", text: "text-emerald-700 dark:text-emerald-400" },
};

export function TaskTreeItem({
  task,
  onSelectTask,
  onAddSubtask,
  onClaimTask,
  currentUserId,
}: TaskTreeItemProps) {
  const [expanded, setExpanded] = useState(true);
  const hasSubtasks = Boolean(task.subtasks && task.subtasks.length > 0);

  const statusStyle = STATUS_COLORS[task.status] || STATUS_COLORS.backlog;

  return (
    <div className="relative">
      {/* Node Row */}
      <div
        className={`group relative flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white p-3.5 transition-all hover:border-indigo-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 ${
          task.depth > 0 ? "ml-6" : ""
        }`}
      >
        {/* Left connector visual for nested tree nodes */}
        {task.depth > 0 && (
          <div className="absolute -left-4 top-1/2 h-[1px] w-4 bg-slate-300 dark:bg-slate-700" />
        )}

        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Expand/Collapse Toggle */}
          {hasSubtasks ? (
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
            >
              {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          ) : (
            <div className="h-6 w-6 shrink-0 flex items-center justify-center">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
            </div>
          )}

          {/* Code badge */}
          <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0">
            {task.code}
          </span>

          {/* Title & Role badge */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectTask(task)}
                className="truncate text-left text-xs font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 cursor-pointer"
              >
                {task.title}
              </button>

              <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 uppercase tracking-wider dark:bg-slate-800 dark:text-slate-300">
                {task.roleSpecialization}
              </span>

              {task.isLeaveConflict && (
                <span
                  title={task.leaveConflictNote || "Assignee on leave"}
                  className="shrink-0 flex items-center gap-1 rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800"
                >
                  <ShieldAlert size={11} />
                  <span>Leave Conflict</span>
                </span>
              )}
            </div>

            {/* Sub-line metadata */}
            <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-400">
              <span>Due: {task.dueDate || "No deadline"}</span>
              <span>•</span>
              <span>{task.estimatedHours}h est. ({task.actualHours || 0}h logged)</span>
              {hasSubtasks && (
                <>
                  <span>•</span>
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                    {task.subtasks.length} sub-tasks ({task.progressPercent}%)
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Details: Progress, Badges & Actions */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Progress Mini Bar */}
          <div className="hidden sm:flex flex-col items-end w-20">
            <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
              {task.progressPercent}%
            </span>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${task.progressPercent}%` }}
              />
            </div>
          </div>

          {/* Priority Pill */}
          <span
            className={`rounded-md border px-2 py-0.5 text-[10px] font-bold capitalize ${
              PRIORITY_COLORS[task.priority]
            }`}
          >
            {task.priority}
          </span>

          {/* Status Pill */}
          <span
            className={`rounded-md px-2 py-0.5 text-[10px] font-bold capitalize ${statusStyle.bg} ${statusStyle.text}`}
          >
            {task.status.replace("_", " ")}
          </span>

          {/* Assignee Avatar */}
          {task.assigneeId ? (
            <div className="flex items-center gap-1.5" title={`Assigned to ${task.assigneeName}`}>
              <UserAvatar
                name={task.assigneeName || "Employee"}
                src={task.assigneeAvatar}
                size="sm"
                className="h-6 w-6 rounded-md ring-1 ring-slate-200 dark:ring-slate-700"
              />
              <span className="hidden md:inline text-xs font-semibold text-slate-700 dark:text-slate-300 max-w-[100px] truncate">
                {task.assigneeName?.split(" ")[0]}
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onClaimTask(task)}
              className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs hover:bg-emerald-500 transition active:scale-95 cursor-pointer"
            >
              <span>Claim</span>
            </button>
          )}

          {/* Action CTAs */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onAddSubtask(task)}
              title="Add child sub-task under this node"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400 cursor-pointer"
            >
              <Plus size={14} />
            </button>

            <button
              type="button"
              onClick={() => onSelectTask(task)}
              title="Inspect task details & stopwatch"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400 cursor-pointer"
            >
              <ExternalLink size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Recursive Children Rendering */}
      {hasSubtasks && expanded && (
        <div className="relative mt-2 space-y-2 pl-4 border-l-2 border-slate-200 dark:border-slate-800 ml-4">
          {task.subtasks.map((sub) => (
            <TaskTreeItem
              key={sub.id}
              task={sub}
              onSelectTask={onSelectTask}
              onAddSubtask={onAddSubtask}
              onClaimTask={onClaimTask}
              currentUserId={currentUserId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
