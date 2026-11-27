"use client";

import React from "react";
import { Task } from "@/types/task";
import { Calendar, Clock, User } from "lucide-react";
import { UserAvatar } from "@/components/common/UserAvatar";

interface TaskTimelineViewProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
}

export function TaskTimelineView({ tasks, onSelectTask }: TaskTimelineViewProps) {
  // Sort tasks by start date
  const sorted = [...tasks].sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""));

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Sprint Timeline & Milestone Gantt Schedule
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Workforce delivery windows, deadlines, and active sprint durations
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {sorted.length} Milestones
        </span>
      </div>

      <div className="mt-4 space-y-4">
        {sorted.map((task, idx) => (
          <div
            key={task.id}
            onClick={() => onSelectTask(task)}
            className="group flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 hover:border-indigo-200 hover:bg-slate-50/60 dark:border-slate-800 dark:hover:bg-slate-800/40 transition cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0 md:w-1/3">
              <span className="font-mono text-xs font-bold text-slate-500 shrink-0">
                {task.code}
              </span>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400 truncate">
                  {task.title}
                </h4>
                <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                  <span className="capitalize">{task.priority} Priority</span>
                  <span>•</span>
                  <span>{task.roleSpecialization}</span>
                </div>
              </div>
            </div>

            {/* Visual Timeline Bar */}
            <div className="flex-1 px-4">
              <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                <span>Start: {task.startDate || "N/A"}</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {task.progressPercent}% Completed
                </span>
                <span>Due: {task.dueDate || "N/A"}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-300"
                  style={{ width: `${Math.max(5, task.progressPercent)}%` }}
                />
              </div>
            </div>

            {/* Assignee & Status */}
            <div className="flex items-center justify-end gap-3 shrink-0">
              {task.assigneeName ? (
                <div className="flex items-center gap-1.5">
                  <UserAvatar
                    name={task.assigneeName}
                    src={task.assigneeAvatar}
                    size="sm"
                    className="h-6 w-6 rounded-md"
                  />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 max-w-[90px] truncate">
                    {task.assigneeName.split(" ")[0]}
                  </span>
                </div>
              ) : (
                <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                  Pool
                </span>
              )}

              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 capitalize dark:bg-slate-800 dark:text-slate-300">
                {task.status.replace("_", " ")}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
