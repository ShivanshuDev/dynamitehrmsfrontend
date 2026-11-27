export type LeaveType =
  | "casual"
  | "sick"
  | "earned"
  | "maternity"
  | "paternity"
  | "compensatory"
  | "bereavement"
  | "wfh";

export type LeaveStatus = "pending" | "approved" | "rejected" | "cancelled";

export interface LeaveBalance {
  leaveType: LeaveType;
  label: string;
  totalAllocated: number;
  used: number;
  available: number;
  runwayPercent?: number;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  avatar?: string;
  department: string;
  designation?: string;
  leaveType: LeaveType;
  startDate: number | string;
  endDate: number | string;
  daysCount: number;
  reason: string;
  status: LeaveStatus;
  appliedOn?: number | string;
  reviewedBy?: string;
  reviewedOn?: number | string;
  rejectionReason?: string;
  attachmentUrl?: string;
  isEmergency?: boolean;
  companyId?: string;
}

export interface ApplyLeaveDTO {
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  attachmentUrl?: string;
  isEmergency?: boolean;
}

export interface CompOffRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  workedDate: string;
  shiftName: string;
  hoursWorked: number;
  reason: string;
  creditsGranted: number; // e.g. 1.0 or 0.5 days
  validUntil: string;
  status: "available" | "claimed" | "expired";
  approvedBy: string;
}

export interface LeaveEncashmentRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  earnedBalanceTotal: number;
  daysToEncash: number;
  dailyRate: number;
  totalPayoutAmount: number;
  status: "pending" | "approved" | "processed_in_payroll" | "rejected";
  requestedDate: string;
}

export interface TeamAbsenceDay {
  date: string;
  dayOfWeek: string;
  isWeekend: boolean;
  absentEmployees: {
    employeeId: string;
    employeeName: string;
    department: string;
    leaveType: LeaveType;
    status: LeaveStatus;
  }[];
  collisionLevel: "normal" | "warning" | "critical"; // critical if >2 employees in same dept are off
}

export interface LeavePolicyItem {
  id: string;
  leaveType: LeaveType;
  name: string;
  annualQuota: number;
  carryForwardLimit: number;
  isEncashable: boolean;
  minNoticeDays: number;
  requiresDocumentProof: boolean;
  statutoryCategory: "Statutory" | "Company Discretionary";
  description: string;
}
