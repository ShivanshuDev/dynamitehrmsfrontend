import {
  MetricCardData,
  ReportCategory,
  ReportFilter,
  StatutoryReportItem,
  AttritionRiskEmployee,
  NineBoxTalentItem,
  PayEquityMetric,
  CustomReportConfig,
  ScheduledReportRule,
} from "@/types/report";
import { RoleAccessUser, hasSubFeatureAccess, isSuperAdmin } from "@/lib/permissions";
import { kafkaService } from "@/lib/kafka/kafka.service";

// High-Fidelity Formatted Attendance Records
const INITIAL_ATTENDANCE_RECORDS = [
  {
    date: "21 Nov 2026",
    employeeId: "EMP-1001",
    employeeName: "Shivanshu Mishra",
    department: "Engineering & Tech",
    designation: "Staff Software Engineer",
    checkIn: "09:12 AM",
    checkOut: "06:45 PM",
    hours: 9.5,
    status: "PRESENT",
    workMode: "Office (Bangalore HQ)",
    ipAddress: "192.168.1.45",
  },
  {
    date: "21 Nov 2026",
    employeeId: "EMP-1002",
    employeeName: "Ananya Deshmukh",
    department: "Finance & Accounts",
    designation: "Senior Finance Controller",
    checkIn: "09:48 AM",
    checkOut: "06:30 PM",
    hours: 8.7,
    status: "LATE",
    workMode: "Office (Mumbai Hub)",
    ipAddress: "192.168.1.62",
  },
  {
    date: "21 Nov 2026",
    employeeId: "EMP-1003",
    employeeName: "Karthik Nair",
    department: "Growth & Brand",
    designation: "VP of Brand Strategy",
    checkIn: "08:55 AM",
    checkOut: "05:45 PM",
    hours: 8.8,
    status: "PRESENT",
    workMode: "Remote (Delhi NCR)",
    ipAddress: "103.22.45.18",
  },
  {
    date: "21 Nov 2026",
    employeeId: "EMP-1004",
    employeeName: "Aarav Sharma",
    department: "Human Resources",
    designation: "Lead HRBP & Compliance",
    checkIn: "09:05 AM",
    checkOut: "06:10 PM",
    hours: 9.1,
    status: "PRESENT",
    workMode: "Office (Bangalore HQ)",
    ipAddress: "192.168.1.30",
  },
  {
    date: "21 Nov 2026",
    employeeId: "EMP-1009",
    employeeName: "Rohan Verma",
    department: "Experience & Design",
    designation: "Principal UX Architect",
    checkIn: "10:15 AM",
    checkOut: "07:30 PM",
    hours: 9.25,
    status: "LATE",
    workMode: "Hybrid (Whitefield)",
    ipAddress: "192.168.2.110",
  },
  {
    date: "21 Nov 2026",
    employeeId: "EMP-1012",
    employeeName: "Priya Patel",
    department: "Engineering & Tech",
    designation: "Senior Frontend Engineer",
    checkIn: "09:00 AM",
    checkOut: "06:00 PM",
    hours: 9.0,
    status: "PRESENT",
    workMode: "Remote (Pune)",
    ipAddress: "103.88.12.94",
  },
  {
    date: "21 Nov 2026",
    employeeId: "EMP-1015",
    employeeName: "Neha Gupta",
    department: "Finance & Accounts",
    designation: "Payroll Lead Specialist",
    checkIn: "--",
    checkOut: "--",
    hours: 0,
    status: "LEAVE",
    workMode: "On Privilege Leave",
    ipAddress: "N/A",
  },
];

