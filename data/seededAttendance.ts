import {
  AttendanceRecord,
  AttendanceStatus,
  BreakDetail,
  ShiftDefinition,
  ShiftSchedule,
  AttendanceRegularizationRequest,
  OvertimeRecord,
  BiometricTerminal,
} from "@/types/attendance";
import { Employee } from "@/types/employee";

export const HOSPITAL_SHIFT_DEFINITIONS: ShiftDefinition[] = [
  {
    id: "shift-hosp-gen",
    name: "General Administrative & Diagnostics",
    code: "GEN-01",
    startTime: "09:00",
    endTime: "18:00",
    breakDurationMinutes: 60,
    gracePeriodMinutes: 15,
    color: "#6366f1",
    description: "Standard hospital administrative, OPD billing, pathology, and records shift.",
  },
  {
    id: "shift-hosp-mrn",
    name: "Morning Clinical & OPD Roster",
    code: "MRN-02",
    startTime: "07:00",
    endTime: "15:30",
    breakDurationMinutes: 45,
    gracePeriodMinutes: 10,
    color: "#10b981",
    description: "Inpatient morning rounds, OPD consultations, diagnostic blood draws, and day surgeries.",
  },
  {
    id: "shift-hosp-evn",
    name: "Evening Inpatient & Ward Care",
    code: "EVN-03",
    startTime: "15:00",
    endTime: "23:00",
    breakDurationMinutes: 45,
    gracePeriodMinutes: 15,
    color: "#f59e0b",
    description: "Evening medical rounds, post-op monitoring, ward vitals, and dispensing handovers.",
  },
  {
    id: "shift-hosp-ngt",
    name: "Night Emergency, ICU & Trauma",
    code: "NGT-04",
    startTime: "22:30",
    endTime: "07:30",
    breakDurationMinutes: 60,
    gracePeriodMinutes: 10,
    nightAllowance: 750,
    color: "#8b5cf6",
    description: "Overnight Level-1 trauma resuscitations, ICU coverage, and emergency OT standby with ₹750/shift allowance.",
  },
  {
    id: "shift-hosp-flx",
    name: "Flexible Clinical Rotational 40h",
    code: "FLX-05",
    startTime: "08:30",
    endTime: "17:30",
    breakDurationMinutes: 60,
    gracePeriodMinutes: 30,
    color: "#06b6d4",
    description: "Visiting super-specialists, clinical researchers, and telemedicine consultants.",
  },
];

export const SEEDED_HOSPITAL_SHIFTS: ShiftSchedule[] = [
  {
    id: "SCH-HOSP-01",
    employeeId: "emp-hosp-1001",
    internalEmployeeId: "EMP-HOSP-1001",
    employeeName: "Dr. Devendra Singhania, MD, FRCS",
    department: "Executive Medical Board & Clinical Governance",
    designation: "Chief Medical Director & CEO",
    shiftId: "shift-hosp-gen",
    shiftName: "General Administrative & Diagnostics",
    shiftCode: "GEN-01",
    effectiveFrom: "2026-11-01",
    assignedBy: "Super Admin",
  },
  {
    id: "SCH-HOSP-02",
    employeeId: "emp-hosp-1002",
    internalEmployeeId: "EMP-HOSP-1002",
    employeeName: "Dr. Rajeshwar Rao, MS",
    department: "Clinical Administration",
    designation: "Medical Superintendent",
    shiftId: "shift-hosp-gen",
    shiftName: "General Administrative & Diagnostics",
    shiftCode: "GEN-01",
    effectiveFrom: "2026-11-01",
    assignedBy: "Super Admin",
  },
  {
    id: "SCH-HOSP-03",
    employeeId: "emp-hosp-1005",
    internalEmployeeId: "EMP-HOSP-1005",
    employeeName: "Sister Mary Varghese, MSc",
    department: "Nursing Administration",
    designation: "Director of Nursing Administration",
    shiftId: "shift-hosp-mrn",
    shiftName: "Morning Clinical & OPD Roster",
    shiftCode: "MRN-02",
    effectiveFrom: "2026-11-01",
    assignedBy: "Super Admin",
  },
  {
    id: "SCH-HOSP-04",
    employeeId: "emp-hosp-1023",
    internalEmployeeId: "EMP-HOSP-1023",
    employeeName: "Dr. Ananya Deshmukh, MD",
    department: "Cardiology & Cath Lab",
    designation: "Consultant Interventional Cardiologist",
    shiftId: "shift-hosp-mrn",
    shiftName: "Morning Clinical & OPD Roster",
    shiftCode: "MRN-02",
    effectiveFrom: "2026-11-01",
    assignedBy: "Medical Superintendent",
  },
  {
    id: "SCH-HOSP-05",
    employeeId: "emp-hosp-1043",
    internalEmployeeId: "EMP-HOSP-1043",
    employeeName: "Dr. Rohan Nambiar, MD, FCCM",
    department: "Intensive Care Unit (ICU)",
    designation: "Chief Intensivist & Critical Care Lead",
    shiftId: "shift-hosp-ngt",
    shiftName: "Night Emergency, ICU & Trauma",
    shiftCode: "NGT-04",
    effectiveFrom: "2026-11-01",
    assignedBy: "Medical Superintendent",
  },
  {
    id: "SCH-HOSP-06",
    employeeId: "emp-hosp-1019",
    internalEmployeeId: "EMP-HOSP-1019",
    employeeName: "Gopal Krishna Murthy",
    department: "Pharmacy & Dispensing",
    designation: "Chief Hospital Pharmacist",
    shiftId: "shift-hosp-gen",
    shiftName: "General Administrative & Diagnostics",
    shiftCode: "GEN-01",
    effectiveFrom: "2026-11-01",
    assignedBy: "Super Admin",
  },
];

