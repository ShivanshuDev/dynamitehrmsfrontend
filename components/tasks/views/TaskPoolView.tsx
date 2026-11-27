"use client";

import React from "react";
import { Task } from "@/types/task";
import { Hand, Plus, Clock, Calendar, CheckCircle2, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

interface TaskPoolViewProps {
  unassignedTasks: Task[];
  onSelectTask: (task: Task) => void;
  onClaimTask: (task: Task) => void;
}

export function TaskPoolView({
  unassignedTasks,
  onSelectTask,
  onClaimTask,
}: TaskPoolViewProps) {
  return (
    <div className="space-y-4">
      {/* Pool Header Alert */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/70 via-white to-purple-50/70 p-4 dark:border-indigo-900/50 dark:from-indigo-950/40 dark:via-slate-900 dark:to-purple-950/40">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <Hand size={20} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Self-Serve Unassigned Task Pool ({unassignedTasks.length} Available)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Open backlog tasks awaiting self-serve pickup by Developers, Testers, DevOps, and Interns.
            </p>
          </div>
        </div>

        <span className="shrink-0 self-start sm:self-auto rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          Ready to Claim
        </span>
      </div>

      {/* Task Grid */}
      {unassignedTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-800">
          <CheckCircle2 className="h-10 w-10 text-emerald-500 mb-2" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Pool is Empty! All Work is Designated
          </h3>
          <p className="mt-1 text-xs text-slate-400 max-w-sm">
            There are currently no unassigned tasks. Managers and team leads will deposit new backlog epics here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {unassignedTasks.map((task) => (
            <div
              key={task.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs hover:border-indigo-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 transition"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    {task.code}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 uppercase dark:bg-slate-800 dark:text-slate-300">
                    {task.roleSpecialization}
                  </span>
                </div>

                <h3
                  onClick={() => onSelectTask(task)}
                  className="mt-2 text-sm font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 cursor-pointer line-clamp-2"
                >
                  {task.title}
                </h3>

                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {task.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock size={12} />
                    <span>{task.estimatedHours}h est.</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    <span>Due: {task.dueDate || "Flexible"}</span>
                  </span>
                  <span>•</span>
                  <span className="font-bold capitalize text-amber-600">
                    {task.priority}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => onSelectTask(task)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                >
                  Inspect Spec
                </button>

                <button
                  type="button"
                  onClick={() => onClaimTask(task)}
                  className="flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-500 transition active:scale-95 cursor-pointer"
                >
                  <Hand size={13} />
                  <span>Claim & Assign to Me</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
