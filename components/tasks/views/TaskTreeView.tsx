"use client";

import React from "react";
import { Task } from "@/types/task";
import { TaskTreeItem } from "../TaskTreeItem";
import { GitBranch, Plus } from "lucide-react";

interface TaskTreeViewProps {
  tasks: Task[];
  onSelectTask: (task: Task) => void;
  onAddSubtask: (parentTask: Task) => void;
  onClaimTask: (task: Task) => void;
  onOpenCreateModal: () => void;
  currentUserId?: string;
}

export function TaskTreeView({
  tasks,
  onSelectTask,
  onAddSubtask,
  onClaimTask,
  onOpenCreateModal,
  currentUserId,
}: TaskTreeViewProps) {
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-800">
        <GitBranch className="h-10 w-10 text-slate-400 mb-3" />
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
          No Tasks Found in Hierarchy Tree
        </h3>
        <p className="mt-1 text-xs text-slate-500 max-w-sm">
          No tasks match your current filter criteria or none have been orchestrated yet.
        </p>
        <button
          type="button"
          onClick={onOpenCreateModal}
          className="mt-4 flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-500 transition cursor-pointer"
        >
          <Plus size={14} />
          <span>Create Root Task</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <TaskTreeItem
          key={task.id}
          task={task}
          onSelectTask={onSelectTask}
          onAddSubtask={onAddSubtask}
          onClaimTask={onClaimTask}
          currentUserId={currentUserId}
        />
      ))}
    </div>
  );
}