export const SEEDED_HOSPITAL_REGULARIZATIONS: AttendanceRegularizationRequest[] = [
  {
    id: "REG-HOSP-801",
    employeeId: "emp-hosp-1043",
    internalEmployeeId: "EMP-HOSP-1043",
    employeeName: "Dr. Rohan Nambiar, MD, FCCM",
    department: "Intensive Care Unit (ICU)",
    date: "2026-11-25",
    requestedCheckIn: "08:30 PM",
    requestedCheckOut: "07:30 AM",
    reasonCategory: "Biometric Failure",
    notes: "Emergency Code Blue resuscitation in Trauma Bay. Main ICU biometric terminal was occupied during patient intake.",
    attachmentName: "Trauma_Resuscitation_Log_Nov25.pdf",
    status: "pending",
    createdAt: "2026-11-25T20:45:00Z",
  },
  {
    id: "REG-HOSP-802",
    employeeId: "emp-hosp-1023",
    internalEmployeeId: "EMP-HOSP-1023",
    employeeName: "Dr. Ananya Deshmukh, MD",
    department: "Cardiology & Cath Lab",
    date: "2026-11-24",
    requestedCheckIn: "07:00 AM",
    requestedCheckOut: "04:30 PM",
    reasonCategory: "Client On-Duty Visit",
    notes: "Conducted live interventional angioplasty workshop at Regional Cardiology Conclave (AIIMS Delhi).",
    attachmentName: "Conclave_Speaker_Invitation.pdf",
    status: "approved",
    reviewedBy: "Dr. Devendra Singhania",
    reviewedAt: "2026-11-24T18:00:00Z",
    createdAt: "2026-11-24T07:15:00Z",
  },
  {
    id: "REG-HOSP-803",
    employeeId: "emp-hosp-1005",
    internalEmployeeId: "EMP-HOSP-1005",
    employeeName: "Sister Mary Varghese, MSc",
    department: "Nursing Administration",
    date: "2026-11-23",
    requestedCheckIn: "06:45 AM",
    requestedCheckOut: "03:45 PM",
    reasonCategory: "Forgot Punch",
    notes: "Shift handover coordination for 120 ward nurses during sudden power fluctuation. Signed manual register in Nursing Superintendent Office.",
    attachmentName: "Nursing_Manual_Register_Signed.pdf",
    status: "pending",
    createdAt: "2026-11-23T16:00:00Z",
  },
];

export const SEEDED_HOSPITAL_OVERTIME: OvertimeRecord[] = [
  {
    id: "OT-HOSP-901",
    employeeId: "emp-hosp-1043",
    internalEmployeeId: "EMP-HOSP-1043",
    employeeName: "Dr. Rohan Nambiar, MD, FCCM",
    department: "Intensive Care Unit (ICU)",
    date: "2026-11-25",
    standardHours: 8.5,
    actualHours: 11.5,
    overtimeHours: 3.0,
    multiplier: 1.5,
    overtimePayEstimate: 6200,
    status: "pending_approval",
  },
  {
    id: "OT-HOSP-902",
    employeeId: "emp-hosp-1023",
    internalEmployeeId: "EMP-HOSP-1023",
    employeeName: "Dr. Ananya Deshmukh, MD",
    department: "Cardiology & Cath Lab",
    date: "2026-11-24",
    standardHours: 8.5,
    actualHours: 11.0,
    overtimeHours: 2.5,
    multiplier: 1.5,
    overtimePayEstimate: 5100,
    status: "approved",
    approvedBy: "Dr. Devendra Singhania",
  },
  {
    id: "OT-HOSP-903",
    employeeId: "emp-hosp-1005",
    internalEmployeeId: "EMP-HOSP-1005",
    employeeName: "Sister Mary Varghese, MSc",
    department: "Nursing Administration",
    date: "2026-11-23",
    standardHours: 8.5,
    actualHours: 10.5,
    overtimeHours: 2.0,
    multiplier: 1.5,
    overtimePayEstimate: 2800,
    status: "pending_approval",
  },
];

