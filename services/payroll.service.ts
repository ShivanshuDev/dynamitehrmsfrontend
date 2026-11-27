import { apiClient } from "./api";
import {
  PayrollSummary,
  SalarySlip,
  AttendanceLOPRecord,
  StatutoryCompliancePackage,
  AIAuditReport,
  PayrollAnomaly,
  BankPayoutBatch,
  BankDisbursalFormat,
  EarnedWageRecord,
  SalaryHikeScenario,
  CryptographicVerification,
} from "@/types/payroll";
import { ApiResponse } from "@/types/common";
import { kafkaService } from "@/lib/kafka/kafka.service";
import { storageManager } from "@/lib/storage/storageManager";
import { companyService } from "./company.service";
import { featureSeederService } from "./featureSeeder.service";

const STORAGE_KEY_SLIPS = "weardynamite_payroll_slips_v2";
const STORAGE_KEY_AUDIT = "weardynamite_payroll_audit_v2";
const STORAGE_KEY_EWA = "weardynamite_payroll_ewa_v2";
const STORAGE_KEY_LOP = "weardynamite_payroll_lop_v2";

// Helper to compute deterministic SHA-256 hash simulation
function generateHMACSha256(payload: string): string {
  let hash = 0;
  for (let i = 0; i < payload.length; i++) {
    const char = payload.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).padStart(8, "0");
  return `0x${hex}7f89b4c12d3e5f6a8b9c0d1e2f3a4b5c6d7e8f90`;
}

