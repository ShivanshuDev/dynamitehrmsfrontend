import { apiClient } from "./api";
import {
  AttendanceRecord,
  AttendanceStats,
  ShiftDefinition,
  ShiftSchedule,
  AttendanceRegularizationRequest,
  OvertimeRecord,
  BiometricTerminal,
} from "@/types/attendance";
import { ApiResponse } from "@/types/common";
import { kafkaService } from "@/lib/kafka/kafka.service";
import { companyService } from "./company.service";
import { appDatabase } from "./database/appDatabase.service";

export const SHIFT_DEFINITIONS: ShiftDefinition[] = [
  {
    id: "shift-gen",
    name: "General Corporate Shift",
    code: "GEN-01",
    startTime: "09:00",
    endTime: "18:00",
    breakDurationMinutes: 60,
    gracePeriodMinutes: 15,
    color: "#6366f1",
    description: "Standard business hours with 15m grace window and 1-hour lunch recess.",
  },
  {
    id: "shift-mrn",
    name: "Early Morning Operations",
    code: "MRN-02",
    startTime: "06:00",
    endTime: "15:00",
    breakDurationMinutes: 60,
    gracePeriodMinutes: 10,
    color: "#10b981",
    description: "Facility maintenance, datacenters, and morning logistics support.",
  },
  {
    id: "shift-evn",
    name: "Evening Support Shift",
    code: "EVN-03",
    startTime: "14:00",
    endTime: "23:00",
    breakDurationMinutes: 60,
    gracePeriodMinutes: 15,
    color: "#f59e0b",
    description: "EMEA client coverage and afternoon software delivery support.",
  },
  {
    id: "shift-ngt",
    name: "Night Rotational Shift",
    code: "NGT-04",
    startTime: "22:00",
    endTime: "07:00",
    breakDurationMinutes: 60,
    gracePeriodMinutes: 10,
    nightAllowance: 500,
    color: "#8b5cf6",
    description: "US market coverage with ₹500/night hazardous/night allowance subsidy.",
  },
  {
    id: "shift-flx",
    name: "Flexible Core 40h",
    code: "FLX-05",
    startTime: "08:30",
    endTime: "17:30",
    breakDurationMinutes: 60,
    gracePeriodMinutes: 30,
    color: "#06b6d4",
    description: "R&D and engineering flexible arrival between 08:30 AM to 10:30 AM.",
  },
];