export const SEEDED_HOSPITAL_TERMINALS: BiometricTerminal[] = [
  {
    id: "TERM-HOSP-01",
    name: "Main Hospital Entrance Turnstiles (4 Lanes)",
    location: "Atrium Lobby & Emergency Boulevard",
    ipAddress: "192.168.10.101",
    type: "Fingerprint",
    status: "online",
    lastSyncAt: new Date(Date.now() - 3 * 60000).toISOString(),
    todayPunchesCount: 1840,
    firmwareVersion: "v5.2.1-medsec-rfid",
  },
  {
    id: "TERM-HOSP-02",
    name: "Emergency & Trauma Resuscitation Bay Face-ID",
    location: "Trauma Level-1 Entry Gate 2",
    ipAddress: "192.168.10.105",
    type: "Face Recognition",
    status: "online",
    lastSyncAt: new Date(Date.now() - 1 * 60000).toISOString(),
    todayPunchesCount: 920,
    firmwareVersion: "v6.0.4-neuralbiomark",
  },
  {
    id: "TERM-HOSP-03",
    name: "Operation Theater Complex Clean-Room Scanner",
    location: "3rd Floor Surgical Suite Airlock",
    ipAddress: "192.168.10.110",
    type: "Palm Vein",
    status: "online",
    lastSyncAt: new Date(Date.now() - 5 * 60000).toISOString(),
    todayPunchesCount: 410,
    firmwareVersion: "v4.9.0-contactless",
  },
  {
    id: "TERM-HOSP-04",
    name: "ICU & CCU High-Dependency Unit Biometric Fob",
    location: "4th Floor Critical Care Bay",
    ipAddress: "192.168.10.115",
    type: "RFID Card",
    status: "online",
    lastSyncAt: new Date(Date.now() - 2 * 60000).toISOString(),
    todayPunchesCount: 650,
    firmwareVersion: "v3.8.4-rfidprox",
  },
  {
    id: "TERM-HOSP-05",
    name: "Central Pharmacy & Narcotics Vault Biometric Gate",
    location: "Ground Floor Main Dispensary",
    ipAddress: "192.168.10.120",
    type: "Fingerprint",
    status: "online",
    lastSyncAt: new Date(Date.now() - 8 * 60000).toISOString(),
    todayPunchesCount: 380,
    firmwareVersion: "v5.1.0-schedXsafe",
  },
];

/**
 * Standard break details configuration for full shift days
 */
export const STANDARD_BREAK_DETAILS: BreakDetail[] = [
  { type: "Tea Break", durationMinutes: 15, time: "11:15 AM" },
  { type: "Lunch Break", durationMinutes: 45, time: "01:30 PM" },
  { type: "Coffee Break", durationMinutes: 15, time: "04:45 PM" },
];

/**
 * Generates realistic attendance records matching all 437 hospital personnel for a single date.
 */