// =========================================================================
// INITIAL ENTERPRISE PAYROLL MOCK DATA (High-Fidelity)
// =========================================================================
const INITIAL_SALARY_SLIPS: SalarySlip[] = [
  {
    id: "PAY-2026-11-001",
    employeeId: "emp-001",
    employeeName: "Shivanshu Mishra",
    designation: "Executive Director & Board Advisor & Super Admin",
    department: "Engineering & Architecture",
    panNumber: "ABCDE1234F",
    bankAccount: "910284729104",
    bankName: "HDFC Bank Ltd",
    ifscCode: "HDFC0001234",
    uanNumber: "101928475829",
    taxRegime: "NEW_REGIME",
    month: "November",
    year: 2026,
    paymentDate: "2026-11-30",
    disbursementDate: "2026-11-30",
    paymentMode: "Bank Transfer",
    earnings: {
      basic: 212500,
      hra: 106250,
      specialAllowance: 63750,
      conveyance: 21250,
      performanceBonus: 21250,
      overtimePay: 0,
      shiftAllowance: 0,
    },
    deductions: {
      providentFund: 21250,
      professionalTax: 200,
      tds: 32550,
      healthInsurance: 3000,
      lopDeduction: 0,
      salaryAdvanceRecovery: 0,
      otherDeductions: 0,
    },
    grossSalary: 425000,
    totalDeductions: 57000,
    netSalary: 368000,
    status: "paid",
    attendanceSummary: {
      totalWorkingDays: 30,
      presentDays: 28,
      approvedLeaves: 2,
      unexcusedAbsences: 0,
      overtimeHours: 8,
    },
    cryptoSignature: {
      signatureHash: generateHMACSha256("PAY-2026-11-001:emp-001:368000:2026-11-30"),
      signatureAlgorithm: "HMAC-SHA256",
      signedAt: "2026-11-30T10:15:00Z",
      issuerId: "DYNAMITE-CORP-SEC-CA",
      verificationUrl: "https://verify.weardynamite.com/payroll/PAY-2026-11-001",
      isTamperEvident: true,
    },
  },
  {
    id: "PAY-2026-11-002",
    employeeId: "emp-002",
    employeeName: "Aarav Sharma",
    designation: "Hr Manager",
    department: "Human Resources",
    panNumber: "PQRST5678G",
    bankAccount: "501004829104",
    bankName: "ICICI Bank Ltd",
    ifscCode: "ICIC0005678",
    uanNumber: "101837492817",
    taxRegime: "OLD_REGIME",
    month: "November",
    year: 2026,
    paymentDate: "2026-11-30",
    disbursementDate: "2026-11-30",
    paymentMode: "Bank Transfer",
    earnings: {
      basic: 133333,
      hra: 66666,
      specialAllowance: 40000,
      conveyance: 13333,
      performanceBonus: 13334,
      overtimePay: 0,
      shiftAllowance: 0,
    },
    deductions: {
      providentFund: 16000,
      professionalTax: 200,
      tds: 18800,
      healthInsurance: 2000,
      lopDeduction: 0,
      salaryAdvanceRecovery: 0,
      otherDeductions: 0,
    },
    grossSalary: 266666,
    totalDeductions: 37000,
    netSalary: 229666,
    status: "paid",
    attendanceSummary: {
      totalWorkingDays: 30,
      presentDays: 29,
      approvedLeaves: 1,
      unexcusedAbsences: 0,
      overtimeHours: 4,
    },
    cryptoSignature: {
      signatureHash: generateHMACSha256("PAY-2026-11-002:emp-002:229666:2026-11-30"),
      signatureAlgorithm: "HMAC-SHA256",
      signedAt: "2026-11-30T10:15:00Z",
      issuerId: "DYNAMITE-CORP-SEC-CA",
      verificationUrl: "https://verify.weardynamite.com/payroll/PAY-2026-11-002",
      isTamperEvident: true,
    },
  },
  {
    id: "PAY-2026-11-003",
    employeeId: "emp-003",
    employeeName: "Priya Patel",
    designation: "Senior Staff Engineer",
    department: "Engineering & Architecture",
    panNumber: "XYZAB9012H",
    bankAccount: "309182740192",
    bankName: "State Bank of India",
    ifscCode: "SBIN0004321",
    uanNumber: "101938472910",
    taxRegime: "NEW_REGIME",
    month: "November",
    year: 2026,
    paymentDate: "2026-11-30",
    disbursementDate: "2026-11-30",
    paymentMode: "Bank Transfer",
    earnings: {
      basic: 160000,
      hra: 80000,
      specialAllowance: 48000,
      conveyance: 16000,
      performanceBonus: 16000,
      overtimePay: 6000,
      shiftAllowance: 0,
    },
    deductions: {
      providentFund: 19200,
      professionalTax: 200,
      tds: 22000,
      healthInsurance: 2500,
      lopDeduction: 10666, // 1 Day LOP
      salaryAdvanceRecovery: 0,
      otherDeductions: 0,
    },
    grossSalary: 326000,
    totalDeductions: 54566,
    netSalary: 271434,
    status: "paid",
    attendanceSummary: {
      totalWorkingDays: 30,
      presentDays: 27,
      approvedLeaves: 2,
      unexcusedAbsences: 1, // 1 Day LOP deducted
      overtimeHours: 12,
    },
    cryptoSignature: {
      signatureHash: generateHMACSha256("PAY-2026-11-003:emp-003:271434:2026-11-30"),
      signatureAlgorithm: "HMAC-SHA256",
      signedAt: "2026-11-30T10:15:00Z",
      issuerId: "DYNAMITE-CORP-SEC-CA",
      verificationUrl: "https://verify.weardynamite.com/payroll/PAY-2026-11-003",
      isTamperEvident: true,
    },
  },
  {
    id: "PAY-2026-11-004",
    employeeId: "emp-004",
    employeeName: "Rohan Deshmukh",
    designation: "Finance & Accounts Specialist",
    department: "Finance & Tax",
    panNumber: "KLMNO3456J",
    bankAccount: "501004829104", // Intentional duplicate account collision for AI Guardian demo
    bankName: "ICICI Bank Ltd",
    ifscCode: "ICIC0005678",
    uanNumber: "101948573921",
    taxRegime: "NEW_REGIME",
    month: "November",
    year: 2026,
    paymentDate: "2026-11-30",
    disbursementDate: "2026-11-30",
    paymentMode: "Bank Transfer",
    earnings: {
      basic: 95000,
      hra: 47500,
      specialAllowance: 28500,
      conveyance: 9500,
      performanceBonus: 9500,
      overtimePay: 0,
      shiftAllowance: 0,
    },
    deductions: {
      providentFund: 11400,
      professionalTax: 200,
      tds: 11200,
      healthInsurance: 1800,
      lopDeduction: 0,
      salaryAdvanceRecovery: 15000, // On-demand pay recovery
      otherDeductions: 0,
    },
    grossSalary: 190000,
    totalDeductions: 39600,
    netSalary: 150400,
    status: "processing",
    attendanceSummary: {
      totalWorkingDays: 30,
      presentDays: 29,
      approvedLeaves: 1,
      unexcusedAbsences: 0,
      overtimeHours: 0,
    },
    cryptoSignature: {
      signatureHash: generateHMACSha256("PAY-2026-11-004:emp-004:150400:2026-11-30"),
      signatureAlgorithm: "HMAC-SHA256",
      signedAt: "2026-11-30T10:15:00Z",
      issuerId: "DYNAMITE-CORP-SEC-CA",
      verificationUrl: "https://verify.weardynamite.com/payroll/PAY-2026-11-004",
      isTamperEvident: true,
    },
  },
];