// Department Payroll Overheads
const INITIAL_PAYROLL_SUMMARY = [
  {
    department: "Engineering & Tech",
    headcount: 48,
    grossSalary: 4800000,
    employeePf: 576000,
    employerPf: 576000,
    tdsTax: 384000,
    overtimeCost: 125000,
    netPayable: 3840000,
    avgCtcPerEmployee: 1200000,
  },
  {
    department: "Growth & Brand",
    headcount: 32,
    grossSalary: 2850000,
    employeePf: 342000,
    employerPf: 342000,
    tdsTax: 215000,
    overtimeCost: 65000,
    netPayable: 2293000,
    avgCtcPerEmployee: 1068750,
  },
  {
    department: "Product & Design",
    headcount: 18,
    grossSalary: 1950000,
    employeePf: 234000,
    employerPf: 234000,
    tdsTax: 165000,
    overtimeCost: 42000,
    netPayable: 1551000,
    avgCtcPerEmployee: 1300000,
  },
  {
    department: "Finance & Accounts",
    headcount: 14,
    grossSalary: 1450000,
    employeePf: 174000,
    employerPf: 174000,
    tdsTax: 128000,
    overtimeCost: 28000,
    netPayable: 1148000,
    avgCtcPerEmployee: 1242850,
  },
  {
    department: "Human Resources",
    headcount: 12,
    grossSalary: 1100000,
    employeePf: 132000,
    employerPf: 132000,
    tdsTax: 95000,
    overtimeCost: 18000,
    netPayable: 873000,
    avgCtcPerEmployee: 1100000,
  },
];

// Headcount & Turnover
const INITIAL_HEADCOUNT_TURNOVER = [
  {
    department: "Engineering & Tech",
    startingHeadcount: 45,
    newJoiners: 5,
    exits: 2,
    closingHeadcount: 48,
    turnoverRate: "4.2%",
    femaleRatio: "37.5%",
    avgTenureYears: 2.8,
  },
  {
    department: "Growth & Brand",
    startingHeadcount: 30,
    newJoiners: 4,
    exits: 2,
    closingHeadcount: 32,
    turnoverRate: "6.3%",
    femaleRatio: "43.8%",
    avgTenureYears: 1.9,
  },
  {
    department: "Product & Design",
    startingHeadcount: 17,
    newJoiners: 2,
    exits: 1,
    closingHeadcount: 18,
    turnoverRate: "5.6%",
    femaleRatio: "44.4%",
    avgTenureYears: 3.1,
  },
  {
    department: "Finance & Accounts",
    startingHeadcount: 14,
    newJoiners: 1,
    exits: 1,
    closingHeadcount: 14,
    turnoverRate: "7.1%",
    femaleRatio: "42.9%",
    avgTenureYears: 4.2,
  },
  {
    department: "Human Resources",
    startingHeadcount: 11,
    newJoiners: 2,
    exits: 1,
    closingHeadcount: 12,
    turnoverRate: "8.3%",
    femaleRatio: "66.7%",
    avgTenureYears: 2.4,
  },
];

// Leave Accrual Utilization
const INITIAL_LEAVE_UTILIZATION = [
  {
    department: "Engineering & Tech",
    totalAllocatedLeaves: 576,
    availedLeaves: 284,
    pendingBalance: 292,
    utilizationRate: "49.3%",
    lossOfPayDays: 2,
    burnoutAlert: "Normal",
  },
  {
    department: "Growth & Brand",
    totalAllocatedLeaves: 384,
    availedLeaves: 215,
    pendingBalance: 169,
    utilizationRate: "56.0%",
    lossOfPayDays: 5,
    burnoutAlert: "Elevated",
  },
  {
    department: "Product & Design",
    totalAllocatedLeaves: 216,
    availedLeaves: 98,
    pendingBalance: 118,
    utilizationRate: "45.4%",
    lossOfPayDays: 0,
    burnoutAlert: "Low",
  },
  {
    department: "Finance & Accounts",
    totalAllocatedLeaves: 168,
    availedLeaves: 72,
    pendingBalance: 96,
    utilizationRate: "42.9%",
    lossOfPayDays: 0,
    burnoutAlert: "Low",
  },
  {
    department: "Human Resources",
    totalAllocatedLeaves: 144,
    availedLeaves: 68,
    pendingBalance: 76,
    utilizationRate: "47.2%",
    lossOfPayDays: 1,
    burnoutAlert: "Normal",
  },
];