export function generateHospitalAttendanceRecords(
  employees: Employee[],
  targetDateStr?: string
): AttendanceRecord[] {
  const dateStr = targetDateStr || new Date().toISOString().slice(0, 10);
  const records: AttendanceRecord[] = [];

  const terminals = [
    "Hospital Main Lobby Turnstile 01",
    "Hospital Main Lobby Turnstile 02",
    "Emergency & Trauma Face-ID Bay",
    "Operation Theater Complex Clean-Room Scanner",
    "ICU High-Dependency Fob",
    "Central Pharmacy & Diagnostics Gate",
  ];

  // Specific indexes for Late, Leave, WFH, Comp-Off, and Absent to maintain realistic distributions
  const lateIndexes = new Set([12, 45, 88, 142, 210, 315]);
  const wfhIndexes = new Set([6, 22, 60, 95, 135, 175, 230, 280, 340, 390]);
  const compOffIndexes = new Set([18, 55, 110, 165, 225, 290, 360, 410]);
  const leaveIndexes = new Set([8, 25, 52, 79, 104, 131, 160, 185, 222, 250, 275, 301, 330, 355, 380, 405, 420, 435]);
  const absentIndexes = new Set([15, 38, 65, 92, 118, 149, 172, 199, 235, 262, 289, 312, 341, 368, 395, 412, 428, 436]);
  const overtimeIndexes = new Set([2, 5, 11, 23, 43, 67, 85, 105, 125, 150, 180, 205, 240, 285, 320, 365, 400]);

  employees.forEach((emp, index) => {
    let status: AttendanceStatus = "present";
    let workMode = "WFO";
    let leaveType: string | undefined = undefined;

    if (lateIndexes.has(index)) {
      status = "late";
      workMode = "WFO";
    } else if (wfhIndexes.has(index)) {
      status = "wfh";
      workMode = "WFH";
    } else if (compOffIndexes.has(index)) {
      status = "compoff";
      workMode = "Comp-Off";
    } else if (leaveIndexes.has(index)) {
      status = "on_leave";
      workMode = "Leave";
      leaveType = index % 3 === 0 ? "Privilege / Paid Leave (PL)" : index % 3 === 1 ? "Casual Leave (CL)" : "Sick Leave (SL)";
    } else if (absentIndexes.has(index)) {
      status = "absent";
      workMode = "Unexcused";
    }

    const empName = emp.name || `${emp.firstName} ${emp.lastName}`;
    const empId = emp.id;
    const internalId = emp.employeeId || emp.id;
    const department = typeof emp.department === "string" ? emp.department : (emp.department as { name?: string })?.name || "Clinical Operations";
    const designation = emp.designation || "Staff Member";
    const terminal = terminals[index % terminals.length];

    if (status === "on_leave") {
      records.push({
        id: `att-rec-${empId}-${dateStr}`,
        employeeId: empId,
        internalEmployeeId: internalId,
        employeeName: empName,
        avatar: emp.avatar,
        department,
        departmentId: emp.departmentId,
        designation,
        date: dateStr,
        dateFormatted: dateStr,
        checkIn: "",
        checkInFormatted: "--:--",
        checkOut: null,
        checkOutFormatted: "--:--",
        workingHours: 0,
        workingHoursFormatted: "0.0 hrs",
        breakMinutes: 0,
        status: "on_leave",
        leaveType,
        workMode: "Leave",
        notes: `Approved ${leaveType} (Sanctioned by Medical Superintendent & HOD)`,
        ipAddress: "N/A",
      });
      return;
    }

    if (status === "compoff") {
      records.push({
        id: `att-rec-${empId}-${dateStr}`,
        employeeId: empId,
        internalEmployeeId: internalId,
        employeeName: empName,
        avatar: emp.avatar,
        department,
        departmentId: emp.departmentId,
        designation,
        date: dateStr,
        dateFormatted: dateStr,
        checkIn: "",
        checkInFormatted: "--:--",
        checkOut: null,
        checkOutFormatted: "--:--",
        workingHours: 0,
        workingHoursFormatted: "0.0 hrs",
        breakMinutes: 0,
        status: "compoff",
        leaveType: "Compensatory Off",
        workMode: "Comp-Off",
        notes: "Compensatory off sanctioned in lieu of previous Level-1 Trauma night coverage",
        ipAddress: "N/A",
      });
      return;
    }

    if (status === "absent") {
      records.push({
        id: `att-rec-${empId}-${dateStr}`,
        employeeId: empId,
        internalEmployeeId: internalId,
        employeeName: empName,
        avatar: emp.avatar,
        department,
        departmentId: emp.departmentId,
        designation,
        date: dateStr,
        dateFormatted: dateStr,
        checkIn: "",
        checkInFormatted: "--:--",
        checkOut: null,
        checkOutFormatted: "--:--",
        workingHours: 0,
        workingHoursFormatted: "0.0 hrs",
        breakMinutes: 0,
        status: "absent",
        workMode: "Unexcused",
        notes: "No biometric punch recorded. Unexcused absence flag triggered by security gateway.",
        ipAddress: "N/A",
      });
      return;
    }

    // Determine shift timings
    const isLate = status === "late";
    const isWfh = status === "wfh";
    const hasOt = overtimeIndexes.has(index);

    const checkInHour = isLate ? "09" : (index % 3 === 0 ? "06" : index % 3 === 1 ? "08" : "09");
    const checkInMinute = isLate ? String(30 + (index % 25)).padStart(2, "0") : String(45 + (index % 15)).padStart(2, "0");
    const checkInFormatted = `${checkInHour}:${checkInMinute} AM`;

    const checkOutHour = hasOt ? (index % 3 === 0 ? "06" : index % 3 === 1 ? "08" : "09") : (index % 3 === 0 ? "03" : index % 3 === 1 ? "05" : "06");
    const checkOutMinute = String(15 + (index % 30)).padStart(2, "0");
    const checkOutFormatted = `${checkOutHour}:${checkOutMinute} PM`;

    const workingHours = hasOt ? 11.0 : (isLate ? 8.1 : (isWfh ? 8.0 : 8.5));
    const overtimeHours = hasOt ? 2.5 : 0;
    const breakMinutes = 75;

    records.push({
      id: `att-rec-${empId}-${dateStr}`,
      employeeId: empId,
      internalEmployeeId: internalId,
      employeeName: empName,
      avatar: emp.avatar,
      department,
      departmentId: emp.departmentId,
      designation,
      date: dateStr,
      dateFormatted: dateStr,
      checkIn: Date.now() - 8.5 * 3600000,
      checkInFormatted,
      checkOut: Date.now(),
      checkOutFormatted,
      workingHours,
      workingHoursFormatted: `${workingHours} hrs`,
      breakMinutes,
      teaBreakMinutes: 15,
      lunchBreakMinutes: 45,
      coffeeBreakMinutes: 15,
      breakDetails: STANDARD_BREAK_DETAILS,
      status,
      workMode,
      isLate,
      overtimeHours,
      overtimeStatus: hasOt ? "approved" : "none",
      overtimeApprovedBy: hasOt ? "Dr. Devendra Singhania, MD, FRCS" : undefined,
      overtimePayEstimate: hasOt ? Math.round(overtimeHours * 1250) : 0,
      shiftCode: index % 3 === 0 ? "MRN-02" : index % 3 === 1 ? "GEN-01" : "EVN-03",
      shiftName: index % 3 === 0 ? "Morning Clinical & OPD Roster" : index % 3 === 1 ? "General Administrative & Diagnostics" : "Evening Inpatient & Ward Care",
      terminalName: isWfh ? "Telemedicine Secure Gateway (GlobalProtect VPN)" : terminal,
      notes: isLate
        ? "Late Arrival (Clocked in after 15m grace window)"
        : isWfh
        ? "Remote Telemedicine Consultation & Diagnostic EMR Sync"
        : hasOt
        ? "Extended Critical OT Coverage (Overtime Approved by CMD)"
        : `Authenticated via ${terminal}`,
      ipAddress: isWfh ? "10.8.0.45" : `192.168.10.${100 + (index % 50)}`,
    });
  });

  return records;
}