export const attendanceService = {
  /**
   * Fetch current attendance metrics
   */
  async getAttendanceStats(companyId?: string, branchCompanyId?: string): Promise<AttendanceStats> {
    const isHospital = companyId
      ? (companyId === "comp-hospital-01" || companyId.includes("hosp"))
      : companyService.isCurrentSessionHospital();
    const targetCompId = companyId || (isHospital ? "comp-hospital-01" : "comp-it-01");
    try {
      const response = await apiClient.get<ApiResponse<AttendanceStats>>("/attendance/stats", {
        params: { companyId: targetCompId, branchCompanyId },
      });
      if (response.data?.data && response.data.data.totalEmployees > 0) {
        return response.data.data;
      }
    } catch {}

    // Read and compute dynamically from Database & Redis Cache
    return appDatabase.getAttendanceStats(targetCompId, branchCompanyId);
  },

  /**
   * Fetch daily attendance logs with multi-filtering
   */
  async getAttendanceLogs(
    params: {
      date?: string;
      department?: string;
      status?: string;
      search?: string;
      employeeId?: string;
      companyId?: string;
      branchCompanyId?: string;
    } = {}
  ): Promise<AttendanceRecord[]> {
    try {
      const response = await apiClient.get<ApiResponse<AttendanceRecord[]>>("/attendance/logs", {
        params: {
          date: params.date,
          department: params.department && params.department !== "all" ? params.department : undefined,
          status: params.status && params.status !== "all" ? params.status : undefined,
          search: params.search,
          employeeId: params.employeeId && params.employeeId !== "all" ? params.employeeId : undefined,
          companyId: params.companyId,
          branchCompanyId: params.branchCompanyId,
        },
      });
      if (response.data?.data && response.data.data.length > 0) {
        return response.data.data;
      }
    } catch {}

    // Read from Database and Redis Caching Engine
    return appDatabase.getAttendanceRecords(params);
  },

  /**
   * Fetch daily attendance logs using cursor-based pagination
   */
  async getAttendanceLogsCursor(
    params: {
      date?: string;
      department?: string;
      status?: string;
      search?: string;
      employeeId?: string;
      companyId?: string;
      limit?: number;
      after?: string | null;
      before?: string | null;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
    } = {}
  ): Promise<import("@/lib/pagination/cursorPagination").CursorPaginatedResult<AttendanceRecord>> {
    const isHospital = params.companyId === "comp-hospital-01" || companyService.isCurrentSessionHospital();
    const targetCompId = params.companyId || (isHospital ? "comp-hospital-01" : "comp-it-01");
    return appDatabase.getAttendanceRecordsCursor({
      ...params,
      companyId: targetCompId,
    });
  },

  /**
   * Save a supervisor manual punch override
   */
  updateAttendanceRecord(recordId: string, updates: Partial<AttendanceRecord>): boolean {
    const updated = appDatabase.updateAttendanceRecord(recordId, updates);
    return Boolean(updated);
  },

  /**
   * Fetch detailed attendance history and KPI ratios for a single employee
   */
  async getEmployeeAttendanceSummary(
    employeeId: string,
    month?: string,
    year?: number
  ): Promise<import("@/types/attendance").EmployeeAttendanceSummary | null> {
    const targetMonth = month || "11";
    const targetYear = year || 2026;
    const monthPrefix = `${targetYear}-${String(targetMonth).padStart(2, "0")}`;

    // Read full month logs for this employee from Database
    const allEmpLogs = await appDatabase.getAttendanceRecords({ employeeId });
    const logs = allEmpLogs
      .filter((l) => {
        const d = typeof l.date === "string" ? l.date : new Date(Number(l.date)).toISOString().slice(0, 10);
        return d.startsWith(monthPrefix);
      })
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));

    const emp = appDatabase.getEmployees().find((e) => e.id === employeeId || e.employeeId === employeeId);

    const totalDays = logs.length > 0 ? logs.length : 30;
    const presentDays = logs.filter((l) => l.status === "present").length;
    const wfhDays = logs.filter((l) => l.status === "wfh").length;
    const lateDays = logs.filter((l) => l.status === "late").length;
    const leaveDays = logs.filter((l) => l.status === "on_leave").length;
    const compOffDays = logs.filter((l) => l.status === "compoff").length;
    const absentDays = logs.filter((l) => l.status === "absent").length;
    const totalWorkingShiftDays = logs.filter((l) => l.status !== "holiday").length || 26;
    const actualPresentOrWorking = presentDays + wfhDays + lateDays;
    const attendanceRatio = totalWorkingShiftDays > 0 ? Number(((actualPresentOrWorking / totalWorkingShiftDays) * 100).toFixed(1)) : 96.0;
    const punctualityRatio = actualPresentOrWorking > 0 ? Number((((presentDays + wfhDays) / actualPresentOrWorking) * 100).toFixed(1)) : 98.2;
    const totalHoursWorked = Number(logs.reduce((sum, l) => sum + (l.workingHours || 0), 0).toFixed(1)) || 204.0;
    const averageHoursPerDay = actualPresentOrWorking > 0 ? Number((totalHoursWorked / actualPresentOrWorking).toFixed(1)) : 8.5;
    const overtimeHours = Number(logs.reduce((sum, l) => sum + (l.overtimeHours || 0), 0).toFixed(1)) || 6.0;

    return {
      employee: {
        id: employeeId,
        employeeId: emp?.employeeId || employeeId,
        name: emp?.name || (emp ? `${emp.firstName} ${emp.lastName}` : "Staff Member"),
        department: typeof emp?.department === "string" ? emp.department : (emp?.department as unknown as { name?: string })?.name || "Clinical Operations",
        designation: emp?.designation || "Staff",
        avatar: emp?.avatar,
        status: "active",
      },
      metrics: {
        totalDays,
        presentDays: presentDays + wfhDays,
        lateDays,
        halfDays: 0,
        absentDays,
        leaveDays: leaveDays + compOffDays,
        attendanceRatio,
        punctualityRatio,
        totalHoursWorked,
        averageHoursPerDay,
        overtimeHours,
      },
      logs,
    };
  },

  /**
   * Fetch active punch / shift clock state from Redis
   */
  async getActivePunch(employeeId?: string) {
    if (employeeId) {
      const redisState = await appDatabase.getActivePunchState(employeeId);
      if (redisState) {
        return {
          isCheckedIn: redisState.isCheckedIn,
          punchTime: redisState.punchTime,
          workLocation: redisState.workLocation,
        };
      }
    }
    try {
      const response = await apiClient.get<ApiResponse<Record<string, unknown>>>("/attendance/active", {
        params: { employeeId },
      });
      return response.data.data;
    } catch {
      return null;
    }
  },

  /**
   * Check in employee (clock in)
   */
  async checkIn(
    employeeId: string,
    employeeName: string,
    department: string,
    workMode: string = "WFO",
    location: string = "Metropolitan Super-Specialty Hospital & Trauma Center"
  ): Promise<AttendanceRecord> {
    const result = await appDatabase.punchIn(employeeId, employeeName, department, workMode, location);

    // Stream punch telemetry to Apache Kafka topic
    kafkaService.produce({
      topic: "hrms.attendance.punches",
      key: employeeId,
      value: {
        recordId: result.id,
        employeeId,
        employeeName,
        department,
        workMode,
        punchType: "CLOCK_IN",
        timestamp: Date.now(),
        status: result.status,
      },
      headers: {
        sourceModule: "attendance.punches",
        senderId: employeeId,
      },
    });

    apiClient.post("/attendance/punch-in", {
      employeeId,
      employeeName,
      department,
      workMode,
    }).catch(() => {});

    return result;
  },

  /**
   * Check out employee (clock out)
   */
  async checkOut(recordId?: string, employeeId?: string): Promise<AttendanceRecord> {
    const empId = employeeId || "emp-hosp-1001";
    const result = await appDatabase.punchOut(empId, recordId);

    // Stream punch-out telemetry to Apache Kafka
    kafkaService.produce({
      topic: "hrms.attendance.punches",
      key: result.employeeId,
      value: {
        recordId: result.id,
        employeeId: result.employeeId,
        punchType: "CLOCK_OUT",
        workingHours: result.workingHours,
        overtimeHours: result.overtimeHours || 0,
        timestamp: Date.now(),
      },
      headers: {
        sourceModule: "attendance.punches",
        senderId: result.employeeId,
      },
    });

    apiClient.post("/attendance/punch-out", {
      recordId: result.id,
    }).catch(() => {});

    return result;
  },

  // ----------------------------------------------------
  // SHIFT ROSTER & SCHEDULING MANAGEMENT
  // ----------------------------------------------------
  getShiftDefinitions(companyId?: string): ShiftDefinition[] {
    return appDatabase.getShiftDefinitions(companyId);
  },

  getShiftRoster(companyId?: string): ShiftSchedule[] {
    return appDatabase.getShiftRoster(companyId);
  },

  assignShift(schedule: Omit<ShiftSchedule, "id">): ShiftSchedule {
    return appDatabase.assignShift(schedule);
  },

  // ----------------------------------------------------
  // REGULARIZATION & MISSED PUNCH REQUESTS
  // ----------------------------------------------------
  getRegularizationRequests(companyId?: string): AttendanceRegularizationRequest[] {
    return appDatabase.getRegularizations(companyId);
  },

  submitRegularization(
    request: Omit<AttendanceRegularizationRequest, "id" | "status" | "createdAt">
  ): AttendanceRegularizationRequest {
    const newReq = appDatabase.submitRegularization(request);

    // Stream regularization request to Kafka
    kafkaService.produce({
      topic: "hrms.attendance.regularizations",
      key: newReq.employeeId,
      value: {
        eventType: "regularization_submitted",
        requestId: newReq.id,
        employeeId: newReq.employeeId,
        date: newReq.date,
        reasonCategory: newReq.reasonCategory,
        notes: newReq.notes,
        status: newReq.status,
      },
      headers: {
        sourceModule: "attendance.regularizations",
        senderId: newReq.employeeId,
      },
    });

    return newReq;
  },

  approveRegularization(requestId: string, reviewerName: string = "Super Admin"): boolean {
    const success = appDatabase.approveRegularization(requestId, reviewerName);
    if (success) {
      kafkaService.produce({
        topic: "hrms.attendance.regularizations",
        key: requestId,
        value: {
          eventType: "regularization_approved",
          requestId,
          reviewedBy: reviewerName,
          status: "approved",
        },
        headers: {
          sourceModule: "attendance.regularizations",
          senderId: reviewerName,
        },
      });
    }
    return success;
  },

  rejectRegularization(requestId: string, reviewerName: string = "Super Admin"): boolean {
    return appDatabase.rejectRegularization(requestId, reviewerName);
  },

  // ----------------------------------------------------
  // OVERTIME MANAGEMENT
  // ----------------------------------------------------
  getOvertimeRecords(companyId?: string): OvertimeRecord[] {
    return appDatabase.getOvertimeRecords(companyId);
  },

  approveOvertime(recordId: string, approverName: string = "Super Admin"): boolean {
    return appDatabase.approveOvertime(recordId, approverName);
  },

  // ----------------------------------------------------
  // BIOMETRIC TERMINALS IoT INTEGRATION
  // ----------------------------------------------------
  getBiometricTerminals(companyId?: string): BiometricTerminal[] {
    return appDatabase.getBiometricTerminals(companyId);
  },

  async syncBiometricTerminals(companyId?: string): Promise<{ syncedCount: number; timestamp: string }> {
    const terminals = appDatabase.getBiometricTerminals(companyId);
    terminals.forEach((t) => appDatabase.syncBiometricTerminal(t.id));
    const refreshed = appDatabase.getBiometricTerminals(companyId);
    return {
      syncedCount: refreshed.reduce((acc, curr) => acc + curr.todayPunchesCount, 0),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
  },
};