// Statutory Filings Dataset
const INITIAL_STATUTORY_REPORTS: StatutoryReportItem[] = [
  {
    id: "STAT-EPF-202611",
    type: "EPF_ECR",
    title: "Employees' Provident Fund ECR Return (Form 5A / 10D)",
    filingPeriod: "November 2026",
    statutoryReference: "EPFO/TRRN/2026/11/984128",
    beneficiariesCount: 99,
    grossWages: 5980000,
    employeeContribution: 717600,
    employerContribution: 717600,
    totalChallanAmount: 1435200,
    dueDate: "2026-12-15",
    filingStatus: "filed",
    challanAckNumber: "EPFO-ACK-99214771",
  },
  {
    id: "STAT-ESI-202611",
    type: "ESIC_RETURN",
    title: "Employees' State Insurance Corporation Monthly Contribution",
    filingPeriod: "November 2026",
    statutoryReference: "ESIC/CHL/2026/11/449102",
    beneficiariesCount: 38,
    grossWages: 845000,
    employeeContribution: 6338,
    employerContribution: 27462,
    totalChallanAmount: 33800,
    dueDate: "2026-12-15",
    filingStatus: "filed",
    challanAckNumber: "ESIC-PAY-4401928",
  },
  {
    id: "STAT-TDS-Q2-2026",
    type: "TDS_24Q",
    title: "Income Tax Salary Withholding Return (Form 24Q Quarterly)",
    filingPeriod: "Q2 FY 2026-27 (Jul - Sep)",
    statutoryReference: "TDS-ITR-24Q-2026-B91",
    beneficiariesCount: 99,
    grossWages: 17940000,
    employeeContribution: 2380000,
    employerContribution: 0,
    totalChallanAmount: 2380000,
    dueDate: "2026-10-31",
    filingStatus: "approved",
    challanAckNumber: "ITD-NSDL-24Q-881920",
  },
  {
    id: "STAT-POSH-2026",
    type: "POSH_ANNUAL",
    title: "POSH Act 2013 Statutory Compliance & ICC Audit Report",
    filingPeriod: "Calendar Year 2026",
    statutoryReference: "POSH-LEGAL-REG-0012",
    beneficiariesCount: 99,
    grossWages: 0,
    employeeContribution: 0,
    employerContribution: 0,
    totalChallanAmount: 0,
    dueDate: "2027-01-31",
    filingStatus: "filed",
    challanAckNumber: "POSH-COMPL-100PCT-CERT",
  },
  {
    id: "STAT-GRAT-2026",
    type: "GRATUITY_ACTUARIAL",
    title: "Payment of Gratuity Act Actuarial Fund Valuation (AS-15)",
    filingPeriod: "FY 2026-27 Annual Audit",
    statutoryReference: "LIC-GRAT-TRUST-881290",
    beneficiariesCount: 99,
    grossWages: 0,
    employeeContribution: 0,
    employerContribution: 14500000,
    totalChallanAmount: 14500000,
    dueDate: "2027-03-31",
    filingStatus: "approved",
    challanAckNumber: "ACTUARIAL-CERT-AS15-2026",
  },
];