/**
 * Generates a full month (30 days of November 2026) of realistic attendance records for all hospital employees.
 * Covers all statuses: present, wfh, leave (CL, SL, PL), compoff, absent, late, early departure, and overtime.
 */
export function generateMonthHospitalAttendanceRecords(
  employees: Employee[],
  year: number = 2026,
  month: number = 11 // November (1-indexed)
): AttendanceRecord[] {
  const allMonthRecords: AttendanceRecord[] = [];
  const daysInMonth = 30; // November has 30 days

  // Loop through all days of the month (1 to 30)
  for (let d = 1; d <= daysInMonth; d++) {
    const dayStr = String(d).padStart(2, "0");
    const monthStr = String(month).padStart(2, "0");
    const dateStr = `${year}-${monthStr}-${dayStr}`;
    const dayOfWeek = new Date(year, month - 1, d).getDay(); // 0 is Sunday, 6 is Saturday

    const isSunday = dayOfWeek === 0;
    const isPublicHoliday = d === 12; // Public Holiday: Guru Nanak Jayanti / Deepavali

    if (isSunday || isPublicHoliday) {
      employees.forEach((emp, empIdx) => {
        const empName = emp.name || `${emp.firstName} ${emp.lastName}`;
        const empId = emp.id;
        const internalId = emp.employeeId || emp.id;
        const department = typeof emp.department === "string" ? emp.department : (emp.department as { name?: string })?.name || "Clinical Operations";
        const designation = emp.designation || "Staff Member";

        // Some emergency doctors and nurses have weekend shift coverage
        const isWeekendDuty = isSunday && (empIdx % 7 === 0);

        if (isWeekendDuty && !isPublicHoliday) {
          allMonthRecords.push({
            id: `att-rec-${empId}-${dateStr}`,
            companyId: "comp-hospital-01",
            branchCompanyId: emp.branchCompanyId || "CMP-MSH-001",
            branchId: emp.branchId || "branch-msh-01",
            employeeId: empId,
            internalEmployeeId: internalId,
            employeeName: empName,
            avatar: emp.avatar,
            department,
            departmentId: emp.departmentId,
            designation,
            date: dateStr,
            dateFormatted: dateStr,
            checkIn: Date.now() - 8.5 * 3600000,
            checkInFormatted: "08:00 AM",
            checkOut: Date.now(),
            checkOutFormatted: "04:30 PM",
            workingHours: 8.5,
            workingHoursFormatted: "8.5 hrs",
            breakMinutes: 75,
            teaBreakMinutes: 15,
            lunchBreakMinutes: 45,
            coffeeBreakMinutes: 15,
            breakDetails: STANDARD_BREAK_DETAILS,
            status: "present",
            workMode: "WFO",
            overtimeHours: 2.0,
            overtimeStatus: "approved",
            overtimeApprovedBy: "Dr. Devendra Singhania, MD, FRCS",
            overtimePayEstimate: 3200,
            shiftCode: "EMR-SUN",
            shiftName: "Weekend Emergency & Trauma Coverage",
            notes: "Weekend Emergency Duty (Eligible for Comp-Off Credit)",
            ipAddress: `192.168.10.${100 + (empIdx % 50)}`,
          });
        } else {
          allMonthRecords.push({
            id: `att-rec-${empId}-${dateStr}`,
            companyId: "comp-hospital-01",
            branchCompanyId: emp.branchCompanyId || "CMP-MSH-001",
            branchId: emp.branchId || "branch-msh-01",
            employeeId: empId,
            internalEmployeeId: internalId,
            employeeName: empName,
            avatar: emp.avatar,
            department,
            departmentId: emp.departmentId,
            designation,
            date: dateStr,
            dateFormatted: dateStr,
            checkIn: "",
            checkInFormatted: "--:--",
            checkOut: null,
            checkOutFormatted: "--:--",
            workingHours: 0,
            workingHoursFormatted: "0.0 hrs",
            breakMinutes: 0,
            status: isPublicHoliday ? "holiday" : "holiday",
            workMode: isPublicHoliday ? "Corporate Holiday" : "Weekend Off",
            notes: isPublicHoliday
              ? "Gazetted Public Holiday: Guru Nanak Jayanti / Deepavali"
              : "Designated Weekly Off / Roster Rest Day",
            ipAddress: "N/A",
          });
        }
      });
      continue;
    }

    // Normal working weekdays
    // Deterministic pseudo-random variation per employee and day
    employees.forEach((emp, empIdx) => {
      const empName = emp.name || `${emp.firstName} ${emp.lastName}`;
      const empId = emp.id;
      const internalId = emp.employeeId || emp.id;
      const department = typeof emp.department === "string" ? emp.department : (emp.department as { name?: string })?.name || "Clinical Operations";
      const designation = emp.designation || "Staff Member";

      // Seed factor based on empIdx and day
      const seed = (empIdx * 31 + d * 17) % 100;

      let status: AttendanceStatus = "present";
      let workMode = "WFO";
      let leaveType: string | undefined = undefined;
      let isLate = false;
      let isEarly = false;
      let otHours = 0;
      let otStatus: "none" | "approved" | "pending" = "none";

      if (seed < 4) {
        // 4% Leave
        status = "on_leave";
        workMode = "Leave";
        leaveType = seed % 3 === 0 ? "Privilege / Paid Leave (PL)" : seed % 3 === 1 ? "Casual Leave (CL)" : "Sick Leave (SL)";
      } else if (seed < 7) {
        // 3% WFH
        status = "wfh";
        workMode = "WFH";
      } else if (seed < 9) {
        // 2% Comp-Off
        status = "compoff";
        workMode = "Comp-Off";
        leaveType = "Compensatory Off";
      } else if (seed < 12) {
        // 3% Late Arrival
        status = "late";
        workMode = "WFO";
        isLate = true;
      } else if (seed < 14) {
        // 2% Early Departure
        status = "early_departure";
        workMode = "WFO";
        isEarly = true;
      } else if (seed < 16) {
        // 2% Absent
        status = "absent";
        workMode = "Unexcused";
      } else {
        // 84% Regular Present
        status = "present";
        workMode = "WFO";
        if (seed >= 88) {
          otHours = 2.0 + ((seed % 3) * 0.5);
          otStatus = "approved";
        }
      }

      // Handle non-working statuses
      if (status === "on_leave") {
        allMonthRecords.push({
          id: `att-rec-${empId}-${dateStr}`,
          companyId: "comp-hospital-01",
          branchCompanyId: emp.branchCompanyId || "CMP-MSH-001",
          branchId: emp.branchId || "branch-msh-01",
          employeeId: empId,
          internalEmployeeId: internalId,
          employeeName: empName,
          avatar: emp.avatar,
          department,
          departmentId: emp.departmentId,
          designation,
          date: dateStr,
          dateFormatted: dateStr,
          checkIn: "",
          checkInFormatted: "--:--",
          checkOut: null,
          checkOutFormatted: "--:--",
          workingHours: 0,
          workingHoursFormatted: "0.0 hrs",
          breakMinutes: 0,
          status: "on_leave",
          leaveType,
          workMode: "Leave",
          notes: `Sanctioned ${leaveType} (Approved by HOD & Clinical Governance)`,
          ipAddress: "N/A",
        });
        return;
      }

      if (status === "compoff") {
        allMonthRecords.push({
          id: `att-rec-${empId}-${dateStr}`,
          companyId: "comp-hospital-01",
          branchCompanyId: emp.branchCompanyId || "CMP-MSH-001",
          branchId: emp.branchId || "branch-msh-01",
          employeeId: empId,
          internalEmployeeId: internalId,
          employeeName: empName,
          avatar: emp.avatar,
          department,
          departmentId: emp.departmentId,
          designation,
          date: dateStr,
          dateFormatted: dateStr,
          checkIn: "",
          checkInFormatted: "--:--",
          checkOut: null,
          checkOutFormatted: "--:--",
          workingHours: 0,
          workingHoursFormatted: "0.0 hrs",
          breakMinutes: 0,
          status: "compoff",
          leaveType: "Compensatory Off",
          workMode: "Comp-Off",
          notes: "Compensatory off availed for previous weekend trauma duty",
          ipAddress: "N/A",
        });
        return;
      }

      if (status === "absent") {
        allMonthRecords.push({
          id: `att-rec-${empId}-${dateStr}`,
          companyId: "comp-hospital-01",
          branchCompanyId: emp.branchCompanyId || "CMP-MSH-001",
          branchId: emp.branchId || "branch-msh-01",
          employeeId: empId,
          internalEmployeeId: internalId,
          employeeName: empName,
          avatar: emp.avatar,
          department,
          departmentId: emp.departmentId,
          designation,
          date: dateStr,
          dateFormatted: dateStr,
          checkIn: "",
          checkInFormatted: "--:--",
          checkOut: null,
          checkOutFormatted: "--:--",
          workingHours: 0,
          workingHoursFormatted: "0.0 hrs",
          breakMinutes: 0,
          status: "absent",
          workMode: "Unexcused",
          notes: "No biometric punch recorded. Unexcused absence flagged.",
          ipAddress: "N/A",
        });
        return;
      }

      // Check-in and check-out calculations
      const inHour = isLate ? "09" : (empIdx % 3 === 0 ? "06" : empIdx % 3 === 1 ? "08" : "09");
      const inMinute = isLate ? String(35 + (seed % 20)).padStart(2, "0") : String(45 + (seed % 15)).padStart(2, "0");
      const checkInFormatted = `${inHour}:${inMinute} AM`;

      const outHour = otHours > 0 ? "08" : (isEarly ? "02" : (empIdx % 3 === 0 ? "03" : empIdx % 3 === 1 ? "05" : "06"));
      const outMinute = isEarly ? "30" : String(15 + (seed % 30)).padStart(2, "0");
      const checkOutFormatted = `${outHour}:${outMinute} PM`;

      const workingHours = otHours > 0 ? (8.5 + otHours) : (isEarly ? 5.5 : (isLate ? 8.1 : (workMode === "WFH" ? 8.0 : 8.5)));

      allMonthRecords.push({
        id: `att-rec-${empId}-${dateStr}`,
        companyId: "comp-hospital-01",
        branchCompanyId: emp.branchCompanyId || "CMP-MSH-001",
        branchId: emp.branchId || "branch-msh-01",
        employeeId: empId,
        internalEmployeeId: internalId,
        employeeName: empName,
        avatar: emp.avatar,
        department,
        departmentId: emp.departmentId,
        designation,
        date: dateStr,
        dateFormatted: dateStr,
        checkIn: Date.now() - 8.5 * 3600000,
        checkInFormatted,
        checkOut: Date.now(),
        checkOutFormatted,
        workingHours,
        workingHoursFormatted: `${workingHours} hrs`,
        breakMinutes: 75,
        teaBreakMinutes: 15,
        lunchBreakMinutes: 45,
        coffeeBreakMinutes: 15,
        breakDetails: STANDARD_BREAK_DETAILS,
        status,
        workMode,
        isLate,
        isEarlyDeparture: isEarly,
        overtimeHours: otHours,
        overtimeStatus: otStatus,
        overtimeApprovedBy: otHours > 0 ? "Dr. Devendra Singhania, MD, FRCS" : undefined,
        overtimePayEstimate: otHours > 0 ? Math.round(otHours * 1250) : 0,
        shiftCode: empIdx % 3 === 0 ? "MRN-02" : empIdx % 3 === 1 ? "GEN-01" : "EVN-03",
        shiftName: empIdx % 3 === 0 ? "Morning Clinical & OPD Roster" : empIdx % 3 === 1 ? "General Administrative & Diagnostics" : "Evening Inpatient & Ward Care",
        terminalName: workMode === "WFH" ? "Telemedicine Secure Gateway (GlobalProtect VPN)" : "Hospital Main Lobby Turnstile 01",
        notes: isLate
          ? "Late Arrival (Check-in at " + checkInFormatted + " exceeds 15m grace window)"
          : isEarly
          ? "Authorized early departure for medical consultation"
          : workMode === "WFH"
          ? "Remote Telemedicine OPD & Case Review via Hospital Cloud"
          : otHours > 0
          ? `Overtime Shift (+${otHours}h OT Approved by CMD Dr. Singhania)`
          : "Standard Scheduled Clinical Shift Completed",
        ipAddress: workMode === "WFH" ? "10.8.0.45" : `192.168.10.${100 + (empIdx % 50)}`,
      });
    });
  }

  return allMonthRecords;
}

