export type AttendanceStatus =
  | "present"
  | "late"
  | "absent"
  | "half_day"
  | "on_leave"
  | "holiday"
  | "wfh"
  | "compoff"
  | "early_departure";

export interface BreakDetail {
  type: "Tea Break" | "Lunch Break" | "Coffee Break";
  durationMinutes: number;
  time: string;
}

export interface AttendanceRecord {
  id: string;
  companyId?: string;
  branchCompanyId?: string;
  branchId?: string;
  employeeId: string;
  internalEmployeeId?: string;
  employeeName: string;
  avatar?: string;
  department: string;
  departmentId?: string;
  designation?: string;
  date: number | string;
  dateFormatted?: string;
  checkIn: number | string;
  checkInFormatted?: string;
  checkOut?: number | string | null;
  checkOutFormatted?: string;
  workingHours: number;
  durationHours?: number;
  workingHoursFormatted?: string;
  breakMinutes?: number;
  teaBreakMinutes?: number;
  lunchBreakMinutes?: number;
  coffeeBreakMinutes?: number;
  breakDetails?: BreakDetail[];
  overtimeHours?: number;
  overtimeStatus?: "pending" | "approved" | "rejected" | "none";
  overtimeApprovedBy?: string;
  overtimePayEstimate?: number;
  status: AttendanceStatus;
  leaveType?: string;
  isEarlyDeparture?: boolean;
  isLate?: boolean;
  shiftCode?: string;
  shiftName?: string;
  terminalName?: string;
  location?: string;
  workMode?: "WFO" | "WFH" | "HYBRID" | "On-Duty" | "Comp-Off" | "Leave" | string;
  notes?: string;
  ipAddress?: string;
}

export interface DepartmentAttendanceRatio {
  departmentId: string;
  departmentName: string;
  total: number;
  present: number;
  late: number;
  onLeave: number;
  ratio: number;
}

export interface AttendanceStats {
  totalEmployees: number;
  presentToday: number;
  lateToday: number;
  absentToday: number;
  onLeaveToday: number;
  attendanceRate: number;
  punctualityScore?: number;
  avgWorkingHours?: number;
  departmentRatios?: DepartmentAttendanceRatio[];
}

export interface EmployeeAttendanceSummary {
  employee: {
    id: string;
    employeeId: string;
    name: string;
    department: string;
    designation: string;
    avatar?: string;
    status: string;
  };
  metrics: {
    totalDays: number;
    presentDays: number;
    lateDays: number;
    halfDays: number;
    absentDays: number;
    leaveDays: number;
    attendanceRatio: number;
    punctualityRatio: number;
    totalHoursWorked: number;
    averageHoursPerDay: number;
    overtimeHours: number;
  };
  logs: AttendanceRecord[];
}

export type ShiftType = "general" | "morning" | "evening" | "night" | "rotational";

export interface ShiftDefinition {
  id: string;
  name: string;
  code: string;
  startTime: string;
  endTime: string;
  breakDurationMinutes: number;
  gracePeriodMinutes: number;
  nightAllowance?: number;
  color: string;
  description: string;
}

export interface ShiftSchedule {
  id: string;
  employeeId: string;
  employeeName: string;
  internalEmployeeId?: string;
  department: string;
  designation?: string;
  shiftId: string;
  shiftName: string;
  shiftCode: string;
  effectiveFrom: string;
  effectiveTo?: string;
  assignedBy?: string;
}

export interface AttendanceRegularizationRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  internalEmployeeId?: string;
  department: string;
  date: string;
  requestedCheckIn: string;
  requestedCheckOut: string;
  reasonCategory:
    | "Biometric Failure"
    | "Airport Transit / Travel"
    | "Client On-Duty Visit"
    | "Forgot Punch"
    | "Power / VPN Outage";
  notes: string;
  attachmentName?: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface OvertimeRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  internalEmployeeId?: string;
  department: string;
  date: string;
  standardHours: number;
  actualHours: number;
  overtimeHours: number;
  multiplier: number;
  overtimePayEstimate: number;
  status: "pending_approval" | "approved" | "disputed";
  approvedBy?: string;
}

export interface BiometricTerminal {
  id: string;
  name: string;
  location: string;
  ipAddress: string;
  type: "Fingerprint" | "Face Recognition" | "RFID Card" | "Palm Vein";
  status: "online" | "offline" | "syncing";
  lastSyncAt: string;
  todayPunchesCount: number;
  firmwareVersion: string;
}