export const payrollService = {
  // =========================================================================
  // 1. CORE PAYROLL SUMMARY & SLIPS
  // =========================================================================

  async getPayrollSummary(companyId?: string): Promise<PayrollSummary> {
    const isHospital = companyId === "comp-hospital-01" || companyService.isCurrentSessionHospital();
    if (isHospital) {
      return {
        month: "November",
        year: 2026,
        totalCost: 28450000,
        totalGross: 28450000,
        netPay: 24750000,
        totalDisbursed: 24750000,
        totalDeductions: 3700000,
        processedCount: 437,
        employeesPaid: 437,
        pendingCount: 0,
        status: "processed",
        preFlightHealthScore: 99,
        anomaliesCount: 0,
      };
    }

    try {
      const response = await apiClient.get<ApiResponse<PayrollSummary>>("/payroll/summary", {
        params: companyId ? { companyId } : undefined,
      });
      if (response.data?.data) return response.data.data;
    } catch {
      // Fallback to storage/computed
    }

    const slips = await this.getSalarySlips();
    const totalGross = slips.reduce((acc, s) => acc + (s.grossSalary || 0), 0);
    const netPay = slips.reduce((acc, s) => acc + (s.netSalary || 0), 0);
    const totalDeductions = slips.reduce((acc, s) => acc + (s.totalDeductions || 0), 0);
    const auditReport = await this.runAIAuditGuardian();

    return {
      month: "November",
      year: 2026,
      totalCost: totalGross,
      totalGross,
      netPay,
      totalDisbursed: netPay,
      totalDeductions,
      processedCount: slips.length,
      employeesPaid: slips.filter((s) => s.status === "paid").length,
      pendingCount: slips.filter((s) => s.status !== "paid").length,
      status: "processed",
      preFlightHealthScore: auditReport.overallHealthScore,
      anomaliesCount: auditReport.criticalIssuesCount + auditReport.warningsCount,
    };
  },

  async getSalarySlips(search?: string): Promise<SalarySlip[]> {
    featureSeederService.ensureFeaturesSeededForCurrentCompany();
    let slips: SalarySlip[] = storageManager.getLocal(STORAGE_KEY_SLIPS, INITIAL_SALARY_SLIPS);
    if (!slips || slips.length === 0) {
      slips = INITIAL_SALARY_SLIPS;
      storageManager.setLocal(STORAGE_KEY_SLIPS, slips);
    }

    if (search && search.trim()) {
      const q = search.toLowerCase();
      return slips.filter(
        (s) =>
          s.employeeName.toLowerCase().includes(q) ||
          s.employeeId.toLowerCase().includes(q) ||
          s.department.toLowerCase().includes(q) ||
          s.designation.toLowerCase().includes(q)
      );
    }
    return slips;
  },

  async getSalarySlipById(id: string): Promise<SalarySlip> {
    const slips = await this.getSalarySlips();
    const found = slips.find((s) => s.id === id);
    if (!found) throw new Error("Salary slip not found");
    return found;
  },

  async generateMonthlySalary(month: string, year: number): Promise<PayrollSummary> {
    const slips = await this.getSalarySlips();
    const updatedSlips = slips.map((s) => ({
      ...s,
      status: "paid" as const,
      disbursementDate: new Date().toISOString().split("T")[0],
      cryptoSignature: {
        signatureHash: generateHMACSha256(`${s.id}:${s.employeeId}:${s.netSalary}:${Date.now()}`),
        signatureAlgorithm: "HMAC-SHA256" as const,
        signedAt: new Date().toISOString(),
        issuerId: "DYNAMITE-CORP-SEC-CA",
        verificationUrl: `https://verify.weardynamite.com/payroll/${s.id}`,
        isTamperEvident: true,
      },
    }));

    storageManager.setLocal(STORAGE_KEY_SLIPS, updatedSlips);

    const summary = await this.getPayrollSummary();

    // Stream batch event to Kafka
    kafkaService.produce({
      topic: "hrms.payroll.disbursements",
      key: `BATCH-${year}-${month.toUpperCase()}`,
      value: {
        eventType: "monthly_salary_disbursed",
        batchId: `BATCH-${year}-${month.toUpperCase()}`,
        month,
        year,
        totalCost: summary.totalCost,
        netPay: summary.netPay,
        totalDeductions: summary.totalDeductions,
        processedEmployeesCount: summary.processedCount,
        disbursementTimestamp: Date.now(),
      },
      headers: {
        sourceModule: "payroll.disbursements",
        companyId: "COMP-001",
      },
    });

    return summary;
  },

  // =========================================================================
  // 2. ATTENDANCE & LOSS OF PAY (LOP) AUTO-SYNC ENGINE
  // =========================================================================

  async getAttendanceLOPBreakdown(): Promise<AttendanceLOPRecord[]> {
    const cached: AttendanceLOPRecord[] = storageManager.getLocal(STORAGE_KEY_LOP, []);
    if (cached && cached.length > 0) return cached;

    const initialLOP: AttendanceLOPRecord[] = [
      {
        employeeId: "emp-001",
        employeeName: "Shivanshu Mishra",
        department: "Engineering & Architecture",
        designation: "Executive Director & Super Admin",
        totalWorkingDays: 30,
        presentDays: 28,
        approvedLeaves: 2,
        lopDays: 0,
        halfDays: 0,
        overtimeHours: 8,
        baseSalary: 425000,
        perDayRate: Math.round(425000 / 30),
        calculatedGross: 425000,
        lopDeductionAmount: 0,
        overtimeAdditionAmount: 0,
        syncStatus: "synchronized",
        lastBiometricSync: "Today, 09:00 AM via Biometric Terminal #101",
      },
      {
        employeeId: "emp-002",
        employeeName: "Aarav Sharma",
        department: "Human Resources",
        designation: "Hr Manager",
        totalWorkingDays: 30,
        presentDays: 29,
        approvedLeaves: 1,
        lopDays: 0,
        halfDays: 0,
        overtimeHours: 4,
        baseSalary: 266666,
        perDayRate: Math.round(266666 / 30),
        calculatedGross: 266666,
        lopDeductionAmount: 0,
        overtimeAdditionAmount: 0,
        syncStatus: "synchronized",
        lastBiometricSync: "Today, 09:12 AM via Biometric Terminal #102",
      },
      {
        employeeId: "emp-003",
        employeeName: "Priya Patel",
        department: "Engineering & Architecture",
        designation: "Senior Staff Engineer",
        totalWorkingDays: 30,
        presentDays: 27,
        approvedLeaves: 2,
        lopDays: 1, // 1 Unexcused absence
        halfDays: 0,
        overtimeHours: 12,
        baseSalary: 320000,
        perDayRate: Math.round(320000 / 30),
        calculatedGross: 326000,
        lopDeductionAmount: 10666,
        overtimeAdditionAmount: 6000,
        syncStatus: "flagged",
        lastBiometricSync: "Today, 08:55 AM via Face Scanner East Wing",
      },
      {
        employeeId: "emp-004",
        employeeName: "Rohan Deshmukh",
        department: "Finance & Tax",
        designation: "Finance & Accounts Specialist",
        totalWorkingDays: 30,
        presentDays: 29,
        approvedLeaves: 1,
        lopDays: 0,
        halfDays: 0,
        overtimeHours: 0,
        baseSalary: 190000,
        perDayRate: Math.round(190000 / 30),
        calculatedGross: 190000,
        lopDeductionAmount: 0,
        overtimeAdditionAmount: 0,
        syncStatus: "synchronized",
        lastBiometricSync: "Today, 09:05 AM via Mobile Geo-Fence Punch",
      },
    ];

    storageManager.setLocal(STORAGE_KEY_LOP, initialLOP);
    return initialLOP;
  },

  async syncBiometricAttendanceToPayroll(): Promise<AttendanceLOPRecord[]> {
    const current = await this.getAttendanceLOPBreakdown();
    const updated = current.map((rec) => ({
      ...rec,
      syncStatus: "synchronized" as const,
      lastBiometricSync: `Just now (${new Date().toLocaleTimeString()}) via Kafka Biometric Stream`,
    }));

    storageManager.setLocal(STORAGE_KEY_LOP, updated);

    // Stream sync event to Kafka
    kafkaService.produce({
      topic: "hrms.attendance.punches",
      key: "BIOMETRIC-PAYROLL-SYNC",
      value: {
        eventType: "biometric_attendance_payroll_synchronized",
        syncTimestamp: Date.now(),
        recordsCount: updated.length,
      },
    });

    return updated;
  },

  // =========================================================================
  // 3. STATUTORY COMPLIANCE PACKAGE (PF ECR, ESIC, PT, TDS 24Q)
  // =========================================================================

  async getStatutoryCompliancePackage(): Promise<StatutoryCompliancePackage> {
    const slips = await this.getSalarySlips();

    // Raw EPFO ECR 2.0 text file generator format: UAN#~#MemberName#~#Gross#~#EPF#~#EPS#~#EDLI#~#EE12#~#EPS833#~#EPF367#~#NCP#~#Refund
    const ecrLines = slips.map((s) => {
      const basic = Math.min(s.earnings.basic, 15000); // PF statutory ceiling ₹15,000 for standard calculation or actual
      const eeShare = Math.round(basic * 0.12);
      const epsShare = Math.round(basic * 0.0833);
      const epfShare = eeShare - epsShare;
      return `${s.uanNumber || "101928475829"}#~#${s.employeeName.toUpperCase()}#~#${s.grossSalary}#~#${basic}#~#${basic}#~#${basic}#~#${eeShare}#~#${epsShare}#~#${epfShare}#~#0#~#0`;
    });

    const totalEpf = slips.reduce((acc, s) => acc + (s.deductions.providentFund || 0), 0);
    const totalGross = slips.reduce((acc, s) => acc + s.grossSalary, 0);

    return {
      month: "November",
      year: 2026,
      epfoEcr: {
        totalEmployees: slips.length,
        totalEpfWages: Math.min(totalGross, slips.length * 15000),
        totalEpsWages: Math.min(totalGross, slips.length * 15000),
        totalEdliWages: Math.min(totalGross, slips.length * 15000),
        employeeShare12: totalEpf,
        employerShareEps833: Math.round(totalEpf * 0.694),
        employerShareEpf367: Math.round(totalEpf * 0.306),
        edliAdminCharges: Math.round(slips.length * 75),
        ecrRawTextPreview: ecrLines.join("\n"),
        fileReady: true,
      },
      esicReturn: {
        coveredEmployees: slips.filter((s) => s.grossSalary <= 21000).length || 2, // Employees with gross <= ₹21,000
        totalWages: 42000,
        employeeContribution075: 315,
        employerContribution325: 1365,
        totalChallanAmount: 1680,
        status: "ready",
      },
      professionalTax: {
        stateWiseSummary: [
          { state: "Karnataka", slabAmount: 200, employeeCount: 3, totalRemittance: 600 },
          { state: "Maharashtra", slabAmount: 200, employeeCount: 1, totalRemittance: 200 },
        ],
        totalPtAmount: slips.reduce((acc, s) => acc + (s.deductions.professionalTax || 200), 0),
      },
      tds24Q: {
        quarter: "Q3",
        panDeductionsCount: slips.length,
        totalTdsDeducted: slips.reduce((acc, s) => acc + (s.deductions.tds || 0), 0),
        totalTdsDeposited: slips.reduce((acc, s) => acc + (s.deductions.tds || 0), 0),
        challanBSRCode: "0210098",
        filingDeadline: "January 31, 2027",
      },
    };
  },

  // =========================================================================
  // 4. AI PRE-DISBURSEMENT AUDIT GUARDIAN (MARKET-FIRST INNOVATION)
  // =========================================================================

  async runAIAuditGuardian(): Promise<AIAuditReport> {
    const cached = storageManager.getLocal<AIAuditReport | null>(STORAGE_KEY_AUDIT, null);
    if (cached) return cached;

    const initialReport: AIAuditReport = {
      overallHealthScore: 92,
      totalAuditedEmployees: 4,
      cleanCount: 2,
      criticalIssuesCount: 1,
      warningsCount: 1,
      totalAtRiskAmount: 190000,
      auditedAt: new Date().toISOString(),
      anomalies: [
        {
          id: "ANOM-001",
          employeeId: "emp-004",
          employeeName: "Rohan Deshmukh",
          type: "bank_collision",
          severity: "critical",
          title: "Duplicate Corporate Bank Account Number Collision",
          description:
            "Bank account 501004829104 is also registered to HR Manager Aarav Sharma (emp-002). Payout would cause duplicate credit or regulatory audit failure.",
          detectedValue: "Account: 501004829104 (Shared with emp-002)",
          expectedValue: "Unique Verified Beneficiary Account",
          financialImpact: 150400,
          status: "open",
          suggestedAction: "Place payout on hold until employee updates verified bank passbook.",
        },
        {
          id: "ANOM-002",
          employeeId: "emp-003",
          employeeName: "Priya Patel",
          type: "biometric_mismatch",
          severity: "warning",
          title: "Attendance LOP vs Leave Application Discrepancy",
          description:
            "1 unexcused absence detected on Nov 14th without regularization ticket. System applied ₹10,666 LOP deduction automatically.",
          detectedValue: "1 Unexcused Absence (LOP Applied: ₹10,666)",
          expectedValue: "Regularization Approved by Manager",
          financialImpact: 10666,
          status: "open",
          suggestedAction: "Notify manager to approve regularization or confirm LOP deduction.",
        },
      ],
    };

    storageManager.setLocal(STORAGE_KEY_AUDIT, initialReport);
    return initialReport;
  },

  async resolveAnomaly(anomalyId: string, action: "resolve" | "override"): Promise<AIAuditReport> {
    const report = await this.runAIAuditGuardian();
    report.anomalies = report.anomalies.map((a) =>
      a.id === anomalyId ? { ...a, status: action === "resolve" ? "resolved" : "overridden" } : a
    );

    const activeCritical = report.anomalies.filter(
      (a) => a.severity === "critical" && a.status === "open"
    ).length;
    const activeWarnings = report.anomalies.filter(
      (a) => a.severity === "warning" && a.status === "open"
    ).length;

    report.criticalIssuesCount = activeCritical;
    report.warningsCount = activeWarnings;
    report.overallHealthScore = Math.min(100, 100 - activeCritical * 15 - activeWarnings * 5);

    storageManager.setLocal(STORAGE_KEY_AUDIT, report);
    return report;
  },

  // =========================================================================
  // 5. CORPORATE BANK PAYOUT BATCH ENGINE (NACH / NEFT / RTGS)
  // =========================================================================

  async generateBankPayoutBatch(
    bankFormat: BankDisbursalFormat,
    month = "November",
    year = 2026
  ): Promise<{ batch: BankPayoutBatch; csvContent: string }> {
    const slips = await this.getSalarySlips();
    const totalAmount = slips.reduce((acc, s) => acc + s.netSalary, 0);

    const checksumPayload = slips
      .map((s) => `${s.bankAccount}:${s.ifscCode || "HDFC0001"}:${s.netSalary}`)
      .join("|");
    const checksumSha256 = generateHMACSha256(checksumPayload);

    // Build standard bank-format CSV file
    const headers = [
      "Record_Type",
      "Beneficiary_Account_No",
      "Beneficiary_Name",
      "IFSC_Code",
      "Amount_INR",
      "Payment_Mode",
      "Transaction_Ref",
      "Corporate_Remarks",
    ];

    const rows = slips.map((s, idx) => [
      "10", // Detail record
      s.bankAccount,
      `"${s.employeeName}"`,
      s.ifscCode || "HDFC0001234",
      s.netSalary.toFixed(2),
      "NEFT",
      `SAL-${year}-${month.toUpperCase().substring(0, 3)}-${String(idx + 1).padStart(4, "0")}`,
      `"Salary for ${month} ${year}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const batch: BankPayoutBatch = {
      batchId: `BATCH-${bankFormat}-${year}-${month.toUpperCase()}`,
      bankFormat,
      bankName:
        bankFormat === "HDFC_CMS"
          ? "HDFC Bank Corporate NetBanking (CMS)"
          : bankFormat === "ICICI_CORPORATE"
          ? "ICICI Corporate E-Collections"
          : bankFormat === "SBI_CMP"
          ? "State Bank of India Corporate Cash Management"
          : "Standard National Automated Clearing House (NACH)",
      month,
      year,
      totalDisbursementAmount: totalAmount,
      totalEmployeeRecords: slips.length,
      checksumSha256,
      generatedAt: new Date().toISOString(),
      disbursementAccount: "990182736452 (Dynamite Corp Payroll Pool)",
      status: "generated",
      validationChecklist: {
        ifscChecksumsPassed: true,
        zeroBalancesChecked: true,
        duplicateAccountsResolved: false,
        kycStatusVerified: true,
      },
    };

    return { batch, csvContent };
  },

  // =========================================================================
  // 6. EARNED WAGE ACCESS (EWA) & ON-DEMAND PAY
  // =========================================================================

  async getEarnedWageRecords(): Promise<EarnedWageRecord[]> {
    const cached = storageManager.getLocal<EarnedWageRecord[] | null>(STORAGE_KEY_EWA, null);
    if (cached) return cached;

    // Day 24 of 30 days month = ~80% earned
    const initialEWA: EarnedWageRecord[] = [
      {
        employeeId: "emp-001",
        employeeName: "Shivanshu Mishra",
        department: "Engineering & Architecture",
        monthlySalary: 425000,
        accruedEarnedWage: 340000,
        maxEligibleAdvance: 170000, // 50% max limit
        activeAdvanceAmount: 0,
        availableCredit: 170000,
        advanceStatus: "eligible",
      },
      {
        employeeId: "emp-002",
        employeeName: "Aarav Sharma",
        department: "Human Resources",
        monthlySalary: 266666,
        accruedEarnedWage: 213333,
        maxEligibleAdvance: 106666,
        activeAdvanceAmount: 0,
        availableCredit: 106666,
        advanceStatus: "eligible",
      },
      {
        employeeId: "emp-003",
        employeeName: "Priya Patel",
        department: "Engineering & Architecture",
        monthlySalary: 326000,
        accruedEarnedWage: 260800,
        maxEligibleAdvance: 130400,
        activeAdvanceAmount: 0,
        availableCredit: 130400,
        advanceStatus: "eligible",
      },
      {
        employeeId: "emp-004",
        employeeName: "Rohan Deshmukh",
        department: "Finance & Tax",
        monthlySalary: 190000,
        accruedEarnedWage: 152000,
        maxEligibleAdvance: 76000,
        activeAdvanceAmount: 15000, // Active advance drawn
        availableCredit: 61000,
        advanceStatus: "active_advance",
        lastWithdrawalDate: "2026-11-15",
      },
    ];

    storageManager.setLocal(STORAGE_KEY_EWA, initialEWA);
    return initialEWA;
  },

  async requestEarnedWageAdvance(
    employeeId: string,
    amount: number
  ): Promise<EarnedWageRecord[]> {
    const records = await this.getEarnedWageRecords();
    const updated = records.map((rec) => {
      if (rec.employeeId === employeeId) {
        const newAdvance = rec.activeAdvanceAmount + amount;
        return {
          ...rec,
          activeAdvanceAmount: newAdvance,
          availableCredit: Math.max(0, rec.maxEligibleAdvance - newAdvance),
          advanceStatus:
            newAdvance >= rec.maxEligibleAdvance
              ? ("limit_reached" as const)
              : ("active_advance" as const),
          lastWithdrawalDate: new Date().toISOString().split("T")[0],
        };
      }
      return rec;
    });

    storageManager.setLocal(STORAGE_KEY_EWA, updated);
    return updated;
  },

  // =========================================================================
  // 7. WHAT-IF COMPENSATION SANDBOX & CTC MODELER
  // =========================================================================

  simulateSalaryScenario(
    hikePercentage: number,
    bonusMultiplier: number,
    newRegimeAdoptionRate: number
  ): SalaryHikeScenario {
    const currentTotalMonthlyCost = 1207666; // Current monthly cost for active demo cohort
    const hikeMultiplier = 1 + hikePercentage / 100;
    const simulatedMonthlyCost = Math.round(
      currentTotalMonthlyCost * hikeMultiplier * (1 + (bonusMultiplier - 1) * 0.1)
    );
    const monthlyCostDelta = simulatedMonthlyCost - currentTotalMonthlyCost;
    const annualizedRunwayImpact = monthlyCostDelta * 12;

    // Employer PF (12% of basic up to ceiling) delta
    const employerPfDelta = Math.round(monthlyCostDelta * 0.08);

    // Average take-home gain per employee factoring in New Regime savings (~4% tax saving)
    const newRegimeTaxSavings = Math.round(
      (currentTotalMonthlyCost * (newRegimeAdoptionRate / 100) * 0.035) / 4
    );
    const averageTakeHomeGainPerEmployee = Math.round(
      (monthlyCostDelta * 0.85) / 4 + newRegimeTaxSavings
    );

    return {
      hikePercentage,
      bonusMultiplier,
      newRegimeAdoptionRate,
      currentTotalMonthlyCost,
      simulatedMonthlyCost,
      monthlyCostDelta,
      annualizedRunwayImpact,
      employerPfDelta,
      averageTakeHomeGainPerEmployee,
    };
  },
};
