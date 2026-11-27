export type TicketCategory =
  | "Payroll & Compensation"
  | "Attendance & Leave"
  | "IT & Hardware Assets"
  | "HR Policies & Benefits"
  | "Workplace & Facilities"
  | "General Grievance";

export type TicketPriority = "urgent" | "high" | "medium" | "low";
export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";

export interface TicketAttachment {
  id: string;
  name: string;
  size: string;
  type: string; // e.g. "application/pdf" | "image/png" | "image/jpeg"
  url?: string;
}

export interface TicketMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: "employee" | "agent" | "system";
  avatar?: string;
  message: string;
  isInternalNote: boolean; // true = visible only to HR agents; false = public to employee
  createdAt: string; // ISO string
  attachments?: TicketAttachment[];
}

export interface HelpdeskTicket {
  id: string;
  ticketNumber: string; // e.g. TKT-701
  employeeId: string;
  employeeName: string;
  employeeEmail?: string;
  department: string;
  designation?: string;
  branchName?: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  description: string;
  resolutionNotes?: string;
  assignedToAgent?: string;
  assignedToAgentId?: string;
  assignedToAgentRole?: string;
  createdAt: string; // ISO date or "YYYY-MM-DD"
  resolvedAt?: string;
  slaDueHours: number;
  slaDeadline?: string; // ISO string for dynamic countdown computation
  isAnonymous?: boolean;
  csatRating?: number; // 1 to 5
  csatComment?: string;
  messages?: TicketMessage[];
  attachments?: TicketAttachment[];
}

export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  category: TicketCategory;
  summary: string;
  content: string;
  helpfulCount: number;
  tags: string[];
}
