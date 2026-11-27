"use client";

import React from "react";
import { Task, TaskStatus } from "@/types/task";
import { UserAvatar } from "@/components/common/UserAvatar";
import { ArrowRight, Clock, ShieldAlert, Plus } from "lucide-react";
import toast from "react-hot-toast";

interface TaskKanbanViewProps {
  tasks: Task[]; // Flat list of all tasks & subtasks
  onSelectTask: (task: Task) => void;
  onUpdateStatus: (taskId: string, newStatus: TaskStatus) => void;
  onClaimTask: (task: Task) => void;
}

const COLUMNS: Array<{ id: TaskStatus; label: string; color: string }> = [
  { id: "backlog", label: "Open Backlog", color: "border-slate-300 dark:border-slate-700" },
  { id: "todo", label: "To Do / Sprint", color: "border-blue-400 dark:border-blue-700" },
  { id: "in_progress", label: "In Progress", color: "border-indigo-500 dark:border-indigo-600" },
  { id: "in_review", label: "In Review / QA", color: "border-purple-500 dark:border-purple-600" },
  { id: "done", label: "Done / Verified", color: "border-emerald-500 dark:border-emerald-600" },
];

const NEXT_STATUS: Record<TaskStatus, TaskStatus | null> = {
  backlog: "todo",
  todo: "in_progress",
  in_progress: "in_review",
  in_review: "done",
  blocked: "in_progress",
  done: null,
};

export function TaskKanbanView({
  tasks,
  onSelectTask,
  onUpdateStatus,
  onClaimTask,
}: TaskKanbanViewProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.id);

        return (
          <div
            key={col.id}
            className="flex flex-col rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50 min-w-[240px]"
          >
            {/* Column Header */}
            <div className={`flex items-center justify-between border-b-2 ${col.color} pb-2.5 mb-3`}>
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {col.label}
              </h3>
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 shadow-2xs dark:bg-slate-800 dark:text-slate-300">
                {colTasks.length}
              </span>
            </div>

            {/* Task Cards */}
            <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[70vh]">
              {colTasks.length === 0 ? (
                <div className="py-8 text-center text-[11px] text-slate-400 italic">
                  No tasks in this lane
                </div>
              ) : (
                colTasks.map((task) => {
                  const next = NEXT_STATUS[task.status];

                  return (
                    <div
                      key={task.id}
                      className="group rounded-xl border border-slate-200 bg-white p-3 shadow-2xs hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 transition"
                    >
                      {/* Top Bar: Code & Role */}
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-mono font-bold text-slate-500 dark:text-slate-400">
                          {task.code}
                        </span>
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600 uppercase dark:bg-slate-800 dark:text-slate-300">
                          {task.roleSpecialization}
                        </span>
                      </div>

                      {/* Title */}
                      <button
                        type="button"
                        onClick={() => onSelectTask(task)}
                        className="mt-1.5 text-left text-xs font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 line-clamp-2 cursor-pointer w-full"
                      >
                        {task.title}
                      </button>

                      {/* Leave conflict alert */}
                      {task.isLeaveConflict && (
                        <div className="mt-1.5 flex items-center gap-1 text-[10px] text-amber-700 dark:text-amber-300 font-semibold">
                          <ShieldAlert size={11} />
                          <span>Leave conflict</span>
                        </div>
                      )}

                      {/* Progress bar */}
                      <div className="mt-2.5">
                        <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                          <span>Progress</span>
                          <span className="font-bold text-slate-700 dark:text-slate-300">
                            {task.progressPercent}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-indigo-600 rounded-full transition-all"
                            style={{ width: `${task.progressPercent}%` }}
                          />
                        </div>
                      </div>

                      {/* Bottom Footer: Assignee & Next Stage CTA */}
                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 dark:border-slate-800">
                        {task.assigneeId ? (
                          <div className="flex items-center gap-1.5">
                            <UserAvatar
                              name={task.assigneeName || "Assignee"}
                              src={task.assigneeAvatar}
                              size="sm"
                              className="h-5 w-5 rounded-md"
                            />
                            <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 max-w-[80px] truncate">
                              {task.assigneeName?.split(" ")[0]}
                            </span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onClaimTask(task)}
                            className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 cursor-pointer"
                          >
                            Claim
                          </button>
                        )}

                        {next && (
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(task.id, next)}
                            title={`Advance to ${next.replace("_", " ")}`}
                            className="flex items-center gap-0.5 text-[10px] font-bold text-indigo-600 hover:underline dark:text-indigo-400 cursor-pointer"
                          >
                            <span>Advance</span>
                            <ArrowRight size={11} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
