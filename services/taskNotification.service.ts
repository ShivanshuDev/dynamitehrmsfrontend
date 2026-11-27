import { Task } from "@/types/task";
import { TaskNotification, TaskNotificationType, TaskNotificationSeverity } from "@/types/taskNotification";
import { kafkaService } from "@/lib/kafka/kafka.service";

const NOTIFICATIONS_STORAGE_KEY = "hrms_task_targeted_notifications_v1";
const DEDUP_CACHE_KEY = "hrms_task_notif_dedup_cache_v1";

export interface UserIdentity {
  id?: string;
  name?: string;
  email?: string;
}

const INITIAL_NOTIFICATIONS: TaskNotification[] = [
  {
    id: "notif-seed-1",
    recipientId: "emp-102",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.sharma@weardynamite.com",
    taskId: "tsk-root-101",
    taskCode: "TSK-101",
    taskTitle: "Next.js 16 & Turbopack Hyperscale Modernization",
    type: "time_estimate_warning",
    severity: "warning",
    title: "Time Budget Alert: TSK-101 (85% Used)",
    message: "You have used 34h of 40h allocated for Next.js 16 & Turbopack Hyperscale Modernization. Please review remaining subtasks before sprint close.",
    metrics: {
      estimatedHours: 40,
      actualHours: 34,
      percentageUsed: 85,
      dueDate: "2026-12-05",
    },
    read: false,
    createdAt: Date.now() - 3600000,
    actionUrl: "/tasks",
  },
  {
    id: "notif-seed-2",
    recipientId: "emp-102",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.sharma@weardynamite.com",
    taskId: "tsk-sub-101-2",
    taskCode: "TSK-101.2",
    taskTitle: "Infinite Recursive Tree UI & Kanban Synchronizer",
    type: "blocker_alert",
    severity: "critical",
    title: "Critical Blocker Alert: TSK-101.2",
    message: "Task has been marked as BLOCKED: 'Touch gesture sensors conflict on mobile viewports'. Immediate action required.",
    metrics: {
      blockerReason: "Touch gesture sensors conflict on mobile viewports",
      estimatedHours: 20,
      actualHours: 18,
      dueDate: "2026-12-02",
    },
    read: false,
    createdAt: Date.now() - 1800000,
    actionUrl: "/tasks",
  },
  {
    id: "notif-seed-3",
    recipientId: "emp-102",
    recipientName: "Aarav Sharma",
    recipientEmail: "aarav.sharma@weardynamite.com",
    taskId: "tsk-root-101",
    taskCode: "TSK-101",
    taskTitle: "Next.js 16 & Turbopack Hyperscale Modernization",
    type: "started_work_reminder",
    severity: "info",
    title: "Work Started Reminder: TSK-101",
    message: "You started working on TSK-101. Active time tracking is running.",
    metrics: {
      estimatedHours: 40,
      actualHours: 34,
      dueDate: "2026-12-05",
    },
    read: true,
    createdAt: Date.now() - 86400000,
    actionUrl: "/tasks",
  },
  {
    id: "notif-seed-4",
    recipientId: "emp-103",
    recipientName: "Rohan Verma",
    recipientEmail: "rohan.verma@weardynamite.com",
    taskId: "tsk-sub-101-1",
    taskCode: "TSK-101.1",
    taskTitle: "Apache Kafka Event Bus Integration & DLQ Redrive",
    type: "started_work_reminder",
    severity: "info",
    title: "Work Started: TSK-101.1",
    message: "You started working on TSK-101.1. Allocated time: 32h. Ensure dead-letter queue tests pass.",
    metrics: {
      estimatedHours: 32,
      actualHours: 28,
      dueDate: "2026-11-28",
    },
    read: false,
    createdAt: Date.now() - 7200000,
    actionUrl: "/tasks",
  },
  {
    id: "notif-seed-5",
    recipientId: "emp-101",
    recipientName: "Shivanshu Mishra",
    recipientEmail: "admin@dynamite.com",
    taskId: "tsk-root-101",
    taskCode: "TSK-101",
    taskTitle: "Next.js 16 & Turbopack Hyperscale Modernization",
    type: "started_work_reminder",
    severity: "info",
    title: "Task Architecture Initialized: TSK-101",
    message: "Root task architecture created and delegated to Aarav Sharma.",
    read: false,
    createdAt: Date.now() - 14400000,
    actionUrl: "/tasks",
  },
];