/**
 * Generates a full month of attendance records for ANY company's employees
 * strictly tagging them with companyId and branchCompanyId.
 */
export function generateMonthCompanyAttendanceRecords(
  employees: Employee[],
  companyId: string,
  year: number = 2026,
  month: number = 11
): AttendanceRecord[] {
  const allMonthRecords: AttendanceRecord[] = [];
  const daysInMonth = 30;

  for (let d = 1; d <= daysInMonth; d++) {
    const dayStr = String(d).padStart(2, "0");
    const monthStr = String(month).padStart(2, "0");
    const dateStr = `${year}-${monthStr}-${dayStr}`;
    const dayOfWeek = new Date(year, month - 1, d).getDay();

    const isSunday = dayOfWeek === 0;
    const isSaturday = dayOfWeek === 6;
    const isWeekend = isSunday || isSaturday;
    const isPublicHoliday = d === 12;

    if (isWeekend || isPublicHoliday) {
      employees.forEach((emp) => {
        allMonthRecords.push({
          id: `att-rec-${emp.id}-${dateStr}`,
          companyId,
          branchCompanyId: emp.branchCompanyId || "CMP-BLR-001",
          branchId: emp.branchId || "branch-blr-01",
          employeeId: emp.id,
          internalEmployeeId: emp.employeeId || emp.id,
          employeeName: emp.name || `${emp.firstName} ${emp.lastName}`,
          avatar: emp.avatar,
          department: typeof emp.department === "string" ? emp.department : "Engineering & Tech",
          departmentId: emp.departmentId || "dept-eng",
          designation: emp.designation || "Software Engineer",
          date: dateStr,
          dateFormatted: dateStr,
          checkIn: "",
          checkInFormatted: "--:--",
          checkOut: null,
          checkOutFormatted: "--:--",
          workingHours: 0,
          workingHoursFormatted: "0.0 hrs",
          breakMinutes: 0,
          status: "holiday",
          workMode: isPublicHoliday ? "Public Holiday" : "Weekend Off",
          notes: isPublicHoliday ? "Enterprise Holiday" : "Weekly Off",
          ipAddress: "N/A",
        });
      });
      continue;
    }

    employees.forEach((emp, empIdx) => {
      const empName = emp.name || `${emp.firstName} ${emp.lastName}`;
      const empId = emp.id;
      const internalId = emp.employeeId || emp.id;
      const department = typeof emp.department === "string" ? emp.department : "Engineering & Tech";
      const designation = emp.designation || "Software Engineer";

      const seed = (empIdx * 29 + d * 13) % 100;
      let status: AttendanceStatus = "present";
      let workMode = "WFO";
      let leaveType: string | undefined = undefined;
      let isLate = false;
      let isEarly = false;
      let otHours = 0;
      let otStatus: "none" | "approved" | "pending" = "none";

      if (seed < 4) {
        status = "on_leave";
        workMode = "Leave";
        leaveType = "Paid Leave (PL)";
      } else if (seed < 12) {
        status = "wfh";
        workMode = "WFH";
      } else if (seed < 16) {
        status = "late";
        workMode = "WFO";
        isLate = true;
      } else {
        status = "present";
        workMode = "WFO";
        if (seed >= 90) {
          otHours = 2.0;
          otStatus = "approved";
        }
      }

      const checkInMinutes = isLate ? 35 + (seed % 20) : 45 + (seed % 15);
      const checkInHour = isLate ? 10 : 9;
      const checkInFormatted = `${String(checkInHour).padStart(2, "0")}:${String(checkInMinutes).padStart(2, "0")} AM`;

      const checkOutHour = isEarly ? 16 : 18;
      const checkOutFormatted = `${String(checkOutHour).padStart(2, "0")}:30 PM`;

      allMonthRecords.push({
        id: `att-rec-${empId}-${dateStr}`,
        companyId,
        branchCompanyId: emp.branchCompanyId || "CMP-BLR-001",
        branchId: emp.branchId || "branch-blr-01",
        employeeId: empId,
        internalEmployeeId: internalId,
        employeeName: empName,
        avatar: emp.avatar,
        department,
        departmentId: emp.departmentId || "dept-eng",
        designation,
        date: dateStr,
        dateFormatted: dateStr,
        checkIn: status === "on_leave" ? "" : Date.now() - 8.5 * 3600000,
        checkInFormatted: status === "on_leave" ? "--:--" : checkInFormatted,
        checkOut: status === "on_leave" ? null : Date.now(),
        checkOutFormatted: status === "on_leave" ? "--:--" : checkOutFormatted,
        workingHours: status === "on_leave" ? 0 : isLate ? 8.0 : 8.5,
        workingHoursFormatted: status === "on_leave" ? "0.0 hrs" : isLate ? "8.0 hrs" : "8.5 hrs",
        breakMinutes: status === "on_leave" ? 0 : 60,
        teaBreakMinutes: 15,
        lunchBreakMinutes: 45,
        breakDetails: STANDARD_BREAK_DETAILS,
        status,
        leaveType,
        workMode,
        isLate,
        isEarlyDeparture: isEarly,
        overtimeHours: otHours,
        overtimeStatus: otStatus,
        overtimeApprovedBy: otHours > 0 ? "Shivanshu Mishra" : undefined,
        overtimePayEstimate: otHours > 0 ? 2500 : 0,
        shiftCode: "GEN-01",
        shiftName: "Standard Engineering Shift",
        terminalName: workMode === "WFH" ? "Cloud VPN Gateway" : "Bangalore Campus Bio-Turnstile 01",
        notes: isLate ? "Late punch logged" : workMode === "WFH" ? "Remote WFH" : "Present on duty",
        ipAddress: workMode === "WFH" ? "10.0.4.12" : "192.168.1.102",
      });
    });
  }

  return allMonthRecords;
}
