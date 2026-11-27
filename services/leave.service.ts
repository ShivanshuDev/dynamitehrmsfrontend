import { apiClient } from "./api";
import {
  LeaveBalance,
  LeaveRequest,
  ApplyLeaveDTO,
  CompOffRecord,
  LeaveEncashmentRequest,
  TeamAbsenceDay,
  LeavePolicyItem,
} from "@/types/leave";
import { User } from "@/types/auth";
import { ApiResponse } from "@/types/common";
import { kafkaService } from "@/lib/kafka/kafka.service";
import { storageManager } from "@/lib/storage/storageManager";
import { hasSubFeatureAccess, isSuperAdmin } from "@/lib/permissions";
import { companyService } from "./company.service";

const STORAGE_KEY_REQUESTS = "weardynamite_leave_requests_v2";
const STORAGE_KEY_COMPOFF = "weardynamite_leave_compoff_v2";
const STORAGE_KEY_ENCASH = "weardynamite_leave_encash_v2";

const INITIAL_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: "LEV-2026-101",
    employeeId: "emp-001",
    employeeName: "Shivanshu Mishra",
    department: "Engineering & Architecture",
    designation: "Executive Director & Super Admin",
    leaveType: "earned",
    startDate: "2026-12-05",
    endDate: "2026-12-08",
    daysCount: 4,
    reason: "Attending annual technology architecture council summit.",
    status: "approved",
    appliedOn: "2026-11-20",
    reviewedBy: "Executive Committee",
    reviewedOn: "2026-11-21",
    companyId: "comp-dynamite",
  },
  {
    id: "LEV-2026-102",
    employeeId: "emp-002",
    employeeName: "Aarav Sharma",
    department: "Human Resources",
    designation: "Hr Manager",
    leaveType: "casual",
    startDate: "2026-12-01",
    endDate: "2026-12-02",
    daysCount: 2,
    reason: "Family wedding reception out of station.",
    status: "pending",
    appliedOn: "2026-11-23",
    companyId: "comp-dynamite",
  },
  {
    id: "LEV-2026-103",
    employeeId: "emp-003",
    employeeName: "Priya Patel",
    department: "Engineering & Architecture",
    designation: "Senior Staff Engineer",
    leaveType: "sick",
    startDate: "2026-11-25",
    endDate: "2026-11-26",
    daysCount: 2,
    reason: "Viral seasonal flu and medical consultation.",
    status: "pending",
    appliedOn: "2026-11-24",
    companyId: "comp-dynamite",
  },
  {
    id: "LEV-2026-104",
    employeeId: "emp-004",
    employeeName: "Rohan Deshmukh",
    department: "Finance & Tax",
    designation: "Finance & Accounts Specialist",
    leaveType: "compensatory",
    startDate: "2026-12-10",
    endDate: "2026-12-10",
    daysCount: 1,
    reason: "Claiming Comp-Off for Q3 GST quarterly filing weekend duty.",
    status: "pending",
    appliedOn: "2026-11-22",
    companyId: "comp-dynamite",
  },
];

const INITIAL_HOSPITAL_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: "HOSP-LEV-101",
    employeeId: "HOSP-1002",
    employeeName: "Dr. Ananya Deshmukh, MD",
    department: "Clinical Administration & Medical Supt",
    designation: "Deputy Medical Superintendent",
    leaveType: "earned",
    startDate: "2026-12-10",
    endDate: "2026-12-12",
    daysCount: 3,
    reason: "Attending National NABH Healthcare Quality Conclave.",
    status: "approved",
    appliedOn: "2026-11-20",
    reviewedBy: "Dr. Rajeshwar Iyer (Medical Director)",
    reviewedOn: "2026-11-21",
    companyId: "comp-hospital-01",
  },
  {
    id: "HOSP-LEV-102",
    employeeId: "HOSP-1005",
    employeeName: "Sister Deepa Nair, BSc Nursing",
    department: "Nursing Administration",
    designation: "Chief Nursing Officer (CNO)",
    leaveType: "casual",
    startDate: "2026-12-01",
    endDate: "2026-12-02",
    daysCount: 2,
    reason: "Personal family commitment.",
    status: "pending",
    appliedOn: "2026-11-23",
    companyId: "comp-hospital-01",
  },
  {
    id: "HOSP-LEV-103",
    employeeId: "HOSP-1033",
    employeeName: "Dr. Rohan Nambiar, MD, FCCM",
    department: "Intensive Care Unit (ICU)",
    designation: "Senior Intensivist & Critical Care Specialist",
    leaveType: "sick",
    startDate: "2026-11-26",
    endDate: "2026-11-27",
    daysCount: 2,
    reason: "Acute migraine and rest advised by physician.",
    status: "pending",
    appliedOn: "2026-11-25",
    companyId: "comp-hospital-01",
  },
];