class TaskNotificationService {
  private loadAll(): TaskNotification[] {
    if (typeof window === "undefined") return INITIAL_NOTIFICATIONS;
    try {
      const stored = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(INITIAL_NOTIFICATIONS));
      return INITIAL_NOTIFICATIONS;
    } catch {}
    return INITIAL_NOTIFICATIONS;
  }

  private saveAll(notifications: TaskNotification[]): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
      window.dispatchEvent(new Event("hrms_task_notification_updated"));
    } catch {}
  }

  private getDedupCache(): Record<string, number> {
    if (typeof window === "undefined") return {};
    try {
      const stored = localStorage.getItem(DEDUP_CACHE_KEY);
      if (stored) return JSON.parse(stored);
    } catch {}
    return {};
  }

  private saveDedupKey(key: string): void {
    if (typeof window === "undefined") return;
    try {
      const cache = this.getDedupCache();
      cache[key] = Date.now();
      localStorage.setItem(DEDUP_CACHE_KEY, JSON.stringify(cache));
    } catch {}
  }

  private isRecentlyNotified(key: string, cooldownMs: number = 3600000): boolean {
    const cache = this.getDedupCache();
    const last = cache[key];
    if (!last) return false;
    return Date.now() - last < cooldownMs;
  }

  /**
   * Strictly returns notifications intended ONLY for the specified user.
   * "no one else should receive"
   */
  public getNotificationsForUser(user: UserIdentity | null | undefined): TaskNotification[] {
    if (!user) return [];
    const all = this.loadAll();

    const uid = (user.id || "").toLowerCase().trim();
    const uemail = (user.email || "").toLowerCase().trim();
    const uname = (user.name || "").toLowerCase().trim();

    return all.filter((n) => {
      const nid = (n.recipientId || "").toLowerCase().trim();
      const nemail = (n.recipientEmail || "").toLowerCase().trim();
      const nname = (n.recipientName || "").toLowerCase().trim();

      const idMatch = uid && nid && (uid === nid || nid.includes(uid) || uid.includes(nid));
      const emailMatch = uemail && nemail && uemail === nemail;
      const nameMatch = uname && nname && (uname === nname || nname.includes(uname) || uname.includes(nname));

      return idMatch || emailMatch || nameMatch;
    }).sort((a, b) => b.createdAt - a.createdAt);
  }

  /**
   * Returns unread count strictly for the specified user
   */
  public getUnreadCount(user: UserIdentity | null | undefined): number {
    return this.getNotificationsForUser(user).filter((n) => !n.read).length;
  }

  /**
   * Add a new targeted notification strictly to a designated assignee
   */
  public addNotification(notification: Omit<TaskNotification, "id" | "createdAt" | "read">): TaskNotification {
    const all = this.loadAll();
    const newEntry: TaskNotification = {
      ...notification,
      id: `tnotif-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      createdAt: Date.now(),
      read: false,
    };

    all.unshift(newEntry);
    this.saveAll(all);

    // Stream Kafka event
    try {
      kafkaService.produce({
        topic: "hrms.tasks.orchestration",
        key: newEntry.taskId,
        value: {
          action: "TASK_TARGETED_NOTIFICATION_DISPATCHED",
          notificationId: newEntry.id,
          recipientId: newEntry.recipientId,
          recipientName: newEntry.recipientName,
          type: newEntry.type,
          severity: newEntry.severity,
          title: newEntry.title,
          timestamp: Date.now(),
        },
      });
    } catch {}

    return newEntry;
  }

  /**
   * Send notification when work is started on a task
   */
  public notifyWorkStarted(task: Task, startedByName?: string): void {
    if (!task.assigneeId && !task.assigneeName) return;

    const dedupKey = `work_started_${task.id}_${task.assigneeId}`;
    if (this.isRecentlyNotified(dedupKey, 1800000)) return; // 30 min cooldown
    this.saveDedupKey(dedupKey);

    this.addNotification({
      recipientId: task.assigneeId || "unknown",
      recipientName: task.assigneeName || "Team Member",
      taskId: task.id,
      taskCode: task.code,
      taskTitle: task.title,
      type: "started_work_reminder",
      severity: "info",
      title: `Work Started: ${task.code}`,
      message: `You started working on "${task.title}". Allocated time: ${task.estimatedHours}h. Remember to log billable hours or pause stopwatch on break.`,
      metrics: {
        estimatedHours: task.estimatedHours,
        actualHours: task.actualHours,
        dueDate: task.dueDate,
      },
      actionUrl: `/tasks?taskId=${task.id}`,
    });
  }

  /**
   * Send notification for time budget (e.g. 80%+ used or 100%+ exhausted)
   */
  public notifyTimeBudget(task: Task): void {
    if (!task.assigneeId && !task.assigneeName) return;
    if (!task.estimatedHours || task.estimatedHours <= 0) return;

    const percentage = Math.round((task.actualHours / task.estimatedHours) * 100);

    if (percentage >= 100) {
      const dedupKey = `time_exceeded_${task.id}_${task.assigneeId}`;
      if (this.isRecentlyNotified(dedupKey, 7200000)) return; // 2 hour cooldown
      this.saveDedupKey(dedupKey);

      this.addNotification({
        recipientId: task.assigneeId || "unknown",
        recipientName: task.assigneeName || "Team Member",
        taskId: task.id,
        taskCode: task.code,
        taskTitle: task.title,
        type: "time_exceeded",
        severity: "urgent",
        title: `Time Given Expired: ${task.code} (${percentage}%)`,
        message: `The time given to complete "${task.title}" (${task.estimatedHours}h) has been exceeded! Currently logged: ${task.actualHours}h. Please wrap up deliverables or request a schedule adjustment.`,
        metrics: {
          estimatedHours: task.estimatedHours,
          actualHours: task.actualHours,
          percentageUsed: percentage,
          dueDate: task.dueDate,
        },
        actionUrl: `/tasks?taskId=${task.id}`,
      });
    } else if (percentage >= 80) {
      const dedupKey = `time_warning_${task.id}_${task.assigneeId}`;
      if (this.isRecentlyNotified(dedupKey, 14400000)) return; // 4 hour cooldown
      this.saveDedupKey(dedupKey);

      this.addNotification({
        recipientId: task.assigneeId || "unknown",
        recipientName: task.assigneeName || "Team Member",
        taskId: task.id,
        taskCode: task.code,
        taskTitle: task.title,
        type: "time_estimate_warning",
        severity: "warning",
        title: `Time Budget Alert: ${task.code} (${percentage}% Used)`,
        message: `You have consumed ${percentage}% of time given for "${task.title}" (${task.actualHours}h of ${task.estimatedHours}h). Only ${task.estimatedHours - task.actualHours}h remaining to completion.`,
        metrics: {
          estimatedHours: task.estimatedHours,
          actualHours: task.actualHours,
          percentageUsed: percentage,
          dueDate: task.dueDate,
        },
        actionUrl: `/tasks?taskId=${task.id}`,
      });
    }
  }

  /**
   * Send notification when an issue or blocker is flagged on the task
   */
  public notifyBlocker(task: Task, blockerReason: string, reporterName: string = "System / Lead"): void {
    if (!task.assigneeId && !task.assigneeName) return;

    this.addNotification({
      recipientId: task.assigneeId || "unknown",
      recipientName: task.assigneeName || "Team Member",
      taskId: task.id,
      taskCode: task.code,
      taskTitle: task.title,
      type: "blocker_alert",
      severity: "critical",
      title: `Blocker Reported: ${task.code}`,
      message: `Task "${task.title}" has been flagged as BLOCKED by ${reporterName}: "${blockerReason}". Urgent resolution required to resume sprint velocity.`,
      metrics: {
        blockerReason,
        estimatedHours: task.estimatedHours,
        actualHours: task.actualHours,
        dueDate: task.dueDate,
      },
      actionUrl: `/tasks?taskId=${task.id}`,
    });
  }

  /**
   * Check tasks assigned to the user and evaluate reminders (time spent, deadlines, active blockers)
   */
  public evaluateTaskReminders(user: UserIdentity | null | undefined, tasks: Task[]): void {
    if (!user) return;

    const uid = (user.id || "").toLowerCase();
    const uname = (user.name || "").toLowerCase();

    tasks.forEach((t) => {
      const isAssignee =
        (t.assigneeId && t.assigneeId.toLowerCase() === uid) ||
        (t.assigneeName && t.assigneeName.toLowerCase().includes(uname));

      if (!isAssignee) return; // Strict user filter

      // Check 1: Time budget if working
      if (t.status === "in_progress") {
        this.notifyTimeBudget(t);
      }

      // Check 2: Deadline proximity
      if (t.status !== "done" && t.dueDate) {
        const dueTime = new Date(t.dueDate).getTime();
        const now = Date.now();
        const diffHours = (dueTime - now) / (1000 * 60 * 60);

        if (diffHours < 0) {
          // Breached
          const dedupKey = `deadline_breached_${t.id}_${t.assigneeId}`;
          if (!this.isRecentlyNotified(dedupKey, 28800000)) { // 8 hour cooldown
            this.saveDedupKey(dedupKey);
            this.addNotification({
              recipientId: t.assigneeId || "unknown",
              recipientName: t.assigneeName || "Team Member",
              taskId: t.id,
              taskCode: t.code,
              taskTitle: t.title,
              type: "deadline_breached",
              severity: "critical",
              title: `Overdue Deadline: ${t.code}`,
              message: `The deadline for "${t.title}" passed on ${t.dueDate}. Please finalize work and submit for verification.`,
              metrics: {
                dueDate: t.dueDate,
                estimatedHours: t.estimatedHours,
                actualHours: t.actualHours,
              },
              actionUrl: `/tasks?taskId=${t.id}`,
            });
          }
        } else if (diffHours <= 24) {
          // Due in 24 hours
          const dedupKey = `deadline_soon_${t.id}_${t.assigneeId}`;
          if (!this.isRecentlyNotified(dedupKey, 21600000)) { // 6 hour cooldown
            this.saveDedupKey(dedupKey);
            this.addNotification({
              recipientId: t.assigneeId || "unknown",
              recipientName: t.assigneeName || "Team Member",
              taskId: t.id,
              taskCode: t.code,
              taskTitle: t.title,
              type: "deadline_approaching",
              severity: "urgent",
              title: `Due Within 24h: ${t.code}`,
              message: `Task "${t.title}" is due by ${t.dueDate}. Ensure code, subtasks, and acceptance criteria are fulfilled.`,
              metrics: {
                dueDate: t.dueDate,
                estimatedHours: t.estimatedHours,
                actualHours: t.actualHours,
              },
              actionUrl: `/tasks?taskId=${t.id}`,
            });
          }
        }
      }
    });
  }

  /**
   * Mark single notification as read
   */
  public markAsRead(id: string): void {
    const all = this.loadAll();
    const target = all.find((n) => n.id === id);
    if (target) {
      target.read = true;
      this.saveAll(all);
    }
  }

  /**
   * Mark all notifications for a specific user as read
   */
  public markAllAsReadForUser(user: UserIdentity | null | undefined): void {
    if (!user) return;
    const all = this.loadAll();
    const userNotifs = this.getNotificationsForUser(user);
    const userIds = new Set(userNotifs.map((n) => n.id));

    all.forEach((n) => {
      if (userIds.has(n.id)) {
        n.read = true;
      }
    });

    this.saveAll(all);
  }
}

export const taskNotificationService = new TaskNotificationService();
