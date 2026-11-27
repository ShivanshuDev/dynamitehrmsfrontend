export type ReportCategory =
  | "attendance_monthly"
  | "payroll_summary"
  | "employee_headcount"
  | "leave_utilization"
  | "department_costs"
  | "statutory_epf_esi"
  | "statutory_tax_24q"
  | "posh_compliance"
  | "attrition_risk_matrix"
  | "nine_box_talent"
  | "gender_pay_equity";

export interface ReportFilter {
  category: ReportCategory;
  startDate?: string;
  endDate?: string;
  department?: string;
}

export interface MetricCardData {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  subtext?: string;
}

export interface StatutoryReportItem {
  id: string;
  type: "EPF_ECR" | "ESIC_RETURN" | "TDS_24Q" | "POSH_ANNUAL" | "GRATUITY_ACTUARIAL";
  title: string;
  filingPeriod: string;
  statutoryReference: string;
  beneficiariesCount: number;
  grossWages: number;
  employeeContribution: number;
  employerContribution: number;
  totalChallanAmount: number;
  dueDate: string;
  filingStatus: "filed" | "pending_challan" | "approved" | "under_audit";
  challanAckNumber?: string;
}

export interface AttritionRiskEmployee {
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  tenureYears: number;
  performanceRating: number;
  riskScore: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  riskScorePercent: number;
  primaryRiskFactors: string[];
  overtimeBurnoutHours: number;
  lastCompensationReviewMonths: number;
  recommendedAction: string;
}

export interface NineBoxTalentItem {
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  performanceScore: 1 | 2 | 3; // 1: Low, 2: Medium, 3: High
  potentialScore: 1 | 2 | 3; // 1: Low, 2: Medium, 3: High
  boxCategory:
    | "Star / Future Executive"
    | "High Performer / Leader"
    | "Growth Talent"
    | "Core Performer"
    | "Solid Professional"
    | "Inconsistent / Dilemma"
    | "Effective Specialist"
    | "Needs Coaching"
    | "Underperformer / Risk";
  actionPlan: string;
}

export interface PayEquityMetric {
  department: string;
  headcount: number;
  maleHeadcount: number;
  femaleHeadcount: number;
  maleAvgCtc: number;
  femaleAvgCtc: number;
  payRatioPercent: number; // female / male * 100
  varianceGapAmount: number;
  equityStatus: "BALANCED" | "FAIR" | "DISPARITY_ALERT";
  remediationBudgetNeeded: number;
}

export interface CustomReportColumn {
  id: string;
  label: string;
  dataType: "string" | "number" | "currency" | "date" | "status";
}

export interface CustomReportConfig {
  dataset: "employees" | "attendance" | "payroll" | "leaves" | "expenses" | "assets";
  selectedColumns: string[];
  departmentFilter: string;
  statusFilter: string;
  dateRange: "this_month" | "last_month" | "q3_fy26" | "ytd_fy26";
}

export interface ScheduledReportRule {
  id: string;
  reportName: string;
  dataset: string;
  frequency: "DAILY" | "WEEKLY" | "MONTHLY" | "QUARTERLY";
  recipients: string[];
  format: "PDF" | "CSV" | "EXCEL";
  nextDispatch: string;
  lastDispatched?: string;
  status: "ACTIVE" | "PAUSED";
}