// Predictive Attrition Risk
const INITIAL_ATTRITION_RISK: AttritionRiskEmployee[] = [
  {
    employeeId: "EMP-1009",
    employeeName: "Rohan Verma",
    department: "Experience & Design",
    designation: "Principal UX Architect",
    tenureYears: 2.1,
    performanceRating: 4.8,
    riskScore: "CRITICAL",
    riskScorePercent: 88,
    primaryRiskFactors: [
      "Overtime burnout (>42 hrs/mo)",
      "Compensation below 75th percentile",
      "Stagnant level for 22 months",
    ],
    overtimeBurnoutHours: 42.5,
    lastCompensationReviewMonths: 22,
    recommendedAction: "Schedule retention 1:1, offer off-cycle CTC band correction + Director track.",
  },
  {
    employeeId: "EMP-1003",
    employeeName: "Karthik Nair",
    department: "Growth & Brand",
    designation: "VP of Brand Strategy",
    tenureYears: 1.4,
    performanceRating: 4.5,
    riskScore: "HIGH",
    riskScorePercent: 74,
    primaryRiskFactors: [
      "Cross-department role restructuring",
      "Travel per-diem delays",
      "Low team staffing ratio",
    ],
    overtimeBurnoutHours: 28.0,
    lastCompensationReviewMonths: 14,
    recommendedAction: "Approve 2 additional brand headcount requests and clarify Q4 executive bonus targets.",
  },
  {
    employeeId: "EMP-1004",
    employeeName: "Aarav Sharma",
    department: "Human Resources",
    designation: "Lead HRBP & Compliance",
    tenureYears: 3.5,
    performanceRating: 4.2,
    riskScore: "MEDIUM",
    riskScorePercent: 46,
    primaryRiskFactors: ["Tenure plateau", "High statutory audit workload"],
    overtimeBurnoutHours: 15.0,
    lastCompensationReviewMonths: 11,
    recommendedAction: "Enroll in SHRM Senior Executive certification and delegate quarterly ECR paperwork.",
  },
  {
    employeeId: "EMP-1012",
    employeeName: "Priya Patel",
    department: "Engineering & Tech",
    designation: "Senior Frontend Engineer",
    tenureYears: 1.8,
    performanceRating: 4.6,
    riskScore: "LOW",
    riskScorePercent: 22,
    primaryRiskFactors: ["Minor commute fatigue"],
    overtimeBurnoutHours: 8.0,
    lastCompensationReviewMonths: 6,
    recommendedAction: "Provide home workstation upgrade allowance and designate as squad architecture lead.",
  },
  {
    employeeId: "EMP-1001",
    employeeName: "Shivanshu Mishra",
    department: "Engineering & Tech",
    designation: "Staff Software Engineer",
    tenureYears: 2.5,
    performanceRating: 4.9,
    riskScore: "LOW",
    riskScorePercent: 12,
    primaryRiskFactors: ["Strong organization alignment"],
    overtimeBurnoutHours: 10.0,
    lastCompensationReviewMonths: 5,
    recommendedAction: "Maintain strategic technology leadership ownership and architect track mentoring.",
  },
];

// 9-Box Talent Matrix
const INITIAL_NINE_BOX_ITEMS: NineBoxTalentItem[] = [
  {
    employeeId: "EMP-1001",
    employeeName: "Shivanshu Mishra",
    department: "Engineering & Tech",
    designation: "Staff Software Engineer",
    performanceScore: 3,
    potentialScore: 3,
    boxCategory: "Star / Future Executive",
    actionPlan: "Succession candidate for VP Engineering; assign corporate hyperscale architecture initiatives.",
  },
  {
    employeeId: "EMP-1002",
    employeeName: "Ananya Deshmukh",
    department: "Finance & Accounts",
    designation: "Senior Finance Controller",
    performanceScore: 3,
    potentialScore: 2,
    boxCategory: "High Performer / Leader",
    actionPlan: "Provide statutory board exposure; prepare for Head of Corporate Audit & Treasury.",
  },
  {
    employeeId: "EMP-1012",
    employeeName: "Priya Patel",
    department: "Engineering & Tech",
    designation: "Senior Frontend Engineer",
    performanceScore: 2,
    potentialScore: 3,
    boxCategory: "Growth Talent",
    actionPlan: "Mentor on high-throughput distributed systems; stretch assignments on core framework.",
  },
  {
    employeeId: "EMP-1004",
    employeeName: "Aarav Sharma",
    department: "Human Resources",
    designation: "Lead HRBP & Compliance",
    performanceScore: 2,
    potentialScore: 2,
    boxCategory: "Core Performer",
    actionPlan: "Solid reliable contributor; support professional HR development and employee relations ownership.",
  },
  {
    employeeId: "EMP-1018",
    employeeName: "Vikram Malhotra",
    department: "Engineering & Tech",
    designation: "Director of Platform Operations",
    performanceScore: 3,
    potentialScore: 1,
    boxCategory: "Effective Specialist",
    actionPlan: "Deep domain expert; leverage for tier-IV reliability and cloud cost governance.",
  },
  {
    employeeId: "EMP-1009",
    employeeName: "Rohan Verma",
    department: "Experience & Design",
    designation: "Principal UX Architect",
    performanceScore: 1,
    potentialScore: 3,
    boxCategory: "Inconsistent / Dilemma",
    actionPlan: "Exceptional design potential limited by burnout; restructure workload and clarify roadmap deliverables.",
  },
];

