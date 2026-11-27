"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  CheckSquare,
  GitBranch,
  Kanban,
  Hand,
  CalendarDays,
  UserCheck,
  Plus,
  Search,
  Filter,
  Clock,
  AlertTriangle,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { taskService } from "@/services/task.service";
import { taskNotificationService } from "@/services/taskNotification.service";
import { Task, TaskRoleSpecialization, TaskStats, TaskStatus } from "@/types/task";
import { TaskTreeView } from "@/components/tasks/views/TaskTreeView";
import { TaskKanbanView } from "@/components/tasks/views/TaskKanbanView";
import { TaskPoolView } from "@/components/tasks/views/TaskPoolView";
import { TaskTimelineView } from "@/components/tasks/views/TaskTimelineView";
import { MyTasksView } from "@/components/tasks/views/MyTasksView";
import { TaskModal } from "@/components/tasks/TaskModal";
import { TaskDetailModal } from "@/components/tasks/TaskDetailModal";
import toast from "react-hot-toast";

type TaskViewMode = "tree" | "kanban" | "pool" | "timeline" | "my_tasks";

export default function TasksPage() {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<TaskViewMode>("tree");

  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [parentTaskForSubtask, setParentTaskForSubtask] = useState<Task | null>(null);
  const [selectedTaskForDetail, setSelectedTaskForDetail] = useState<Task | null>(null);

  const loadAllTasks = useCallback(async () => {
    try {
      setLoading(true);
      const [treeTasks, calculatedStats] = await Promise.all([
        taskService.getTasks(user?.companyId),
        taskService.getStats(user?.companyId),
      ]);
      setTasks(treeTasks);
      setStats(calculatedStats);
      taskNotificationService.evaluateTaskReminders(user, treeTasks);
    } catch (err) {
      console.error("Failed to load tasks:", err);
      toast.error("Failed to load task records.");
    } finally {
      setLoading(false);
    }
  }, [user?.companyId]);

  useEffect(() => {
    loadAllTasks();
  }, [loadAllTasks]);

  // Flatten tasks for views requiring flat arrays (Kanban, Pool, Timeline, My Tasks)
  const allFlatTasks = useMemo(() => {
    return taskService.flattenTasks(tasks);
  }, [tasks]);

  // Filter tasks based on search & role
  const filteredTreeTasks = useMemo(() => {
    if (!searchQuery && roleFilter === "all" && priorityFilter === "all") return tasks;

    const q = searchQuery.toLowerCase();

    const matches = (t: Task): boolean => {
      const matchSearch = !q || t.title.toLowerCase().includes(q) || t.code.toLowerCase().includes(q);
      const matchRole = roleFilter === "all" || t.roleSpecialization === roleFilter;
      const matchPriority = priorityFilter === "all" || t.priority === priorityFilter;
      return matchSearch && matchRole && matchPriority;
    };

    // Filter tree recursively
    const filterBranch = (list: Task[]): Task[] => {
      const result: Task[] = [];
      list.forEach((t) => {
        const subFiltered = t.subtasks ? filterBranch(t.subtasks) : [];
        if (matches(t) || subFiltered.length > 0) {
          result.push({ ...t, subtasks: subFiltered });
        }
      });
      return result;
    };

    return filterBranch(tasks);
  }, [tasks, searchQuery, roleFilter, priorityFilter]);

  const filteredFlatTasks = useMemo(() => {
    return taskService.flattenTasks(filteredTreeTasks);
  }, [filteredTreeTasks]);

  const unassignedTasks = useMemo(() => {
    return allFlatTasks.filter((t) => !t.assigneeId);
  }, [allFlatTasks]);

  const myTasks = useMemo(() => {
    if (!user) return [];
    return allFlatTasks.filter(
      (t) =>
        t.assigneeId === user.id ||
        (user.name && t.assigneeName?.toLowerCase() === user.name.toLowerCase())
    );
  }, [allFlatTasks, user]);

  const handleOpenCreateModal = (parent?: Task | null) => {
    setParentTaskForSubtask(parent || null);
    setIsCreateModalOpen(true);
  };

  const handleClaimTask = async (task: Task) => {
    if (!user) {
      toast.error("Please login to claim tasks.");
      return;
    }
    try {
      await taskService.claimTask(task.id, {
        id: user.id || "emp-user",
        name: user.name || "Colleague",
        role: user.designation || user.role,
      });
      toast.success(`Task ${task.code} assigned to your sprint backlog!`);
      loadAllTasks();
    } catch {
      toast.error("Failed to claim task.");
    }
  };

  const handleUpdateStatus = async (taskId: string, newStatus: TaskStatus) => {
    try {
      await taskService.updateTaskStatus(taskId, newStatus);
      toast.success("Task stage updated.");
      loadAllTasks();
    } catch {
      toast.error("Failed to update status.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-600/20">
              <CheckSquare size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                Task & Work Orchestration Suite
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Infinite Recursive Work Breakdown • Role Delegation • Self-Serve Pool • Stopwatch Payroll Tracking
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleOpenCreateModal(null)}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 transition active:scale-95 cursor-pointer"
          >
            <Plus size={15} />
            <span>Create Root Task</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Total Workforce Tasks
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {stats?.totalTasks || 0}
            </span>
            <span className="text-[11px] font-semibold text-slate-500">
              {stats?.totalEstimatedHours || 0}h Total Est.
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Active Sprints
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
              {stats?.inProgress || 0}
            </span>
            <span className="text-[11px] font-semibold text-slate-500">
              {stats?.totalActualHours || 0}h Logged
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Blocked / Critical
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-black text-rose-600 dark:text-rose-400">
              {stats?.blockedOrCritical || 0}
            </span>
            <span className="text-[11px] font-semibold text-rose-500">Urgent</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Unassigned Pool
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-black text-amber-600 dark:text-amber-400">
              {stats?.unassignedPool || 0}
            </span>
            <span className="text-[11px] font-semibold text-amber-600">Claimable</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 col-span-2 lg:col-span-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Verified Complete
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {stats?.done || 0}
            </span>
            <span className="text-[11px] font-semibold text-emerald-600">QA Signed Off</span>
          </div>
        </div>
      </div>

      {/* Multi-View Navigation Tabs & Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* 5 View Switcher */}
        <div className="flex items-center gap-1 overflow-x-auto rounded-2xl bg-slate-100 p-1.5 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setViewMode("tree")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer shrink-0 ${
              viewMode === "tree"
                ? "bg-white text-indigo-700 shadow-2xs dark:bg-slate-900 dark:text-indigo-400 font-extrabold"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <GitBranch size={14} />
            <span>Hierarchy Tree</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("kanban")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer shrink-0 ${
              viewMode === "kanban"
                ? "bg-white text-indigo-700 shadow-2xs dark:bg-slate-900 dark:text-indigo-400 font-extrabold"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Kanban size={14} />
            <span>Sprint Kanban</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("pool")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer shrink-0 ${
              viewMode === "pool"
                ? "bg-white text-indigo-700 shadow-2xs dark:bg-slate-900 dark:text-indigo-400 font-extrabold"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <Hand size={14} />
            <span>Unassigned Pool ({unassignedTasks.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("timeline")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer shrink-0 ${
              viewMode === "timeline"
                ? "bg-white text-indigo-700 shadow-2xs dark:bg-slate-900 dark:text-indigo-400 font-extrabold"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <CalendarDays size={14} />
            <span>Timeline</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("my_tasks")}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer shrink-0 ${
              viewMode === "my_tasks"
                ? "bg-white text-indigo-700 shadow-2xs dark:bg-slate-900 dark:text-indigo-400 font-extrabold"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <UserCheck size={14} />
            <span>My Tasks ({myTasks.length})</span>
          </button>
        </div>

        {/* Search & Squad Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search code or title..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-hidden dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {/* Role Squad Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="all">All Role Squads</option>
            <option value="developer">Developers</option>
            <option value="tester">Testers / QA</option>
            <option value="devops_cicd">DevOps / CI-CD</option>
            <option value="product_design">Product & Design</option>
            <option value="intern">Interns</option>
            <option value="security">Security</option>
            <option value="general">General Operations</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Main View Area */}
      {loading ? (
        <div className="flex items-center justify-center py-20 text-xs text-slate-400 animate-pulse">
          Loading recursive task hierarchy & orchestration telemetry...
        </div>
      ) : (
        <>
          {viewMode === "tree" && (
            <TaskTreeView
              tasks={filteredTreeTasks}
              onSelectTask={(t) => setSelectedTaskForDetail(t)}
              onAddSubtask={(p) => handleOpenCreateModal(p)}
              onClaimTask={handleClaimTask}
              onOpenCreateModal={() => handleOpenCreateModal(null)}
              currentUserId={user?.id}
            />
          )}

          {viewMode === "kanban" && (
            <TaskKanbanView
              tasks={filteredFlatTasks}
              onSelectTask={(t) => setSelectedTaskForDetail(t)}
              onUpdateStatus={handleUpdateStatus}
              onClaimTask={handleClaimTask}
            />
          )}

          {viewMode === "pool" && (
            <TaskPoolView
              unassignedTasks={unassignedTasks}
              onSelectTask={(t) => setSelectedTaskForDetail(t)}
              onClaimTask={handleClaimTask}
            />
          )}

          {viewMode === "timeline" && (
            <TaskTimelineView
              tasks={filteredFlatTasks}
              onSelectTask={(t) => setSelectedTaskForDetail(t)}
            />
          )}

          {viewMode === "my_tasks" && (
            <MyTasksView
              myTasks={myTasks}
              onSelectTask={(t) => setSelectedTaskForDetail(t)}
              onUpdateStatus={handleUpdateStatus}
            />
          )}
        </>
      )}

      {/* Modals */}
      <TaskModal
        isOpen={isCreateModalOpen}
        parentTask={parentTaskForSubtask}
        onClose={() => setIsCreateModalOpen(false)}
        onTaskCreated={loadAllTasks}
      />

      {selectedTaskForDetail && (
        <TaskDetailModal
          task={selectedTaskForDetail}
          isOpen={Boolean(selectedTaskForDetail)}
          onClose={() => setSelectedTaskForDetail(null)}
          onTaskUpdated={loadAllTasks}
          onAddSubtask={(p) => handleOpenCreateModal(p)}
        />
      )}
    </div>
  );
}
