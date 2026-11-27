export type TaskNotificationType =
  | "time_estimate_warning"   // 80%+ of estimated time used
  | "time_exceeded"           // 100%+ of estimated time used (allocated time expired)
  | "started_work_reminder"   // Started working on task, time tracking active
  | "deadline_approaching"    // Due within 24 hours
  | "deadline_breached"       // Overdue task
  | "blocker_alert";          // Task marked blocked or issue reported

export type TaskNotificationSeverity = "info" | "warning" | "urgent" | "critical";

export interface TaskNotification {
  id: string;
  recipientId: string;       // Strictly recipient employee ID or user ID
  recipientName: string;     // Strictly recipient employee name
  recipientEmail?: string;   // Recipient email for exact auth session matching
  taskId: string;
  taskCode: string;          // e.g. "TSK-101"
  taskTitle: string;
  type: TaskNotificationType;
  severity: TaskNotificationSeverity;
  title: string;
  message: string;
  metrics?: {
    estimatedHours?: number;
    actualHours?: number;
    percentageUsed?: number;
    dueDate?: string;
    blockerReason?: string;
  };
  read: boolean;
  createdAt: number;
  actionUrl: string;
}