const INITIAL_COMP_OFF_RECORDS: CompOffRecord[] = [
  {
    id: "CO-2026-001",
    employeeId: "emp-001",
    employeeName: "Shivanshu Mishra",
    workedDate: "2026-11-15",
    shiftName: "Datacenter Migration Weekend Duty",
    hoursWorked: 9,
    reason: "Major core infra migration and KRaft Kafka upgrade on Saturday",
    creditsGranted: 1.0,
    validUntil: "2027-02-15",
    status: "available",
    approvedBy: "Board Advisory",
  },
  {
    id: "CO-2026-002",
    employeeId: "emp-004",
    employeeName: "Rohan Deshmukh",
    workedDate: "2026-11-08",
    shiftName: "Statutory Tax Audit Weekend",
    hoursWorked: 8,
    reason: "Income Tax Section 24Q quarterly audit compilation",
    creditsGranted: 1.0,
    validUntil: "2027-02-08",
    status: "available",
    approvedBy: "Head of Finance",
  },
  {
    id: "CO-2026-003",
    employeeId: "emp-003",
    employeeName: "Priya Patel",
    workedDate: "2026-10-25",
    shiftName: "Production Release Hotline",
    hoursWorked: 6,
    reason: "Hotfix deployment standby support",
    creditsGranted: 1.0,
    validUntil: "2027-01-25",
    status: "claimed",
    approvedBy: "Engineering Lead",
  },
];

const INITIAL_ENCASHMENTS: LeaveEncashmentRequest[] = [
  {
    id: "ENC-2026-001",
    employeeId: "emp-003",
    employeeName: "Priya Patel",
    department: "Engineering & Architecture",
    earnedBalanceTotal: 14,
    daysToEncash: 5,
    dailyRate: 10866,
    totalPayoutAmount: 54330,
    status: "pending",
    requestedDate: "2026-11-20",
  },
];

const STATUTORY_POLICIES: LeavePolicyItem[] = [
  {
    id: "POL-001",
    leaveType: "casual",
    name: "Casual Leave (CL)",
    annualQuota: 12,
    carryForwardLimit: 0,
    isEncashable: false,
    minNoticeDays: 1,
    requiresDocumentProof: false,
    statutoryCategory: "Statutory",
    description: "Short notice time-off for urgent personal affairs. Lapses annually on Dec 31st.",
  },
  {
    id: "POL-002",
    leaveType: "sick",
    name: "Medical & Sick Leave (SL)",
    annualQuota: 10,
    carryForwardLimit: 5,
    isEncashable: false,
    minNoticeDays: 0,
    requiresDocumentProof: true,
    statutoryCategory: "Statutory",
    description: "Paid health recuperation leave. Medical certificate required for >2 consecutive days.",
  },
  {
    id: "POL-003",
    leaveType: "earned",
    name: "Privileged / Earned Leave (PL)",
    annualQuota: 18,
    carryForwardLimit: 30,
    isEncashable: true,
    minNoticeDays: 7,
    requiresDocumentProof: false,
    statutoryCategory: "Statutory",
    description: "Annual vacation quota. Accrues 1.5 days/month. Encashable upon request or separation.",
  },
  {
    id: "POL-004",
    leaveType: "compensatory",
    name: "Compensatory Off (Comp-Off)",
    annualQuota: 6,
    carryForwardLimit: 0,
    isEncashable: false,
    minNoticeDays: 1,
    requiresDocumentProof: false,
    statutoryCategory: "Company Discretionary",
    description: "Earned by working on public holidays or authorized overtime. Valid for 90 days from credit date.",
  },
  {
    id: "POL-005",
    leaveType: "maternity",
    name: "Maternity Leave",
    annualQuota: 182, // 26 Weeks statutory
    carryForwardLimit: 0,
    isEncashable: false,
    minNoticeDays: 30,
    requiresDocumentProof: true,
    statutoryCategory: "Statutory",
    description: "26 weeks of 100% fully paid leave under Maternity Benefit Act for female employees.",
  },
  {
    id: "POL-006",
    leaveType: "paternity",
    name: "Paternity Leave",
    annualQuota: 14,
    carryForwardLimit: 0,
    isEncashable: false,
    minNoticeDays: 14,
    requiresDocumentProof: true,
    statutoryCategory: "Company Discretionary",
    description: "14 consecutive calendar days of paid bonding leave for new fathers.",
  },
];

