import { Employee } from "@/types/employee";
import {
  OnboardingHistoryItem,
  EmployeeOnboardingProfile,
} from "@/types/onboardingHistory";
import { assetService } from "./asset.service";

const ONBOARDING_HISTORY_STORAGE_KEY = "hrms_employee_onboarding_history_v1";

class OnboardingHistoryService {
  /**
   * Get stored custom onboarding histories from localStorage
   */
  private getStoredHistories(): Record<string, OnboardingHistoryItem[]> {
    if (typeof window === "undefined") return {};
    try {
      const data = localStorage.getItem(ONBOARDING_HISTORY_STORAGE_KEY);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }

  /**
   * Save stored custom onboarding histories to localStorage
   */
  private saveStoredHistories(data: Record<string, OnboardingHistoryItem[]>): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(ONBOARDING_HISTORY_STORAGE_KEY, JSON.stringify(data));
    } catch {}
  }

  /**
   * Retrieve full onboarding profile and timeline for a given employee
   */
  getOnboardingProfile(employee: Employee): EmployeeOnboardingProfile {
    const storedMap = this.getStoredHistories();
    const customHistory = storedMap[employee.id] || storedMap[employee.employeeId];

    let timeline: OnboardingHistoryItem[];
    if (customHistory && customHistory.length > 0) {
      timeline = customHistory;
    } else {
      timeline = this.generateRealisticOnboardingTimeline(employee);
    }

    const completedStepsCount = timeline.filter((t) => t.status === "completed").length;
    const totalStepsCount = timeline.length;
    const completionPercentage = Math.round((completedStepsCount / totalStepsCount) * 100);

    let overallStatus: "completed" | "in_progress" | "delayed" = "completed";
    if (completionPercentage < 100) {
      overallStatus = employee.status === "onhold" ? "delayed" : "in_progress";
    }

    return {
      employeeId: employee.employeeId || employee.id,
      employeeDbId: employee.id,
      employeeName: employee.name || `${employee.firstName} ${employee.lastName}`,
      email: employee.email,
      designation: employee.designation,
      department: employee.department,
      branchName: employee.branchName || "Corporate Headquarters",
      dateOfJoining: String(employee.dateOfJoining),
      avatar: employee.avatar,
      overallStatus,
      completedStepsCount,
      totalStepsCount,
      completionPercentage,
      timeline,
    };
  }

  /**
   * Record or update an onboarding milestone event
   */
  recordOnboardingEvent(
    employeeId: string,
    event: Partial<OnboardingHistoryItem> & { stage: OnboardingHistoryItem["stage"] }
  ): void {
    const storedMap = this.getStoredHistories();
    const currentList = storedMap[employeeId] || [];

    const existingIdx = currentList.findIndex((item) => item.stage === event.stage);
    const newEvent: OnboardingHistoryItem = {
      id: event.id || `onb-ev-${Date.now()}`,
      stage: event.stage,
      title: event.title || "Onboarding Milestone Event",
      subtitle: event.subtitle || "Lifecycle Action Performed",
      description: event.description || "Milestone status updated in enterprise ledger.",
      timestamp: event.timestamp || new Date().toISOString(),
      actorName: event.actorName || "System Administrator",
      actorRole: event.actorRole || "Corporate HR Ops",
      status: event.status || "completed",
      badgeText: event.badgeText || "Completed",
      badgeVariant: event.badgeVariant || "emerald",
      iconName: event.iconName || "CheckCircle2",
      metadata: event.metadata || {},
    };

    if (existingIdx >= 0) {
      currentList[existingIdx] = {
        ...currentList[existingIdx],
        ...newEvent,
        metadata: {
          ...currentList[existingIdx].metadata,
          ...newEvent.metadata,
        },
      };
    } else {
      currentList.push(newEvent);
    }

    storedMap[employeeId] = currentList;
    this.saveStoredHistories(storedMap);
  }

  /**
   * Generate an ultra-realistic, interconnected onboarding history for an employee
   */
  private generateRealisticOnboardingTimeline(employee: Employee): OnboardingHistoryItem[] {
    const joiningDate = new Date(employee.dateOfJoining || Date.now());
    const validJoiningDate = isNaN(joiningDate.getTime()) ? new Date() : joiningDate;

    // Helper to format timestamps relative to joining date
    const offsetDate = (daysOffset: number, hours = 10, minutes = 0): string => {
      const d = new Date(validJoiningDate.getTime());
      d.setDate(d.getDate() + daysOffset);
      d.setHours(hours, minutes, 0, 0);
      return d.toISOString();
    };

    // Cross-reference real offer letter if exists
    let matchedOffer: any = null;
    if (typeof window !== "undefined") {
      try {
        const rawOffers = localStorage.getItem("weardynamite_db_offers");
        if (rawOffers) {
          const allOffers: any[] = JSON.parse(rawOffers);
          matchedOffer = allOffers.find(
            (o: any) =>
              o.candidateEmail?.toLowerCase() === employee.email?.toLowerCase() ||
              o.candidateName?.toLowerCase() === employee.name?.toLowerCase()
          );
        }
      } catch {}
    }

    const offerNumber = matchedOffer?.offerNumber || `OFF-${validJoiningDate.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Cross-reference allocated assets if exists
    let matchedAsset: any = null;
    try {
      const allAssets = assetService.getRawAssets();
      matchedAsset = allAssets.find(
        (a: any) =>
          a.assignedToEmployeeId === employee.id ||
          a.assignedToEmployeeId === employee.employeeId ||
          (a.assignedToEmail && a.assignedToEmail.toLowerCase() === employee.email.toLowerCase())
      );
    } catch {}

    const assetName = matchedAsset?.name || "MacBook Pro 16\" Apple M3 Max / 36GB Unified Memory";
    const assetTag = matchedAsset?.assetTag || `AST-${employee.branchCompanyId || "HQ"}-${Math.floor(100 + Math.random() * 899)}`;
    const assetSerial = matchedAsset?.serialNumber || `SN-${Math.floor(10000000 + Math.random() * 90000000)}`;

    const isPendingPassword = employee.status === "pending_password";

    const timeline: OnboardingHistoryItem[] = [
      {
        id: `onb-step-1-${employee.id}`,
        stage: "resume_screening",
        title: "Resume Screening & Candidate Shortlisting",
        subtitle: "Talent Acquisition & ATS Assessment",
        description: `Candidate profile for ${employee.name} evaluated against enterprise core competency benchmarks for ${employee.designation}. Automated resume parsing completed with 94.8% profile match.`,
        timestamp: offsetDate(-24, 11, 15),
        actorName: "Ananya Deshmukh",
        actorRole: "Lead Talent Acquisition Specialist",
        status: "completed",
        badgeText: "Screened & Shortlisted",
        badgeVariant: "emerald",
        iconName: "FileSearch",
        metadata: {
          candidateEmail: employee.email,
          atsMatchScore: "94.8%",
          screeningNotes: "Verified past experience, domain proficiency, and verified statutory requirements.",
        },
      },
      {
        id: `onb-step-2-${employee.id}`,
        stage: "interview_cleared",
        title: "Technical & Executive Panel Cleared",
        subtitle: "Multi-Round Technical & Cultural Evaluation",
        description: `Completed comprehensive technical evaluation, architectural assessment, and hiring manager round. Recommendation signed off for compensation structuring.`,
        timestamp: offsetDate(-17, 16, 45),
        actorName: employee.managerName || "Devendra Singhania, MD",
        actorRole: "Hiring Manager & Evaluation Panel",
        status: "completed",
        badgeText: "Cleared with Distinction",
        badgeVariant: "indigo",
        iconName: "UserCheck",
        metadata: {
          interviewerName: employee.managerName || "Executive Hiring Panel",
          panelEndorsement: "Strong hire recommendation with high marks in leadership and execution.",
        },
      },
      {
        id: `onb-step-3-${employee.id}`,
        stage: "offer_created",
        title: "Executive Offer Letter Generated",
        subtitle: `Reference No: ${offerNumber}`,
        description: `Executive 5-page employment agreement structured with statutory CTC breakdown, provident fund baselines, health insurance, and notice period policies.`,
        timestamp: offsetDate(-13, 14, 20),
        actorName: "Karthik Nair",
        actorRole: "Compensation & Benefits Lead",
        status: "completed",
        badgeText: "Offer Generated",
        badgeVariant: "purple",
        iconName: "FileSignature",
        metadata: {
          offerNumber,
          ctc: employee.salary || 1800000,
          designation: employee.designation,
          department: employee.department,
        },
      },
      {
        id: `onb-step-4-${employee.id}`,
        stage: "offer_sent",
        title: "Formal Offer Package Dispatched",
        subtitle: "Secure Candidate Portal Delivery",
        description: `Offer letter ref ${offerNumber} transmitted electronically to candidate email ${employee.email} with tamper-evident PDF encryption and digital signing link.`,
        timestamp: offsetDate(-12, 10, 0),
        actorName: "Dynamite HRMS Dispatch Engine",
        actorRole: "Automated Enterprise Messaging",
        status: "completed",
        badgeText: "Dispatched",
        badgeVariant: "blue",
        iconName: "Send",
        metadata: {
          offerNumber,
          candidateEmail: employee.email,
          channel: "Portal + Email (In-App Delivery)",
        },
      },
      {
        id: `onb-step-5-${employee.id}`,
        stage: "offer_accepted",
        title: "Offer Formally Accepted by Candidate",
        subtitle: "Digital Sign-Off & Joining Confirmation",
        description: `Candidate electronically acknowledged and executed the formal offer terms, agreeing to formal joining date on ${new Date(validJoiningDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}.`,
        timestamp: offsetDate(-9, 15, 30),
        actorName: employee.name,
        actorRole: "Candidate / Appointee",
        status: "completed",
        badgeText: "Executed & Accepted",
        badgeVariant: "emerald",
        iconName: "CheckCircle2",
        metadata: {
          offerNumber,
          ipAddress: "192.168.1.104",
          signatureType: "Cryptographic Electronic Signature",
        },
      },
      {
        id: `onb-step-6-${employee.id}`,
        stage: "onboarding_started",
        title: "Digital Onboarding Initiated",
        subtitle: "Enterprise Welcome & Pre-Hire Registration",
        description: `Candidate moved from Pre-Hire applicant status into active onboarding pipeline. Generated unique workforce registry ID: ${employee.employeeId}.`,
        timestamp: offsetDate(-6, 9, 30),
        actorName: "HR Operations Portal",
        actorRole: "Workforce Governance Suite",
        status: "completed",
        badgeText: "Initiated",
        badgeVariant: "indigo",
        iconName: "PlayCircle",
        metadata: {
          employeeId: employee.employeeId,
          branchName: employee.branchName || "Bangalore Global Technology HQ",
        },
      },
      {
        id: `onb-step-7-${employee.id}`,
        stage: "form_filled",
        title: "Digital Onboarding Form Completed",
        subtitle: "Demographics, Bank Details & Emergency Contacts",
        description: `Completed comprehensive 4-step onboarding submission: personal profile, blood group (${employee.bloodGroup || "O+"}), statutory emergency contact (${employee.emergencyContact?.name || "Immediate Family"}), and address details.`,
        timestamp: offsetDate(-4, 18, 10),
        actorName: employee.name,
        actorRole: "Appointee",
        status: "completed",
        badgeText: "Form Completed",
        badgeVariant: "emerald",
        iconName: "FileText",
        metadata: {
          bloodGroup: employee.bloodGroup || "O+",
          emergencyName: employee.emergencyContact?.name || "Family Contact",
          emergencyPhone: employee.emergencyContact?.phone || "+91 98765 00000",
        },
      },
      {
        id: `onb-step-8-${employee.id}`,
        stage: "documents_verified",
        title: "Identity KYC & Background Verification",
        subtitle: "Statutory Identity Verification Completed",
        description: `Government Aadhaar, PAN card, highest educational credentials, and past employer service relief certificates verified and approved by compliance legal desk.`,
        timestamp: offsetDate(-2, 14, 0),
        actorName: "Compliance & Legal Audit Desk",
        actorRole: "Statutory Regulatory Office",
        status: "completed",
        badgeText: "KYC Verified",
        badgeVariant: "emerald",
        iconName: "ShieldCheck",
        metadata: {
          kycVerificationId: `KYC-${validJoiningDate.getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`,
          complianceStatus: "Approved (Zero Flags)",
        },
      },
      {
        id: `onb-step-9-${employee.id}`,
        stage: "assets_assigned",
        title: "IT Equipment & Hardware Custody Assigned",
        subtitle: `${assetName} (Tag: ${assetTag})`,
        description: `Enterprise workstation and peripheral kit allocated from hardware inventory. Serial number ${assetSerial} registered in branch asset tracking ledger with IT custody sign-off.`,
        timestamp: offsetDate(-1, 16, 20),
        actorName: "IT Hardware Custody Desk",
        actorRole: "Enterprise Infrastructure & Assets",
        status: "completed",
        badgeText: "Asset Allocated",
        badgeVariant: "indigo",
        iconName: "Laptop",
        metadata: {
          assetName,
          assetTag,
          assetSerial,
          location: employee.branchName || "Branch Hardware Vault",
        },
      },
      {
        id: `onb-step-10-${employee.id}`,
        stage: "password_generated",
        title: "Enterprise SSO & Password Generated",
        subtitle: `Official Corporate Account: ${employee.email}`,
        description: isPendingPassword
          ? "Awaiting HR administrator initial temporary password generation and secure credential dispatch."
          : `Enterprise Google Workspace / Microsoft Entra SSO login provisioned. Secure temporary initial password created with mandatory first-login password reset and 2FA enrollment.`,
        timestamp: isPendingPassword ? offsetDate(0, 8, 30) : offsetDate(0, 8, 45),
        actorName: "Identity & Access Management (IAM)",
        actorRole: "Enterprise Security Ops",
        status: isPendingPassword ? "pending" : "completed",
        badgeText: isPendingPassword ? "Password Pending" : "Credentials Active",
        badgeVariant: isPendingPassword ? "amber" : "emerald",
        iconName: "KeyRound",
        metadata: {
          loginEmail: employee.email,
          tempPasswordGenerated: !isPendingPassword,
          mfaEnforced: true,
        },
      },
      {
        id: `onb-step-11-${employee.id}`,
        stage: "badge_issued",
        title: "Corporate RFID ID Card & Gate Pass Issued",
        subtitle: `Smart Credential Badge: CR-80 RFID (EMP: ${employee.employeeId})`,
        description: `Physical and digital smart access credential created with biometric turnstile entry, automated attendance logging, and emergency contact card back.`,
        timestamp: offsetDate(0, 9, 15),
        actorName: "Physical Security & Access Operations",
        actorRole: "Corporate Facilities Desk",
        status: "completed",
        badgeText: "Smart ID Active",
        badgeVariant: "emerald",
        iconName: "Contact",
        metadata: {
          rfidCardNumber: `RFID-${Math.floor(100000 + Math.random() * 899999)}`,
          turnstileAccessZones: ["Main Turnstiles", "Floor Access", "Cafeteria", "Engineering Lab"],
        },
      },
      {
        id: `onb-step-12-${employee.id}`,
        stage: "induction_completed",
        title: "Workforce Induction & Active Deployment Started",
        subtitle: "Official Day-1 Welcome & Process Commenced",
        description: `Workforce orientation completed. Employee enrolled in department shift roster, assigned direct reporting manager (${employee.managerName || "Executive Department Head"}), and all enterprise workflows started!`,
        timestamp: offsetDate(0, 10, 0),
        actorName: "HR People & Culture Team",
        actorRole: "Employee Experience Desk",
        status: "completed",
        badgeText: "Process Started",
        badgeVariant: "emerald",
        iconName: "Rocket",
        metadata: {
          departmentReportingManager: employee.managerName || "Department Head",
          dayOneStatus: "Active On Duty",
        },
      },
    ];

    return timeline;
  }
}

export const onboardingHistoryService = new OnboardingHistoryService();
