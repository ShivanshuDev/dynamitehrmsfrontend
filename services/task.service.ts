"use client";

import {
  Task,
  TaskPriority,
  TaskSeverity,
  TaskStatus,
  TaskRoleSpecialization,
  TaskAttachment,
  TaskComment,
  TaskTimeLog,
  TaskStats,
} from "@/types/task";
import { kafkaService } from "@/lib/kafka/kafka.service";
import { leaveService } from "@/services/leave.service";
import { taskNotificationService } from "@/services/taskNotification.service";
import { companyService } from "./company.service";
import { apiClient } from "./api";

class TaskService {
  private _tasksCache: Record<string, Task[]> = {};
  private _loadingCompanies: Set<string> = new Set();

  public resolveActiveCompanyId(overrideCompanyId?: string): string {
    if (overrideCompanyId && overrideCompanyId.trim()) return overrideCompanyId;
    if (typeof window === "undefined") return "comp-it-01";
    try {
      const comp = companyService.getCurrentCompanySync();
      return comp?.id || "comp-it-01";
    } catch {
      return "comp-it-01";
    }
  }

  public async fetchTasksFromDatabase(companyId?: string): Promise<Task[]> {
    const compId = this.resolveActiveCompanyId(companyId);
    try {
      const res = await apiClient.get(`/features/tasks`, {
        params: { companyId: compId },
      });
      const tasks = res.data?.data || [];
      this._tasksCache[compId] = tasks;
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("hrms_tasks_updated", { detail: { companyId: compId } }));
      }
      return tasks;
    } catch (err) {
      console.error("Failed to fetch tasks from database:", err);
      return this._tasksCache[compId] || [];
    }
  }

  public findTaskRecursive(tasks: Task[], id: string): { task: Task; parent: Task | null } | null {
    for (const t of tasks) {
      if (t.id === id) return { task: t, parent: null };
      if (t.subtasks && t.subtasks.length > 0) {
        const found = this.findInSubtasks(t.subtasks as Task[], id, t);
        if (found) return found;
      }
    }
    return null;
  }

  private findInSubtasks(subtasks: Task[], id: string, parent: Task): { task: Task; parent: Task } | null {
    for (const s of subtasks) {
      if (s.id === id) return { task: s, parent };
      if (s.subtasks && s.subtasks.length > 0) {
        const found = this.findInSubtasks(s.subtasks as Task[], id, s);
        if (found) return found;
      }
    }
    return null;
  }

  public flattenTasks(tasks: Task[]): Task[] {
    const out: Task[] = [];
    const traverse = (list: Task[]) => {
      for (const t of list) {
        out.push(t);
        if (t.subtasks && t.subtasks.length > 0) {
          traverse(t.subtasks as Task[]);
        }
      }
    };
    traverse(tasks);
    return out;
  }

  public async getTasks(companyId?: string): Promise<Task[]> {
    const compId = this.resolveActiveCompanyId(companyId);
    if (!this._tasksCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      await this.fetchTasksFromDatabase(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }
    return this._tasksCache[compId] || [];
  }

  public async getTaskById(id: string, companyId?: string): Promise<Task | null> {
    const tasks = await this.getTasks(companyId);
    const found = this.findTaskRecursive(tasks, id);
    return found ? found.task : null;
  }

  public async saveTask(task: Task, companyId?: string): Promise<Task> {
    const compId = this.resolveActiveCompanyId(companyId);
    const tasks = await this.getTasks(compId);

    const now = new Date().toISOString();
    const taskToSave: Task = {
      ...task,
      updatedAt: now,
      createdAt: task.createdAt || now,
      companyId: compId,
    };

    const idx = tasks.findIndex((t) => t.id === taskToSave.id);
    if (idx !== -1) {
      tasks[idx] = taskToSave;
    } else {
      tasks.unshift(taskToSave);
    }
    this._tasksCache[compId] = [...tasks];

    // Persist to MongoDB Atlas via backend API
    apiClient
      .post(`/features/tasks`, {
        ...taskToSave,
        companyId: compId,
      })
      .catch((err) => console.error("Error saving task to database:", err));

    return taskToSave;
  }

  public async addSubtask(
    parentId: string,
    subtaskData: Partial<Task>,
    companyId?: string
  ): Promise<Task | null> {
    const compId = this.resolveActiveCompanyId(companyId);
    const tasks = await this.getTasks(compId);
    const found = this.findTaskRecursive(tasks, parentId);
    if (!found) return null;

    const parent = found.task;
    const currentSubCount = (parent.subtasks || []).length;
    const subCode = `${parent.code}.${currentSubCount + 1}`;

    const newSubtask: Task = {
      id: `sub-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      code: subCode,
      title: subtaskData.title || "Untitled Subtask",
      description: subtaskData.description || "",
      priority: subtaskData.priority || parent.priority,
      severity: subtaskData.severity || parent.severity,
      status: subtaskData.status || "todo",
      roleSpecialization: subtaskData.roleSpecialization || parent.roleSpecialization,
      companyId: compId,
      parentId: parent.id,
      depth: (parent.depth || 0) + 1,
      createdById: subtaskData.createdById || parent.createdById,
      createdByName: subtaskData.createdByName || parent.createdByName,
      createdByRole: subtaskData.createdByRole || parent.createdByRole,
      assigneeId: subtaskData.assigneeId || null,
      assigneeName: subtaskData.assigneeName || null,
      assigneeRole: subtaskData.assigneeRole,
      assigneeAvatar: subtaskData.assigneeAvatar,
      startDate: subtaskData.startDate || new Date().toISOString().split("T")[0],
      dueDate: subtaskData.dueDate || parent.dueDate,
      estimatedHours: subtaskData.estimatedHours || 0,
      actualHours: 0,
      progressPercent: 0,
      attachments: [],
      comments: [],
      timeLogs: [],
      subtasks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (!parent.subtasks) parent.subtasks = [];
    parent.subtasks.push(newSubtask as any);
    await this.saveTask(parent, compId);

    return newSubtask;
  }

  public async claimTask(
    taskId: string,
    employee: { id: string; name: string; avatar?: string; role?: string },
    companyId?: string
  ): Promise<Task | null> {
    const compId = this.resolveActiveCompanyId(companyId);
    const tasks = await this.getTasks(compId);
    const found = this.findTaskRecursive(tasks, taskId);
    if (!found) return null;

    const task = found.task;
    task.assigneeId = employee.id;
    task.assigneeName = employee.name;
    task.assigneeAvatar = employee.avatar;
    task.assigneeRole = employee.role;
    task.status = "in_progress";
    task.updatedAt = new Date().toISOString();

    await this.saveTask(task, compId);
    return task;
  }

  public async updateTaskStatus(
    taskId: string,
    newStatus: TaskStatus,
    customReason?: string,
    _updatedBy?: string,
    companyId?: string
  ): Promise<Task | null> {
    const compId = this.resolveActiveCompanyId(companyId);
    const tasks = await this.getTasks(compId);
    const found = this.findTaskRecursive(tasks, taskId);
    if (!found) return null;

    const task = found.task;
    task.status = newStatus;
    if (customReason) {
      task.blockerReason = customReason;
    }
    if (newStatus === "done") {
      task.progressPercent = 100;
    }
    task.updatedAt = new Date().toISOString();

    await this.saveTask(task, compId);

    try {
      await kafkaService.produce({
        topic: "hrms.tasks.orchestration",
        key: task.id,
        value: {
          taskId: task.id,
          code: task.code,
          title: task.title,
          newStatus,
          assigneeId: task.assigneeId,
          companyId: compId,
          timestamp: new Date().toISOString(),
        },
      });
    } catch {}

    return task;
  }

  public async logTime(
    taskId: string,
    timeLog: Omit<TaskTimeLog, "id">,
    companyId?: string
  ): Promise<Task> {
    const compId = this.resolveActiveCompanyId(companyId);
    const tasks = await this.getTasks(compId);
    const found = this.findTaskRecursive(tasks, taskId);
    if (!found) throw new Error("Task not found");

    const task = found.task;
    const newLog: TaskTimeLog = {
      ...timeLog,
      id: `log-${Date.now()}`,
    };
    if (!task.timeLogs) task.timeLogs = [];
    task.timeLogs.push(newLog);
    task.actualHours = (task.actualHours || 0) + timeLog.hours;

    await this.saveTask(task, compId);
    return task;
  }

  public async addComment(
    taskId: string,
    comment: Omit<TaskComment, "id" | "createdAt">,
    companyId?: string
  ): Promise<Task> {
    const compId = this.resolveActiveCompanyId(companyId);
    const tasks = await this.getTasks(compId);
    const found = this.findTaskRecursive(tasks, taskId);
    if (!found) throw new Error("Task not found");

    const task = found.task;
    const newComment: TaskComment = {
      ...comment,
      id: `comm-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    if (!task.comments) task.comments = [];
    task.comments.push(newComment);

    await this.saveTask(task, compId);
    return task;
  }

  public async addAttachment(
    taskId: string,
    attachment: Omit<TaskAttachment, "id" | "uploadedAt">,
    companyId?: string
  ): Promise<Task> {
    const compId = this.resolveActiveCompanyId(companyId);
    const tasks = await this.getTasks(compId);
    const found = this.findTaskRecursive(tasks, taskId);
    if (!found) throw new Error("Task not found");

    const task = found.task;
    const newAtt: TaskAttachment = {
      ...attachment,
      id: `att-${Date.now()}`,
      uploadedAt: new Date().toISOString(),
    };
    if (!task.attachments) task.attachments = [];
    task.attachments.push(newAtt);

    await this.saveTask(task, compId);
    return task;
  }

  public async checkLeaveConflict(
    employeeId: string,
    startDateOrDueDate?: string,
    dueDateArg?: string
  ): Promise<{ hasConflict: boolean; note?: string; reason?: string }> {
    const startDate = dueDateArg ? startDateOrDueDate : undefined;
    const dueDate = dueDateArg || startDateOrDueDate;
    if (!dueDate) return { hasConflict: false };
    try {
      const leaves = await leaveService.getLeaveRequests("approved");
      const checkStart = startDate ? new Date(startDate) : new Date(dueDate);
      const checkEnd = new Date(dueDate);
      const conflict = leaves.find(
        (l: any) =>
          l.employeeId === employeeId &&
          l.status === "approved" &&
          new Date(l.startDate) <= checkEnd &&
          new Date(l.endDate) >= checkStart
      );
      if (conflict) {
        const msg = `Employee has approved leave from ${conflict.startDate} to ${conflict.endDate} (${conflict.reason || "Scheduled Time Off"}).`;
        return {
          hasConflict: true,
          note: msg,
          reason: msg,
        };
      }
    } catch {}
    return { hasConflict: false };
  }

  public async getStats(companyId?: string): Promise<TaskStats> {
    const tasks = await this.getTasks(companyId);
    const flat = this.flattenTasks(tasks);

    return {
      totalTasks: flat.length,
      total: flat.length,
      inProgress: flat.filter((t) => t.status === "in_progress").length,
      blockedOrCritical: flat.filter((t) => t.status === "blocked" || t.severity === "critical" || t.severity === "blocker").length,
      done: flat.filter((t) => t.status === "done").length,
      unassignedPool: flat.filter((t) => !t.assigneeId).length,
      overdueTasks: flat.filter((t) => t.status !== "done" && new Date(t.dueDate) < new Date()).length,
      totalEstimatedHours: flat.reduce((sum, t) => sum + (t.estimatedHours || 0), 0),
      totalActualHours: flat.reduce((sum, t) => sum + (t.actualHours || 0), 0),
    };
  }
}

export const taskService = new TaskService();
