export type OnboardingStageId =
  | "resume_screening"
  | "interview_cleared"
  | "offer_created"
  | "offer_sent"
  | "offer_accepted"
  | "onboarding_started"
  | "form_filled"
  | "documents_verified"
  | "assets_assigned"
  | "password_generated"
  | "badge_issued"
  | "induction_completed";

export type OnboardingStatus = "completed" | "in_progress" | "pending";

export interface OnboardingHistoryMetadata {
  offerNumber?: string;
  ctc?: number;
  candidateEmail?: string;
  interviewerName?: string;
  documentCount?: number;
  kycVerificationId?: string;
  assetTag?: string;
  assetName?: string;
  assetSerial?: string;
  loginEmail?: string;
  tempPasswordGenerated?: boolean;
  rfidCardNumber?: string;
  turnstileAccessZones?: string[];
  orientationLead?: string;
  departmentReportingManager?: string;
  ipAddress?: string;
  [key: string]: any;
}

export interface OnboardingHistoryItem {
  id: string;
  stage: OnboardingStageId;
  title: string;
  subtitle: string;
  description: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
  status: OnboardingStatus;
  badgeText: string;
  badgeVariant: "emerald" | "indigo" | "amber" | "blue" | "purple" | "slate";
  iconName:
    | "FileSearch"
    | "UserCheck"
    | "FileSignature"
    | "Send"
    | "CheckCircle2"
    | "PlayCircle"
    | "FileText"
    | "ShieldCheck"
    | "Laptop"
    | "KeyRound"
    | "Contact"
    | "Rocket";
  metadata?: OnboardingHistoryMetadata;
}

export interface EmployeeOnboardingProfile {
  employeeId: string;
  employeeDbId: string;
  employeeName: string;
  email: string;
  designation: string;
  department: string;
  branchName: string;
  dateOfJoining: string;
  avatar?: string;
  overallStatus: "completed" | "in_progress" | "delayed";
  completedStepsCount: number;
  totalStepsCount: number;
  completionPercentage: number;
  timeline: OnboardingHistoryItem[];
}
