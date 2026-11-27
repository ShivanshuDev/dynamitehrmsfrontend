export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';
export type TaskSeverity = 'blocker' | 'critical' | 'major' | 'moderate' | 'minor';
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'blocked' | 'done';

export type TaskRoleSpecialization = 
  | 'developer'
  | 'tester'
  | 'devops_cicd'
  | 'product_design'
  | 'intern'
  | 'security'
  | 'doctor'
  | 'nurse'
  | 'paramedical'
  | 'operations'
  | 'general';

export interface TaskAttachment {
  id: string;
  name: string;
  size: string;
  type: string;
  url?: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface TaskComment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  authorRole: string;
  content: string;
  createdAt: string;
}

export interface TaskTimeLog {
  id: string;
  employeeId: string;
  employeeName: string;
  hours: number;
  date: string;
  note: string;
  isBillable: boolean;
}

export interface TaskOkrLinkage {
  okrId: string;
  okrTitle: string;
  keyResultId: string;
  keyResultTitle: string;
  progressImpactPercent: number;
}

export interface Task {
  id: string;
  code: string; // e.g. "TSK-101", "TSK-101.1", "TSK-101.1.2"
  title: string;
  description: string;
  priority: TaskPriority;
  severity: TaskSeverity;
  status: TaskStatus;
  roleSpecialization: TaskRoleSpecialization;
  companyId?: string;
  
  // Hierarchy
  parentId?: string | null;
  depth: number; // 0 for root, 1 for subtask, 2 for sub-subtask...
  subtasks: Task[]; // Infinitely recursive
  
  // Ownership & Assignment
  createdById: string;
  createdByName: string;
  createdByRole: string;
  
  assigneeId?: string | null;
  assigneeName?: string | null;
  assigneeAvatar?: string;
  assigneeRole?: string;
  
  reviewerId?: string | null;
  reviewerName?: string | null;
  
  // Timing & Progress
  startDate: string; // ISO date string
  dueDate: string; // ISO date string
  estimatedHours: number;
  actualHours: number;
  progressPercent: number; // 0 - 100, rolled up automatically from child subtasks if present
  
  // Attachments & Collaboration
  attachments: TaskAttachment[];
  comments: TaskComment[];
  timeLogs: TaskTimeLog[];
  
  // Enterprise HRMS Integrations
  okrLinkage?: TaskOkrLinkage;
  isLeaveConflict?: boolean; // Flagged if assignee is on leave during task duration
  leaveConflictNote?: string;
  blockerReason?: string; // Reason or issue if task is blocked
  startedWorkingAt?: string; // Timestamp when assignee started working

  createdAt: string;
  updatedAt: string;
}

export interface TaskStats {
  totalTasks: number;
  total?: number;
  inProgress: number;
  blockedOrCritical: number;
  done: number;
  unassignedPool: number;
  overdueTasks: number;
  totalEstimatedHours: number;
  totalActualHours: number;
}
