"use client";

import React, { useState } from "react";
import { Task, TaskStatus } from "@/types/task";
import { Clock, CheckCircle2, Play, AlertCircle, Calendar, ArrowRight } from "lucide-react";

interface MyTasksViewProps {
  myTasks: Task[];
  onSelectTask: (task: Task) => void;
  onUpdateStatus: (taskId: string, newStatus: TaskStatus) => void;
}

export function MyTasksView({
  myTasks,
  onSelectTask,
  onUpdateStatus,
}: MyTasksViewProps) {
  const [filter, setFilter] = useState<"all" | "active" | "done">("active");

  const now = new Date().toISOString().slice(0, 10);

  const filtered = myTasks.filter((t) => {
    if (filter === "active") return t.status !== "done";
    if (filter === "done") return t.status === "done";
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Top Filter Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setFilter("active")}
            className={`rounded-lg px-3 py-1 text-xs font-bold transition cursor-pointer ${
              filter === "active"
                ? "bg-white text-indigo-700 shadow-2xs dark:bg-slate-900 dark:text-indigo-400"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Active Work ({myTasks.filter((t) => t.status !== "done").length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("done")}
            className={`rounded-lg px-3 py-1 text-xs font-bold transition cursor-pointer ${
              filter === "done"
                ? "bg-white text-emerald-700 shadow-2xs dark:bg-slate-900 dark:text-emerald-400"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Completed ({myTasks.filter((t) => t.status === "done").length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-lg px-3 py-1 text-xs font-bold transition cursor-pointer ${
              filter === "all"
                ? "bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-white"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            All Assigned ({myTasks.length})
          </button>
        </div>

        <span className="text-xs text-slate-400">
          Personalized Focus Mode
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-800">
          <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-2" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            {filter === "active"
              ? "All Caught Up! No Active Tasks Pending"
              : "No Tasks Found"}
          </h3>
          <p className="mt-1 text-xs text-slate-400 max-w-sm">
            Visit the Unassigned Task Pool to claim open work or coordinate with your team lead.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((task) => {
            const isOverdue = task.status !== "done" && task.dueDate && task.dueDate < now;

            return (
              <div
                key={task.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-4 shadow-2xs transition ${
                  isOverdue
                    ? "border-rose-300 bg-rose-50/30 dark:border-rose-900 dark:bg-rose-950/20"
                    : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-bold text-xs ${
                      task.status === "done"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        : "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                    }`}
                  >
                    {task.progressPercent}%
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">
                        {task.code}
                      </span>
                      <h3
                        onClick={() => onSelectTask(task)}
                        className="text-sm font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 cursor-pointer truncate"
                      >
                        {task.title}
                      </h3>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={12} />
                        <span>{task.actualHours || 0}h logged of {task.estimatedHours}h</span>
                      </span>
                      <span>•</span>
                      <span
                        className={`flex items-center gap-1 font-semibold ${
                          isOverdue ? "text-rose-600 dark:text-rose-400" : ""
                        }`}
                      >
                        <Calendar size={12} />
                        <span>Due: {task.dueDate || "No deadline"}</span>
                        {isOverdue && <span>(Overdue!)</span>}
                      </span>
                      <span>•</span>
                      <span className="capitalize font-bold text-indigo-600 dark:text-indigo-400">
                        {task.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {task.status !== "done" ? (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(task.id, "done")}
                      className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-500 transition cursor-pointer"
                    >
                      <CheckCircle2 size={13} />
                      <span>Mark Complete</span>
                    </button>
                  ) : (
                    <span className="rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      Verified Complete
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectTask(task)}
                    className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
                  >
                    <span>Details & Stopwatch</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
