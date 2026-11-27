export type ClearanceStatus = "pending" | "approved" | "rejected";
export type ExitStatus = "submitted" | "notice_period" | "clearance_in_progress" | "relieved" | "cleared";

export interface ItClearanceChecklist {
  hardwareReturned: boolean;
  emailSuspended: boolean;
  cloudRevoked: boolean;
  securityKeyReturned: boolean;
  notes?: string;
  signedBy?: string;
  signedAt?: string;
}

export interface FinanceClearanceChecklist {
  creditCardReturned: boolean;
  expensesReconciled: boolean;
  loansCleared: boolean;
  taxDeclarationSubmitted: boolean;
  notes?: string;
  signedBy?: string;
  signedAt?: string;
}

export interface HrClearanceChecklist {
  idBadgeSurrendered: boolean;
  exitInterviewDone: boolean;
  ktSignedOff: boolean;
  ndaAcknowledged: boolean;
  notes?: string;
  signedBy?: string;
  signedAt?: string;
}

export interface FnfBreakdown {
  baseSalary: number;
  leaveEncashmentDays: number;
  leaveEncashmentAmount: number;
  gratuityAmount: number;
  bonusOrIncentive: number;
  noticeBuyoutDeduction: number;
  assetDamageDeduction: number;
  taxDeduction: number;
  netPayable: number;
  paymentStatus: "pending" | "approved" | "disbursed";
  paymentReference?: string;
  disbursedDate?: string;
}

export interface ExitInterviewData {
  overallRating: number; // 1 to 5
  primaryReason: string;
  wouldRecommendCompany: boolean;
  managementFeedback?: string;
  cultureFeedback?: string;
  ktRecipientName?: string;
  ktCompletionPct: number; // 0 to 100
}

export interface ExitCase {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeAvatar?: string;
  employeeEmail?: string;
  department: string;
  designation: string;
  branchCompanyId?: string;
  branchName?: string;
  resignationDate: string;
  lastWorkingDay: string;
  noticePeriodDays?: number;
  reason: string;
  status: ExitStatus;
  itClearance: ClearanceStatus;
  financeClearance: ClearanceStatus;
  hrClearance: ClearanceStatus;
  itChecklist?: ItClearanceChecklist;
  financeChecklist?: FinanceClearanceChecklist;
  hrChecklist?: HrClearanceChecklist;
  fnfAmount: number; // Net FnF settlement INR
  fnfBreakdown?: FnfBreakdown;
  exitInterview?: ExitInterviewData;
  relievingLetterGenerated: boolean;
  relievingLetterUrl?: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