// Gender Pay Equity Ratios
const INITIAL_PAY_EQUITY: PayEquityMetric[] = [
  {
    department: "Engineering & Tech",
    headcount: 48,
    maleHeadcount: 30,
    femaleHeadcount: 18,
    maleAvgCtc: 1850000,
    femaleAvgCtc: 1820000,
    payRatioPercent: 98.4,
    varianceGapAmount: 30000,
    equityStatus: "BALANCED",
    remediationBudgetNeeded: 0,
  },
  {
    department: "Product & Design",
    headcount: 18,
    maleHeadcount: 10,
    femaleHeadcount: 8,
    maleAvgCtc: 1600000,
    femaleAvgCtc: 1580000,
    payRatioPercent: 98.8,
    varianceGapAmount: 20000,
    equityStatus: "BALANCED",
    remediationBudgetNeeded: 0,
  },
  {
    department: "Growth & Brand",
    headcount: 32,
    maleHeadcount: 18,
    femaleHeadcount: 14,
    maleAvgCtc: 1450000,
    femaleAvgCtc: 1380000,
    payRatioPercent: 95.2,
    varianceGapAmount: 70000,
    equityStatus: "FAIR",
    remediationBudgetNeeded: 280000,
  },
  {
    department: "Human Resources",
    headcount: 12,
    maleHeadcount: 4,
    femaleHeadcount: 8,
    maleAvgCtc: 1200000,
    femaleAvgCtc: 1240000,
    payRatioPercent: 103.3,
    varianceGapAmount: 0,
    equityStatus: "BALANCED",
    remediationBudgetNeeded: 0,
  },
  {
    department: "Finance & Accounts",
    headcount: 14,
    maleHeadcount: 8,
    femaleHeadcount: 6,
    maleAvgCtc: 1500000,
    femaleAvgCtc: 1420000,
    payRatioPercent: 94.7,
    varianceGapAmount: 80000,
    equityStatus: "FAIR",
    remediationBudgetNeeded: 160000,
  },
];

// Scheduled Report Dispatches
const INITIAL_SCHEDULED_REPORTS: ScheduledReportRule[] = [
  {
    id: "SCH-001",
    reportName: "Weekly C-Suite Workforce Intelligence Dossier",
    dataset: "All Modules (Headcount, Attendance & Costs)",
    frequency: "WEEKLY",
    recipients: ["c-suite@weardynamite.com", "board@weardynamite.com"],
    format: "PDF",
    nextDispatch: "2026-11-30 08:00 AM",
    lastDispatched: "2026-11-23 08:00 AM",
    status: "ACTIVE",
  },
  {
    id: "SCH-002",
    reportName: "Monthly Statutory EPF/ESI & TDS 24Q Audit Packet",
    dataset: "Statutory Tax & Compliance Filings",
    frequency: "MONTHLY",
    recipients: ["finance-leads@weardynamite.com", "tax-auditors@weardynamite.com"],
    format: "EXCEL",
    nextDispatch: "2026-12-01 09:30 AM",
    lastDispatched: "2026-11-01 09:30 AM",
    status: "ACTIVE",
  },
  {
    id: "SCH-003",
    reportName: "Daily Attendance Exceptions & Late Punch Digest",
    dataset: "Daily Biometric Logs & Shift Rosters",
    frequency: "DAILY",
    recipients: ["hr-operations@weardynamite.com", "dept-heads@weardynamite.com"],
    format: "CSV",
    nextDispatch: "2026-11-25 10:30 AM",
    lastDispatched: "2026-11-24 10:30 AM",
    status: "ACTIVE",
  },
  {
    id: "SCH-004",
    reportName: "Quarterly Predictive Attrition Risk & Retention Radar",
    dataset: "Workforce Intelligence & Talent Matrix",
    frequency: "QUARTERLY",
    recipients: ["chro@weardynamite.com", "talent-lead@weardynamite.com"],
    format: "PDF",
    nextDispatch: "2026-12-31 06:00 PM",
    lastDispatched: "2026-09-30 06:00 PM",
    status: "ACTIVE",
  },
];

