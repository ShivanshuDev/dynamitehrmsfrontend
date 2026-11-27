export type SupportedCurrency = "INR" | "USD" | "EUR" | "GBP" | "AED";

export type TaxRegime = "NEW_REGIME" | "OLD_REGIME";

export interface SalaryEarnings {
  basic: number;
  hra: number;
  specialAllowance: number;
  conveyance: number;
  performanceBonus: number;
  overtimePay?: number;
  shiftAllowance?: number;
  reimbursements?: number;
}

export interface SalaryDeductions {
  providentFund: number;
  professionalTax: number;
  tds: number; // Tax Deducted at Source
  healthInsurance: number;
  esic?: number;
  lopDeduction?: number; // Loss of Pay deduction from biometric sync
  salaryAdvanceRecovery?: number; // On-demand pay recovery
  otherDeductions: number;
}

export interface CryptographicVerification {
  signatureHash: string;
  signatureAlgorithm: "HMAC-SHA256" | "ED25519";
  signedAt: string;
  issuerId: string;
  verificationUrl: string;
  isTamperEvident: boolean;
}

export interface AttendanceSummarySlip {
  totalWorkingDays: number;
  presentDays: number;
  approvedLeaves: number;
  unexcusedAbsences: number; // LOP
  overtimeHours: number;
}

export interface SalarySlip {
  id: string;
  employeeId: string;
  employeeName: string;
  designation: string;
  department: string;
  panNumber: string;
  bankAccount: string;
  bankName: string;
  ifscCode?: string;
  uanNumber?: string;
  taxRegime?: TaxRegime;
  month: string;
  year: number;
  paymentDate: number | string;
  disbursementDate?: number | string;
  paymentMode: "Bank Transfer" | "Direct Deposit" | "Cheque";
  earnings: SalaryEarnings;
  deductions: SalaryDeductions;
  grossSalary: number;
  totalDeductions: number;
  netSalary: number;
  status: "paid" | "processing" | "pending" | "on_hold";
  attendanceSummary?: AttendanceSummarySlip;
  cryptoSignature?: CryptographicVerification;
}

export interface PayrollSummary {
  month: string;
  year: number;
  totalCost: number;
  totalGross?: number;
  netPay: number;
  totalDisbursed?: number;
  totalDeductions: number;
  processedCount: number;
  employeesPaid?: number;
  pendingCount: number;
  status?: string;
  preFlightHealthScore?: number; // 0 - 100 from AI Audit Guardian
  anomaliesCount?: number;
}

// ==========================================
// 1. Attendance & Loss of Pay (LOP) Types
// ==========================================
export interface AttendanceLOPRecord {
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  totalWorkingDays: number;
  presentDays: number;
  approvedLeaves: number;
  lopDays: number; // Loss of Pay days
  halfDays: number;
  overtimeHours: number;
  baseSalary: number;
  perDayRate: number;
  calculatedGross: number;
  lopDeductionAmount: number;
  overtimeAdditionAmount: number;
  syncStatus: "synchronized" | "flagged" | "manual_override";
  lastBiometricSync: string;
}

// ==========================================
// 2. Statutory Compliance Types
// ==========================================
export interface StatutoryCompliancePackage {
  month: string;
  year: number;
  epfoEcr: {
    totalEmployees: number;
    totalEpfWages: number;
    totalEpsWages: number;
    totalEdliWages: number;
    employeeShare12: number;
    employerShareEps833: number;
    employerShareEpf367: number;
    edliAdminCharges: number;
    ecrRawTextPreview: string;
    fileReady: boolean;
  };
  esicReturn: {
    coveredEmployees: number;
    totalWages: number;
    employeeContribution075: number;
    employerContribution325: number;
    totalChallanAmount: number;
    status: "ready" | "filed";
  };
  professionalTax: {
    stateWiseSummary: {
      state: string;
      slabAmount: number;
      employeeCount: number;
      totalRemittance: number;
    }[];
    totalPtAmount: number;
  };
  tds24Q: {
    quarter: "Q1" | "Q2" | "Q3" | "Q4";
    panDeductionsCount: number;
    totalTdsDeducted: number;
    totalTdsDeposited: number;
    challanBSRCode: string;
    filingDeadline: string;
  };
}

// ==========================================
// 3. AI Pre-Disbursement Audit Guardian Types
// ==========================================
export type AnomalySeverity = "critical" | "warning" | "info";

export type AnomalyType =
  | "ghost_employee"
  | "salary_spike"
  | "bank_collision"
  | "negative_pay"
  | "biometric_mismatch"
  | "statutory_ceiling_breach";

export interface PayrollAnomaly {
  id: string;
  employeeId: string;
  employeeName: string;
  type: AnomalyType;
  severity: AnomalySeverity;
  title: string;
  description: string;
  detectedValue: string;
  expectedValue: string;
  financialImpact: number;
  status: "open" | "resolved" | "overridden";
  suggestedAction: string;
}

export interface AIAuditReport {
  overallHealthScore: number; // 0 - 100
  totalAuditedEmployees: number;
  cleanCount: number;
  criticalIssuesCount: number;
  warningsCount: number;
  totalAtRiskAmount: number;
  anomalies: PayrollAnomaly[];
  auditedAt: string;
}

// ==========================================
// 4. Corporate Bank Payout Batch Types
// ==========================================
export type BankDisbursalFormat =
  | "HDFC_CMS"
  | "ICICI_CORPORATE"
  | "SBI_CMP"
  | "AXIS_BULK"
  | "STANDARD_NACH_NEFT"
  | "ISO_20022_XML";

export interface BankPayoutBatch {
  batchId: string;
  bankFormat: BankDisbursalFormat;
  bankName: string;
  month: string;
  year: number;
  totalDisbursementAmount: number;
  totalEmployeeRecords: number;
  checksumSha256: string;
  generatedAt: string;
  disbursementAccount: string;
  status: "generated" | "uploaded" | "cleared" | "rejected";
  validationChecklist: {
    ifscChecksumsPassed: boolean;
    zeroBalancesChecked: boolean;
    duplicateAccountsResolved: boolean;
    kycStatusVerified: boolean;
  };
}

// ==========================================
// 5. Earned Wage Access (EWA) & Advance Types
// ==========================================
export interface EarnedWageRecord {
  employeeId: string;
  employeeName: string;
  department: string;
  monthlySalary: number;
  accruedEarnedWage: number;
  maxEligibleAdvance: number;
  activeAdvanceAmount: number;
  availableCredit: number;
  advanceStatus: "eligible" | "active_advance" | "limit_reached";
  lastWithdrawalDate?: string;
}

// ==========================================
// 6. What-If Salary Sandbox & CTC Modeler
// ==========================================
export interface SalaryHikeScenario {
  hikePercentage: number;
  bonusMultiplier: number;
  newRegimeAdoptionRate: number; // e.g. 75%
  currentTotalMonthlyCost: number;
  simulatedMonthlyCost: number;
  monthlyCostDelta: number;
  annualizedRunwayImpact: number;
  employerPfDelta: number;
  averageTakeHomeGainPerEmployee: number;
}