export const leaveService = {
  // =========================================================================
  // 1. LEAVE BALANCES
  // =========================================================================
  async getLeaveBalances(user?: User | null): Promise<LeaveBalance[]> {
    return [
      {
        leaveType: "casual",
        label: "Casual Leave",
        totalAllocated: 12,
        used: 2,
        available: 10,
        runwayPercent: 83,
      },
      {
        leaveType: "sick",
        label: "Medical / Sick Leave",
        totalAllocated: 10,
        used: 1,
        available: 9,
        runwayPercent: 90,
      },
      {
        leaveType: "earned",
        label: "Privileged / Earned Leave",
        totalAllocated: 18,
        used: 4,
        available: 14,
        runwayPercent: 78,
      },
      {
        leaveType: "compensatory",
        label: "Compensatory Off",
        totalAllocated: 4,
        used: 1,
        available: 3,
        runwayPercent: 75,
      },
    ];
  },

  // =========================================================================
  // 2. LEAVE REQUESTS & RBAC FILTERING
  // =========================================================================
  async getLeaveRequests(status?: string, currentUser?: User | null): Promise<LeaveRequest[]> {
    const isHospital = companyService.isCurrentSessionHospital(currentUser);
    const targetCompId = currentUser?.companyId || (isHospital ? "comp-hospital-01" : "comp-dynamite");

    const defaultAll = [...INITIAL_LEAVE_REQUESTS, ...INITIAL_HOSPITAL_LEAVE_REQUESTS];
    let list: LeaveRequest[] = storageManager.getLocal(STORAGE_KEY_REQUESTS, defaultAll);
    if (!list || list.length === 0) {
      list = defaultAll;
      storageManager.setLocal(STORAGE_KEY_REQUESTS, list);
    } else {
      const hasHospital = list.some((r) => r.companyId === "comp-hospital-01");
      if (!hasHospital) {
        list = [...INITIAL_HOSPITAL_LEAVE_REQUESTS, ...list];
        storageManager.setLocal(STORAGE_KEY_REQUESTS, list);
      }
    }

    // Strict multi-tenant company isolation
    list = list.filter((r) => (r.companyId || "comp-dynamite") === targetCompId);

    // Role-based filtering:
    // If the user has permission to view all leaves ("leave_view_all" or "leave_approve" or is super_admin),
    // they see all requests. If NOT (i.e. regular employee), they ONLY see their own applications!
    if (currentUser) {
      const canViewAll =
        isSuperAdmin(currentUser) ||
        hasSubFeatureAccess(currentUser, "leave_view_all") ||
        hasSubFeatureAccess(currentUser, "leave_approve");

      if (!canViewAll) {
        list = list.filter(
          (r) =>
            r.employeeId === (currentUser.employeeId || currentUser.id) ||
            r.employeeName.toLowerCase() === (currentUser.name || "").toLowerCase()
        );
      }
    }

    if (status && status !== "all") {
      list = list.filter((r) => r.status === status);
    }

    return list;
  },

  async applyLeave(dto: ApplyLeaveDTO, user: User): Promise<LeaveRequest> {
    const start = new Date(dto.startDate);
    const end = new Date(dto.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const totalDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1);

    const isHospital = companyService.isCurrentSessionHospital(user);
    const targetCompId = user.companyId || (isHospital ? "comp-hospital-01" : "comp-dynamite");

    const newRequest: LeaveRequest = {
      id: `${isHospital ? "HOSP-" : ""}LEV-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      employeeId: user.employeeId || user.id || "emp-001",
      employeeName: user.name || "Employee",
      department: user.department || (isHospital ? "Clinical Care" : "Engineering & Architecture"),
      designation: user.designation || "Team Member",
      leaveType: dto.leaveType,
      startDate: dto.startDate,
      endDate: dto.endDate,
      daysCount: totalDays,
      reason: dto.reason,
      status: "pending",
      appliedOn: new Date().toISOString().split("T")[0],
      isEmergency: dto.isEmergency || false,
      companyId: targetCompId,
    };

    const currentAll = storageManager.getLocal(STORAGE_KEY_REQUESTS, [
      ...INITIAL_LEAVE_REQUESTS,
      ...INITIAL_HOSPITAL_LEAVE_REQUESTS,
    ]);
    const updatedList = [newRequest, ...currentAll];
    storageManager.setLocal(STORAGE_KEY_REQUESTS, updatedList);

    // Stream leave requisition event to Kafka
    kafkaService.produce({
      topic: "hrms.leave.requisitions",
      key: newRequest.employeeId,
      value: {
        eventType: "leave_applied",
        requisitionId: newRequest.id,
        employeeId: newRequest.employeeId,
        leaveType: newRequest.leaveType,
        startDate: newRequest.startDate,
        endDate: newRequest.endDate,
        daysCount: newRequest.daysCount,
        status: newRequest.status,
      },
      headers: {
        sourceModule: "leave.requisitions",
        senderId: user.employeeId || user.id,
      },
    });

    return newRequest;
  },

  async approveLeave(id: string, reviewerName = "HR Approver"): Promise<LeaveRequest> {
    const currentList = await this.getLeaveRequests("all", null);
    let target: LeaveRequest | undefined;

    const updatedList = currentList.map((r) => {
      if (r.id === id) {
        target = {
          ...r,
          status: "approved" as const,
          reviewedBy: reviewerName,
          reviewedOn: new Date().toISOString().split("T")[0],
        };
        return target;
      }
      return r;
    });

    storageManager.setLocal(STORAGE_KEY_REQUESTS, updatedList);

    // Stream to Kafka
    kafkaService.produce({
      topic: "hrms.leave.requisitions",
      key: id,
      value: {
        eventType: "leave_approved",
        requisitionId: id,
        reviewedBy: reviewerName,
        status: "approved",
      },
    });

    return target || currentList[0];
  },

  async rejectLeave(id: string, reviewerName = "HR Approver", reason = ""): Promise<LeaveRequest> {
    const currentList = await this.getLeaveRequests("all", null);
    let target: LeaveRequest | undefined;

    const updatedList = currentList.map((r) => {
      if (r.id === id) {
        target = {
          ...r,
          status: "rejected" as const,
          reviewedBy: reviewerName,
          rejectionReason: reason || "Unavailability of operational backup",
          reviewedOn: new Date().toISOString().split("T")[0],
        };
        return target;
      }
      return r;
    });

    storageManager.setLocal(STORAGE_KEY_REQUESTS, updatedList);

    // Stream to Kafka
    kafkaService.produce({
      topic: "hrms.leave.requisitions",
      key: id,
      value: {
        eventType: "leave_rejected",
        requisitionId: id,
        reviewedBy: reviewerName,
        reason,
        status: "rejected",
      },
    });

    return target || currentList[0];
  },

  // =========================================================================
  // 3. COMPENSATORY OFF (COMP-OFF) VAULT
  // =========================================================================
  async getCompOffRecords(employeeId?: string): Promise<CompOffRecord[]> {
    let list: CompOffRecord[] = storageManager.getLocal(STORAGE_KEY_COMPOFF, INITIAL_COMP_OFF_RECORDS);
    if (!list || list.length === 0) {
      list = INITIAL_COMP_OFF_RECORDS;
      storageManager.setLocal(STORAGE_KEY_COMPOFF, list);
    }
    if (employeeId) {
      return list.filter((c) => c.employeeId === employeeId);
    }
    return list;
  },

  async claimCompOff(id: string): Promise<CompOffRecord[]> {
    const list = await this.getCompOffRecords();
    const updated = list.map((c) => (c.id === id ? { ...c, status: "claimed" as const } : c));
    storageManager.setLocal(STORAGE_KEY_COMPOFF, updated);
    return updated;
  },

  // =========================================================================
  // 4. LEAVE ENCASHMENT & ANNUAL CARRY-FORWARD
  // =========================================================================
  async getEncashmentRequests(): Promise<LeaveEncashmentRequest[]> {
    let list: LeaveEncashmentRequest[] = storageManager.getLocal(STORAGE_KEY_ENCASH, INITIAL_ENCASHMENTS);
    if (!list || list.length === 0) {
      list = INITIAL_ENCASHMENTS;
      storageManager.setLocal(STORAGE_KEY_ENCASH, list);
    }
    return list;
  },

  async requestLeaveEncashment(
    user: User,
    daysToEncash: number,
    dailyRate = 10000
  ): Promise<LeaveEncashmentRequest> {
    const newEncash: LeaveEncashmentRequest = {
      id: `ENC-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      employeeId: user.employeeId || user.id || "emp-001",
      employeeName: user.name || "Employee",
      department: user.department || "Engineering",
      earnedBalanceTotal: 14,
      daysToEncash,
      dailyRate,
      totalPayoutAmount: daysToEncash * dailyRate,
      status: "pending",
      requestedDate: new Date().toISOString().split("T")[0],
    };

    const currentList = await this.getEncashmentRequests();
    const updatedList = [newEncash, ...currentList];
    storageManager.setLocal(STORAGE_KEY_ENCASH, updatedList);
    return newEncash;
  },

  // =========================================================================
  // 5. OUT-OF-OFFICE CALENDAR & TEAM ABSENCE HEATMAP
  // =========================================================================
  async getTeamAbsenceCalendar(user?: User | null): Promise<TeamAbsenceDay[]> {
    const isHospital = companyService.isCurrentSessionHospital(user);
    if (isHospital) {
      return [
        {
          date: "2026-12-01",
          dayOfWeek: "Mon",
          isWeekend: false,
          absentEmployees: [
            {
              employeeId: "HOSP-1005",
              employeeName: "Sister Deepa Nair, BSc Nursing",
              department: "Nursing Administration",
              leaveType: "casual",
              status: "pending",
            },
          ],
          collisionLevel: "normal",
        },
        {
          date: "2026-12-05",
          dayOfWeek: "Fri",
          isWeekend: false,
          absentEmployees: [
            {
              employeeId: "HOSP-1033",
              employeeName: "Dr. Rohan Nambiar, MD, FCCM",
              department: "Intensive Care Unit (ICU)",
              leaveType: "sick",
              status: "pending",
            },
          ],
          collisionLevel: "critical",
        },
        {
          date: "2026-12-10",
          dayOfWeek: "Wed",
          isWeekend: false,
          absentEmployees: [
            {
              employeeId: "HOSP-1002",
              employeeName: "Dr. Ananya Deshmukh, MD",
              department: "Clinical Administration & Medical Supt",
              leaveType: "earned",
              status: "approved",
            },
          ],
          collisionLevel: "normal",
        },
      ];
    }

    return [
      {
        date: "2026-12-01",
        dayOfWeek: "Mon",
        isWeekend: false,
        absentEmployees: [
          {
            employeeId: "emp-002",
            employeeName: "Aarav Sharma",
            department: "Human Resources",
            leaveType: "casual",
            status: "pending",
          },
        ],
        collisionLevel: "normal",
      },
      {
        date: "2026-12-02",
        dayOfWeek: "Tue",
        isWeekend: false,
        absentEmployees: [
          {
            employeeId: "emp-002",
            employeeName: "Aarav Sharma",
            department: "Human Resources",
            leaveType: "casual",
            status: "pending",
          },
        ],
        collisionLevel: "normal",
      },
      {
        date: "2026-12-05",
        dayOfWeek: "Fri",
        isWeekend: false,
        absentEmployees: [
          {
            employeeId: "emp-001",
            employeeName: "Shivanshu Mishra",
            department: "Engineering & Architecture",
            leaveType: "earned",
            status: "approved",
          },
          {
            employeeId: "emp-003",
            employeeName: "Priya Patel",
            department: "Engineering & Architecture",
            leaveType: "sick",
            status: "pending",
          },
        ],
        collisionLevel: "critical", // 2 key engineers out simultaneously!
      },
      {
        date: "2026-12-08",
        dayOfWeek: "Mon",
        isWeekend: false,
        absentEmployees: [
          {
            employeeId: "emp-001",
            employeeName: "Shivanshu Mishra",
            department: "Engineering & Architecture",
            leaveType: "earned",
            status: "approved",
          },
        ],
        collisionLevel: "normal",
      },
      {
        date: "2026-12-10",
        dayOfWeek: "Wed",
        isWeekend: false,
        absentEmployees: [
          {
            employeeId: "emp-004",
            employeeName: "Rohan Deshmukh",
            department: "Finance & Tax",
            leaveType: "compensatory",
            status: "pending",
          },
        ],
        collisionLevel: "normal",
      },
    ];
  },

  // =========================================================================
  // 6. STATUTORY LEAVE POLICIES
  // =========================================================================
  async getLeavePolicies(): Promise<LeavePolicyItem[]> {
    return STATUTORY_POLICIES;
  },
};