export const reportService = {
  // -------------------------------------------------------------
  // OVERVIEW METRICS
  // -------------------------------------------------------------
  async getOverviewMetrics(currentUser?: RoleAccessUser | null): Promise<MetricCardData[]> {
    return [
      {
        title: "Total Headcount",
        value: "99 Active",
        change: "+2.1%",
        isPositive: true,
        subtext: "Across 3 branches",
      },
      {
        title: "Average Attendance",
        value: "94.6%",
        change: "+1.8%",
        isPositive: true,
        subtext: "Biometric verified",
      },
      {
        title: "Monthly Payroll Run",
        value: "₹59.8 L",
        change: "+3.2%",
        isPositive: true,
        subtext: "November 2026 ledger",
      },
      {
        title: "Statutory Compliance",
        value: "100% Filed",
        change: "0 Overdue",
        isPositive: true,
        subtext: "EPF, ESI & TDS up to date",
      },
    ];
  },

  // -------------------------------------------------------------
  // REPORT DATA BY CATEGORY
  // -------------------------------------------------------------
  async getReportData(
    category: ReportCategory,
    filter?: ReportFilter,
    currentUser?: RoleAccessUser | null
  ): Promise<Record<string, unknown>[]> {
    // Scoped visibility: if regular employee without rep_financial or rep_operational permissions,
    // only return their personal attendance.
    if (currentUser && (currentUser.role || "").toLowerCase() === "employee") {
      const canViewAll = hasSubFeatureAccess(currentUser, "rep_operational");
      if (!canViewAll && !isSuperAdmin(currentUser)) {
        if (category === "attendance_monthly") {
          return INITIAL_ATTENDANCE_RECORDS.filter(
            (r) =>
              (currentUser.id && r.employeeId === currentUser.id) ||
              (currentUser.name && r.employeeName.toLowerCase() === currentUser.name.toLowerCase())
          );
        }
      }
    }

    switch (category) {
      case "attendance_monthly":
        return INITIAL_ATTENDANCE_RECORDS;
      case "payroll_summary":
      case "department_costs":
        return INITIAL_PAYROLL_SUMMARY;
      case "employee_headcount":
        return INITIAL_HEADCOUNT_TURNOVER;
      case "leave_utilization":
        return INITIAL_LEAVE_UTILIZATION;
      default:
        return INITIAL_ATTENDANCE_RECORDS;
    }
  },

  // -------------------------------------------------------------
  // STATUTORY COMPLIANCE REPORTS
  // -------------------------------------------------------------
  async getStatutoryReports(): Promise<StatutoryReportItem[]> {
    return INITIAL_STATUTORY_REPORTS;
  },

  // -------------------------------------------------------------
  // PREDICTIVE ATTRITION RISK DATA
  // -------------------------------------------------------------
  async getAttritionRiskData(): Promise<AttritionRiskEmployee[]> {
    return INITIAL_ATTRITION_RISK;
  },

  // -------------------------------------------------------------
  // 9-BOX TALENT GRID DATA
  // -------------------------------------------------------------
  async getNineBoxGridData(): Promise<NineBoxTalentItem[]> {
    return INITIAL_NINE_BOX_ITEMS;
  },

  // -------------------------------------------------------------
  // GENDER PAY EQUITY RATIO
  // -------------------------------------------------------------
  async getPayEquityData(): Promise<PayEquityMetric[]> {
    return INITIAL_PAY_EQUITY;
  },

  // -------------------------------------------------------------
  // SCHEDULED REPORT SUBSCRIPTIONS
  // -------------------------------------------------------------
  async getScheduledReports(): Promise<ScheduledReportRule[]> {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("hrms_scheduled_report_rules");
      if (!stored) {
        localStorage.setItem("hrms_scheduled_report_rules", JSON.stringify(INITIAL_SCHEDULED_REPORTS));
        return INITIAL_SCHEDULED_REPORTS;
      }
      try {
        return JSON.parse(stored);
      } catch {
        return INITIAL_SCHEDULED_REPORTS;
      }
    }
    return INITIAL_SCHEDULED_REPORTS;
  },

  // -------------------------------------------------------------
  // TRIGGER SCHEDULE DISPATCH VIA APACHE KAFKA
  // -------------------------------------------------------------
  async triggerScheduleDispatch(ruleId: string): Promise<{ success: boolean; ruleName: string }> {
    const list = await this.getScheduledReports();
    const item = list.find((r) => r.id === ruleId);
    if (!item) {
      throw new Error("Report schedule rule not found.");
    }

    item.lastDispatched = new Date().toISOString();
    if (typeof window !== "undefined") {
      localStorage.setItem("hrms_scheduled_report_rules", JSON.stringify(list));
    }

    // Stream event to Apache Kafka topic
    try {
      await kafkaService.produce({
        topic: "hrms.reports.dispatches",
        key: ruleId,
        value: {
          ruleId,
          reportName: item.reportName,
          dataset: item.dataset,
          format: item.format,
          recipients: item.recipients,
          dispatchedAt: new Date().toISOString(),
          status: "dispatched_and_emailed_successfully",
        },
        headers: {
          sourceModule: "HRMS_REPORTS_ENGINE",
          action: "SCHEDULE_DISPATCH",
        },
      });
    } catch (err) {
      console.warn("Kafka report dispatch warning:", err);
    }

    return { success: true, ruleName: item.reportName };
  },

  // -------------------------------------------------------------
  // CUSTOM REPORT QUERY ENGINE
  // -------------------------------------------------------------
  async executeCustomQuery(config: CustomReportConfig): Promise<Record<string, unknown>[]> {
    // Generate synthesized dynamic results based on dataset and columns
    const count = 6;
    const departments = ["Engineering & Tech", "Finance & Accounts", "Growth & Brand", "Product & Design", "Human Resources"];
    const names = [
      "Shivanshu Mishra",
      "Ananya Deshmukh",
      "Karthik Nair",
      "Aarav Sharma",
      "Priya Patel",
      "Rohan Verma",
    ];

    return Array.from({ length: count }).map((_, i) => {
      const row: Record<string, unknown> = {};

      config.selectedColumns.forEach((colId) => {
        if (colId === "employeeId") row["employeeId"] = `EMP-${1001 + i}`;
        else if (colId === "employeeName") row["employeeName"] = names[i % names.length];
        else if (colId === "department") {
          row["department"] =
            config.departmentFilter === "all" ? departments[i % departments.length] : config.departmentFilter;
        } else if (colId === "designation") {
          row["designation"] = i === 0 ? "Staff Software Engineer" : i === 1 ? "Senior Controller" : "Lead Specialist";
        } else if (colId === "ctc") row["ctc"] = 1200000 + i * 150000;
        else if (colId === "attendanceRate") row["attendanceRate"] = `${(92 + i * 1.5).toFixed(1)}%`;
        else if (colId === "leaveBalance") row["leaveBalance"] = `${14 + i * 2} Days`;
        else if (colId === "status") row["status"] = "Active";
        else if (colId === "joiningDate") row["joiningDate"] = `2024-0${(i % 8) + 1}-15`;
        else row[colId] = `Sample ${colId} Value`;
      });

      return row;
    });
  },
};
