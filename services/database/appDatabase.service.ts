import { Employee, EmployeeFilterParams, EmployeePromotionDTO, EmployeePromotionRecord, EmployeeTimelineEvent } from "@/types/employee";
import { Department, CreateDepartmentDTO } from "@/types/department";
import { CompanyProfile, CompanyBranch } from "@/types/company";
import {
  HierarchyRoleBand,
  ROLE_BAND_RANKS,
  classifyHierarchyBand,
  getHierarchyRank,
} from "@/types/hierarchy";
import {
  getSectorByIdOrName,
  getSectorDepartmentPresets,
  getSectorPostGroups,
  normalizeSectorId,
} from "@/data/businessSectors";
import { sqlSanitizer } from "@/lib/security/sqlSanitizer";
import { redisService } from "@/lib/cache/redis.service";
import { storageManager } from "@/lib/storage/storageManager";
import { generateHospitalRoster, HOSPITAL_DEPARTMENTS } from "./hospitalRoster.data";
import { findSeededCompanyById, findSeededCompanyByDomainOrEmail } from "@/data/seededCompanies";
import {
  AttendanceRecord,
  AttendanceStats,
  ShiftDefinition,
  ShiftSchedule,
  AttendanceRegularizationRequest,
  OvertimeRecord,
  BiometricTerminal,
} from "@/types/attendance";
import {
  HOSPITAL_SHIFT_DEFINITIONS,
  SEEDED_HOSPITAL_SHIFTS,
  SEEDED_HOSPITAL_REGULARIZATIONS,
  SEEDED_HOSPITAL_OVERTIME,
  SEEDED_HOSPITAL_TERMINALS,
  generateHospitalAttendanceRecords,
  generateMonthHospitalAttendanceRecords,
  generateMonthCompanyAttendanceRecords,
} from "@/data/seededAttendance";
import { cursorPagination, CursorPaginatedResult, CursorPaginationParams } from "@/lib/pagination/cursorPagination";
import { companyService } from "@/services/company.service";
import { BroadcastMessage, BroadcastRecipientAudit, BroadcastComment } from "@/types/broadcast";
import { INITIAL_HOSPITAL_BROADCASTS, INITIAL_TECH_BROADCASTS, SEEDED_HOSPITAL_AUDITS } from "@/data/seededBroadcasts";
import { AssetItem, AssetStatus, AssetCondition } from "@/types/asset";
import { INITIAL_MULTI_INDUSTRY_ASSETS } from "@/data/seededAssets";

// Storage Keys for In-App Persistent Database Tables
const DB_COMPANIES_KEY = "weardynamite_db_companies";
const DB_DEPARTMENTS_KEY = "weardynamite_db_departments";
const DB_EMPLOYEES_KEY = "weardynamite_db_employees";
const DB_DESIGNATIONS_KEY = "weardynamite_db_designations";
const DB_PROMOTIONS_KEY = "weardynamite_db_promotions";
const DB_ACTIVE_COMPANY_KEY = "weardynamite_db_active_company";
const DB_SYSTEM_METADATA_KEY = "weardynamite_db_system_metadata";
const DB_ATTENDANCE_KEY = "weardynamite_db_attendance";
const DB_SHIFTS_KEY = "weardynamite_db_shift_schedules";
const DB_SHIFT_DEFS_KEY = "weardynamite_db_shift_definitions";
const DB_REGULARIZATIONS_KEY = "weardynamite_db_regularizations";
const DB_OVERTIME_KEY = "weardynamite_db_overtime";
const DB_TERMINALS_KEY = "weardynamite_db_terminals";
const DB_BROADCASTS_KEY = "weardynamite_db_broadcasts";
const DB_BROADCAST_AUDITS_KEY = "weardynamite_db_broadcast_audits";
const DB_ASSETS_KEY = "weardynamite_db_assets";

export interface DropdownOptionItem {
  id: string;
  value: string;
  label: string;
  description?: string;
  badge?: string;
  badgeColor?: string;
  colorDot?: string;
  borderClass?: string;
  iconName?: string;
  level?: number;
  permissionRequired?: string;
  active?: boolean;
}

export type SystemMetadataDictionary = Record<string, DropdownOptionItem[]>;

export const DEFAULT_SYSTEM_METADATA: SystemMetadataDictionary = {
  broadcast_categories: [
    { id: "cat_announcement", value: "announcement", label: "Company Announcement", description: "General organizational news and executive notices", badgeColor: "blue" },
    { id: "cat_emergency", value: "emergency", label: "Emergency & Safety Alert", description: "Critical safety warnings, natural hazard or building notices", badgeColor: "rose" },
    { id: "cat_hr_policy", value: "hr_policy", label: "HR Policy & Compliance", description: "Employee handbooks, benefits updates, and statutory compliance", badgeColor: "indigo" },
    { id: "cat_it_maintenance", value: "it_maintenance", label: "IT & Infrastructure Maintenance", description: "Scheduled downtime, VPN updates, and database maintenance", badgeColor: "amber" },
    { id: "cat_kudos", value: "kudos", label: "Team Recognition & Kudos", description: "Spotlight, milestone celebrations, and team appreciation", badgeColor: "emerald" },
  ],
  broadcast_priorities: [
    { id: "prio_critical", value: "critical", label: "Critical Alert", description: "Emergency banners & audio/push alarm", level: 1, badgeColor: "rose", borderClass: "border-rose-500 bg-rose-50/50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400", iconName: "AlertOctagon" },
    { id: "prio_high", value: "high", label: "High Priority", description: "Important operational updates", level: 2, badgeColor: "amber", borderClass: "border-amber-500 bg-amber-50/50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400", iconName: "ShieldAlert" },
    { id: "prio_normal", value: "normal", label: "Normal Bulletin", description: "Standard announcements", level: 3, badgeColor: "blue", borderClass: "border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400", iconName: "Info" },
    { id: "prio_low", value: "low", label: "Low Priority", description: "Social kudos & optional bulletins", level: 4, badgeColor: "emerald", borderClass: "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400", iconName: "CheckCircle" },
  ],
  broadcast_channels: [
    { id: "chan_in_app", value: "in_app", label: "In-App Sticky Banner & Bell Feed", description: "Instant portal popup, sticky top alert, and activity drawer", iconName: "Bell" },
    { id: "chan_email", value: "email", label: "Corporate Email Blast", description: "Delivered directly to corporate inbox with HTML template", iconName: "Mail", permissionRequired: "bc_email" },
    { id: "chan_push", value: "push", label: "Mobile Push Notification", description: "Dispatched to registered iOS/Android enterprise apps", iconName: "Smartphone", permissionRequired: "bc_push" },
    { id: "chan_sms", value: "sms", label: "Urgent SMS Alert Gateway", description: "Instant text message for emergency safety broadcasts", iconName: "MessageSquare", permissionRequired: "bc_push" },
  ],
  broadcast_target_types: [
    { id: "tier_all", value: "all", label: "Organization Wide", description: "Dispatches to all active employees across all branches" },
    { id: "tier_department", value: "department", label: "By Department", description: "Target specific department divisions" },
    { id: "tier_branch", value: "branch", label: "By Branch Office", description: "Target specific regional corporate facilities" },
    { id: "tier_designation", value: "designation", label: "By Designation", description: "Target specific seniority bands or roles" },
    { id: "tier_individual", value: "individual", label: "Individual Staff", description: "Multi-select specific employees" },
  ],
  broadcast_audit_statuses: [
    { id: "status_all", value: "all", label: "All Statuses", badgeColor: "slate" },
    { id: "status_acknowledged", value: "acknowledged", label: "Acknowledged & Signed", badgeColor: "emerald" },
    { id: "status_read", value: "read", label: "Read Only", badgeColor: "blue" },
    { id: "status_pending", value: "pending", label: "Pending Sign-off", badgeColor: "amber" },
  ],
  transfer_statuses: [
    { id: "tr_all", value: "all", label: "All Statuses", badgeColor: "slate" },
    { id: "tr_pending", value: "pending", label: "Pending Acceptance", badgeColor: "amber" },
    { id: "tr_transferred", value: "transferred", label: "Transferred", badgeColor: "emerald" },
    { id: "tr_on_hold", value: "on_hold", label: "On Hold", badgeColor: "purple" },
    { id: "tr_need_more_info", value: "need_more_info", label: "Need More Info", badgeColor: "blue" },
    { id: "tr_denied", value: "denied", label: "Denied", badgeColor: "rose" },
  ],
  employee_statuses: [
    { id: "emp_all", value: "all", label: "All Statuses", badgeColor: "slate" },
    { id: "emp_active", value: "active", label: "Active", colorDot: "#10b981", badge: "Active", badgeColor: "emerald" },
    { id: "emp_disabled", value: "disabled", label: "Disabled", colorDot: "#ef4444", badge: "Disabled", badgeColor: "rose" },
    { id: "emp_onhold", value: "onhold", label: "On Hold", colorDot: "#f59e0b", badge: "Hold", badgeColor: "amber" },
    { id: "emp_fired", value: "fired", label: "Fired", colorDot: "#b91c1c", badge: "Fired", badgeColor: "rose" },
    { id: "emp_resigned", value: "resigned", label: "Resigned", colorDot: "#64748b", badge: "Resigned", badgeColor: "slate" },
    { id: "emp_on_leave", value: "on_leave", label: "On Leave", colorDot: "#3b82f6", badge: "Leave", badgeColor: "blue" },
  ],
  employment_types: [
    { id: "type_all", value: "all", label: "All Contract Types" },
    { id: "type_full_time", value: "full_time", label: "Full-time Permanent" },
    { id: "type_part_time", value: "part_time", label: "Part-time" },
    { id: "type_contract", value: "contract", label: "Fixed Contract" },
    { id: "type_intern", value: "intern", label: "Internship" },
  ],
  asset_priorities: [
    { id: "ast_all", value: "all", label: "All Priorities", badgeColor: "slate" },
    { id: "ast_critical", value: "critical", label: "Critical", badgeColor: "rose" },
    { id: "ast_high", value: "high", label: "High", badgeColor: "amber" },
    { id: "ast_medium", value: "medium", label: "Medium", badgeColor: "blue" },
    { id: "ast_low", value: "low", label: "Low", badgeColor: "emerald" },
  ],
  asset_purposes: [
    { id: "purp_primary", value: "Primary Workstation", label: "Primary Workstation (Full-Time Deployment)", description: "Dedicated primary workplace setup" },
    { id: "purp_secondary", value: "Secondary Remote Unit", label: "Secondary Workstation (Remote / Home Office)", description: "Home office or travel unit" },
    { id: "purp_qa", value: "QA / Mobile Testing Loaner", label: "QA / Mobile Testing Unit (Shared Loaner)", description: "Testing and verification device" },
    { id: "purp_travel", value: "Executive Travel Device", label: "Executive Travel Device", description: "Portable laptop or tablet for travel" },
  ],
};

export interface SectorDesignation {
  id: string;
  name: string;
  rank: number; // 1 to 6
  hierarchyBand: HierarchyRoleBand;
  groupName: string;
  sectorId: string;
  minSalary: number;
  maxSalary: number;
}

// Deterministic seed avatars
const AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
];

const FIRST_NAMES = ["Shivanshu", "Aarav", "Pooja", "Vikram", "Ananya", "Rajesh", "Priya", "Karthik", "Sneha", "Rahul", "Meera", "Arjun", "Neha", "Rohan", "Sunita", "Deepak", "Tanvi", "Aditya"];
const LAST_NAMES = ["Mishra", "Sharma", "Singhania", "Malhotra", "Rao", "Nambiar", "Patel", "Verma", "Kulkarni", "Deshmukh", "Chopra", "Gupta", "Menon", "Joshi", "Bansal", "Iyer"];

export class EnterpriseAppDatabase {
  private static instance: EnterpriseAppDatabase;

  private constructor() {}

  public static getInstance(): EnterpriseAppDatabase {
    if (!EnterpriseAppDatabase.instance) {
      EnterpriseAppDatabase.instance = new EnterpriseAppDatabase();
    }
    return EnterpriseAppDatabase.instance;
  }

  private isClient(): boolean {
    return typeof window !== "undefined";
  }

  private readFromStorage<T>(key: string, fallback: T): T {
    if (!this.isClient()) return fallback;
    return storageManager.getLocal<T>(key, fallback);
  }

  private writeToStorage<T>(key: string, data: T): void {
    if (!this.isClient()) return;
    try {
      storageManager.setLocal(key, data);
      // Invalidate relevant Redis cache patterns
      if (key === DB_EMPLOYEES_KEY || key === DB_PROMOTIONS_KEY) {
        redisService.invalidatePattern("employees:*");
      } else if (key === DB_DEPARTMENTS_KEY) {
        redisService.invalidatePattern("departments:*");
      } else if (key === DB_SYSTEM_METADATA_KEY) {
        redisService.invalidatePattern("metadata:*");
      } else if (
        key === DB_ATTENDANCE_KEY ||
        key === DB_SHIFTS_KEY ||
        key === DB_SHIFT_DEFS_KEY ||
        key === DB_REGULARIZATIONS_KEY ||
        key === DB_OVERTIME_KEY ||
        key === DB_TERMINALS_KEY
      ) {
        redisService.invalidatePattern("attendance:*");
      }
      this.broadcastChange(key);
    } catch (e) {
      console.error(`Error writing ${key} to storage:`, e);
    }
  }

  public broadcastChange(action: string, payload?: unknown): void {
    if (!this.isClient()) return;
    window.dispatchEvent(
      new CustomEvent("app:db-updated", {
        detail: { action, payload, timestamp: Date.now() },
      })
    );
  }

  // =========================================================================
  // DESIGNATIONS REPOSITORY
  // =========================================================================

  public getSectorDesignations(sectorNameOrId?: string): SectorDesignation[] {
    const sectorObj = getSectorByIdOrName(sectorNameOrId);
    const sectorId = sectorObj?.id || "it";
    const postGroups = getSectorPostGroups(sectorId);

    const designations: SectorDesignation[] = [];

    // Map each group to its appropriate hierarchy rank
    // Group 0: Executive (Rank 6)
    // Group 1: Manager / Superintendent / Head (Rank 5)
    // Group 2: Lead / Consultant / Supervisor (Rank 4)
    // Group 3: Specialist / Doctor / Senior (Rank 3)
    // Group 4: Staff / Nurse / Operator / Associate (Rank 2)
    // Group 5: Trainee / Intern / Apprentice / Ward Boy (Rank 1)
    const rankMapping = [6, 5, 4, 3, 2, 1];
    const bandMapping: HierarchyRoleBand[] = ["executive", "manager", "team_lead", "sde_2", "sde_1", "intern"];

    const salaryRanges: Record<number, [number, number]> = {
      6: [2400000, 3800000],
      5: [1500000, 2300000],
      4: [1000000, 1450000],
      3: [700000, 950000],
      2: [400000, 650000],
      1: [200000, 350000],
    };

    postGroups.forEach((group, groupIdx) => {
      const rank = rankMapping[groupIdx] ?? 2;
      const band = bandMapping[groupIdx] ?? "sde_1";
      const [minSal, maxSal] = salaryRanges[rank] || [400000, 650000];

      group.posts.forEach((postName, pIdx) => {
        designations.push({
          id: `desig-${sectorId}-${groupIdx}-${pIdx}`,
          name: postName,
          rank,
          hierarchyBand: band,
          groupName: group.group,
          sectorId,
          minSalary: minSal,
          maxSalary: maxSal,
        });
      });
    });

    return designations;
  }

  public getHigherDesignations(sectorNameOrId: string | undefined, currentDesignation: string): SectorDesignation[] {
    const all = this.getSectorDesignations(sectorNameOrId);
    const currentRank = getHierarchyRank(currentDesignation, undefined, sectorNameOrId);

    // Filter strictly higher ranks (rank > currentRank)
    // If already at highest rank 6, include other executive apex options except the exact same string
    if (currentRank >= 6) {
      return all.filter((d) => d.rank === 6 && d.name.toLowerCase() !== currentDesignation.toLowerCase());
    }

    return all.filter((d) => d.rank > currentRank);
  }

  // =========================================================================
  // DYNAMIC WORKFORCE & DEPARTMENT SEEDER
  // =========================================================================

  public initializeSectorDatabase(
    company: CompanyProfile,
    sectorNameOrId?: string,
    forceReset = false
  ): { employees: Employee[]; departments: Department[] } {
    const sectorObj = getSectorByIdOrName(sectorNameOrId || company.businessSector);
    const sectorId = sectorObj?.id || "it";
    const sectorName = sectorObj?.name || "Information Technology (IT)";

    const existingEmployees = this.readFromStorage<Employee[]>(DB_EMPLOYEES_KEY, []);
    const existingDepartments = this.readFromStorage<Department[]>(DB_DEPARTMENTS_KEY, []);

    // Check if we already have non-hardcoded data for this company and sector
    if (!forceReset && existingEmployees.length > 0 && existingDepartments.length > 0) {
      const matchCompany = existingEmployees.some((e) => e.companyId === company.id);
      if (matchCompany) {
        return {
          employees: existingEmployees,
          departments: existingDepartments,
        };
      }
    }

    // Synthesize fresh, sector-pure departments and employees
    const departmentPresets = getSectorDepartmentPresets(sectorId);
    const designations = this.getSectorDesignations(sectorId);

    const branches: CompanyBranch[] =
      company.branches && company.branches.length > 0
        ? company.branches
        : [
            {
              id: "branch-hq-01",
              branchCompanyId: "CMP-HQ-001",
              branchName: `${company.companyName || "Global"} Central Facility`,
              name: `${company.companyName || "Global"} Central Facility`,
              branchCode: "HQ-01",
              branchType: "headquarters",
              type: "headquarters",
              isHeadquarters: true,
              address: company.address || "101 Industrial Tech Park",
              city: "Bangalore",
              state: "Karnataka",
              country: "India",
              postalCode: "560100",
              phone: company.mobileNumber || "+91 98765 43210",
              email: company.email || "hq@enterprise.com",
              gstin: company.gstNumber || "29AABCU9603R1ZM",
              branchHeadName: company.directorName || "Director General",
              branchHeadEmail: company.email || "director@enterprise.com",
              status: "active",
              employeeCount: 24,
              createdAt: Date.now() - 60 * 86400000,
            },
          ];

    // 1. Build Departments
    const departments: Department[] = departmentPresets.map((deptName, idx) => {
      const words = deptName.split(/[\s&/-]+/).filter(Boolean);
      const code =
        words.length >= 2
          ? words.map((w) => w[0]).join("").toUpperCase().slice(0, 4)
          : deptName.replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 4);

      const headFirst = FIRST_NAMES[(idx + 2) % FIRST_NAMES.length];
      const headLast = LAST_NAMES[(idx + 3) % LAST_NAMES.length];
      const hrFirst = FIRST_NAMES[(idx + 7) % FIRST_NAMES.length];
      const hrLast = LAST_NAMES[(idx + 8) % LAST_NAMES.length];

      return {
        id: `dept-${company.id || sectorId}-${idx + 1}`,
        name: deptName,
        code,
        companyId: company.id,
        headId: `emp-mgr-${company.id || sectorId}-${idx + 1}`,
        headName: `${headFirst} ${headLast}`,
        headDesignation:
          designations.find((d) => d.rank === 5)?.name || "Department Manager",
        headAvatar: AVATARS[idx % AVATARS.length],
        hrPartnerId: `emp-hr-${company.id || sectorId}-${idx + 1}`,
        hrPartnerName: `${hrFirst} ${hrLast}`,
        hrPartnerEmail: `${hrFirst.toLowerCase()}.${hrLast.toLowerCase()}@${company.email?.split("@")[1] || "company.com"}`,
        hrPartnerAvatar: AVATARS[(idx + 4) % AVATARS.length],
        employeeCount: 6,
        annualBudget: 6000000 + idx * 1500000,
        location: `${branches[0].branchName} - Wing ${String.fromCharCode(65 + idx)}`,
        description: `Operational ${deptName} division orchestrating core ${sectorName} standards and workflows.`,
        createdAt: "2023-01-15",
      };
    });

    // 2. Synthesize Workforce strictly matching sector
    const employees: Employee[] = [];
    const mainBranch = branches[0];
    const companyDomain = company.email?.split("@")[1] || "enterprise.com";

    // Executive Top Leader (Rank 6)
    const execDesig = designations.find((d) => d.rank === 6)?.name || `${company.directorName || "Executive Director"}`;
    const topLeaderId = `emp-exec-${sectorId}-01`;
    const execEmployee: Employee = {
      id: topLeaderId,
      employeeId: `${mainBranch.branchCode.replace(/[^A-Z]/g, "") || "EMP"}-1001`,
      firstName: company.directorName?.split(" ")[0] || "Shivanshu",
      lastName: company.directorName?.split(" ")[1] || "Mishra",
      name: company.directorName || "Shivanshu Mishra",
      email: company.email || `director@${companyDomain}`,
      phone: company.mobileNumber || "+91 98765 43210",
      gender: "male",
      dateOfBirth: "1988-06-15",
      avatar: AVATARS[0],
      department: departments[0]?.name || "Executive Leadership",
      departmentId: departments[0]?.id || "dept-1",
      designation: execDesig,
      role: "super_admin",
      employmentType: "full_time",
      status: "active",
      dateOfJoining: "2022-01-10",
      salary: 3200000,
      companyId: company.id || "comp-default",
      companyName: company.companyName || "Enterprise Corp",
      branchId: mainBranch.id,
      branchCompanyId: mainBranch.branchCompanyId,
      branchName: mainBranch.branchName,
      accessScope: "all_branches",
      userAccessEnabled: true,
      loginEmail: (company as { defaultSuperAdminEmail?: string }).defaultSuperAdminEmail || `superadmin@${companyDomain}`,
      address: {
        street: "402 Corporate Boulevard",
        city: mainBranch.city || "Bangalore",
        state: mainBranch.state || "Karnataka",
        postalCode: mainBranch.postalCode || "560100",
        country: "India",
      },
      emergencyContact: {
        name: "Ramesh Mishra",
        relationship: "Family Member",
        phone: "+91 98765 00001",
      },
      timeline: [
        {
          id: `time-1`,
          title: "Appointed as Executive Apex Leader",
          description: `Assumed charge as ${execDesig} overseeing ${company.companyName}.`,
          date: "2022-01-10",
          category: "joined",
        },
      ],
    };
    employees.push(execEmployee);

    // For each department, generate a hierarchy ladder:
    // Level 5 (Manager) reports to Executive
    // Level 4 (Lead/Supervisor) reports to Manager
    // Level 3 (Senior/Specialist) reports to Lead
    // Level 2 (Associate/Staff) reports to Senior/Lead
    // Level 1 (Trainee/Intern/Ward Boy/Apprentice) reports to Associate/Senior
    departments.forEach((dept, dIdx) => {
      const deptDesigs = designations;
      const rank5Desig = deptDesigs.find((d) => d.rank === 5)?.name || "Department Manager";
      const rank4Desig = deptDesigs.find((d) => d.rank === 4)?.name || "Team Lead / Supervisor";
      const rank3Desig = deptDesigs.find((d) => d.rank === 3)?.name || "Senior Specialist";
      const rank2Desig = deptDesigs.find((d) => d.rank === 2)?.name || "Staff Officer";
      const rank1Desig = deptDesigs.find((d) => d.rank === 1)?.name || "Trainee / Apprentice";

      const branch = branches[dIdx % branches.length] || mainBranch;

      // 1. Department Manager (Rank 5)
      const mgrId = dept.headId || `emp-mgr-${sectorId}-${dIdx + 1}`;
      const mgrName = dept.headName;
      const mgrEmp: Employee = {
        id: mgrId,
        employeeId: `${branch.branchCode.replace(/[^A-Z]/g, "") || "EMP"}-${2000 + dIdx * 10 + 1}`,
        firstName: mgrName.split(" ")[0],
        lastName: mgrName.split(" ")[1] || "Lead",
        name: mgrName,
        email: `${mgrName.toLowerCase().replace(/\s+/g, ".")}@${companyDomain}`,
        phone: `+91 98765 ${10000 + dIdx * 111}`,
        gender: dIdx % 2 === 0 ? "male" : "female",
        dateOfBirth: "1990-04-12",
        avatar: dept.headAvatar || AVATARS[(dIdx + 1) % AVATARS.length],
        department: dept.name,
        departmentId: dept.id,
        designation: rank5Desig,
        role: "manager",
        managerId: topLeaderId,
        managerName: execEmployee.name,
        employmentType: "full_time",
        status: "active",
        dateOfJoining: "2022-05-18",
        salary: 1950000,
        companyId: company.id || "comp-default",
        companyName: company.companyName,
        branchId: branch.id,
        branchCompanyId: branch.branchCompanyId,
        branchName: branch.branchName,
        accessScope: "assigned_branch_only",
        userAccessEnabled: true,
        loginEmail: dIdx === 0 ? `manager@${companyDomain}` : undefined,
        address: {
          street: `${10 + dIdx}, Enterprise Lane`,
          city: branch.city || "Bangalore",
          state: branch.state || "Karnataka",
          postalCode: branch.postalCode || "560100",
          country: "India",
        },
        emergencyContact: {
          name: "Family Contact",
          relationship: "Spouse",
          phone: `+91 98765 ${20000 + dIdx}`,
        },
        timeline: [
          {
            id: `time-mgr-${dIdx}`,
            title: `Assigned as Head of ${dept.name}`,
            description: `Designated as ${rank5Desig} reporting directly to ${execEmployee.name}.`,
            date: "2022-05-18",
            category: "joined",
          },
        ],
      };
      employees.push(mgrEmp);

      // 2. HR Partner for Department
      const hrId = dept.hrPartnerId || `emp-hr-${sectorId}-${dIdx + 1}`;
      const hrEmp: Employee = {
        id: hrId,
        employeeId: `${branch.branchCode.replace(/[^A-Z]/g, "") || "EMP"}-${2000 + dIdx * 10 + 2}`,
        firstName: dept.hrPartnerName?.split(" ")[0] || "Pooja",
        lastName: dept.hrPartnerName?.split(" ")[1] || "Singhania",
        name: dept.hrPartnerName || "Pooja Singhania",
        email: dept.hrPartnerEmail || `hr.${dIdx + 1}@${companyDomain}`,
        phone: `+91 98765 ${30000 + dIdx * 222}`,
        gender: "female",
        dateOfBirth: "1993-09-20",
        avatar: dept.hrPartnerAvatar || AVATARS[(dIdx + 4) % AVATARS.length],
        department: dept.name,
        departmentId: dept.id,
        designation: "HR Business Partner & Compliance Lead",
        role: "hr_manager",
        managerId: topLeaderId,
        managerName: execEmployee.name,
        employmentType: "full_time",
        status: "active",
        dateOfJoining: "2022-07-01",
        salary: 1450000,
        companyId: company.id || "comp-default",
        companyName: company.companyName,
        branchId: branch.id,
        branchCompanyId: branch.branchCompanyId,
        branchName: branch.branchName,
        accessScope: "assigned_branch_only",
        userAccessEnabled: true,
        loginEmail: dIdx === 0 ? `hr@${companyDomain}` : undefined,
        address: {
          street: "45, Residency Road",
          city: branch.city || "Bangalore",
          state: branch.state || "Karnataka",
          postalCode: branch.postalCode || "560100",
          country: "India",
        },
        emergencyContact: {
          name: "Contact",
          relationship: "Sibling",
          phone: "+91 98765 00003",
        },
        timeline: [
          {
            id: `time-hr-${dIdx}`,
            title: "Assigned as HR Business Partner",
            description: `Allocated to support ${dept.name} operations and workforce welfare.`,
            date: "2022-07-01",
            category: "department_change",
          },
        ],
      };
      employees.push(hrEmp);

      // 3. Team Lead / Senior Supervisor (Rank 4) reports to Department Manager
      const leadId = `emp-lead-${sectorId}-${dIdx + 1}`;
      const leadFirstName = FIRST_NAMES[(dIdx + 4) % FIRST_NAMES.length];
      const leadLastName = LAST_NAMES[(dIdx + 5) % LAST_NAMES.length];
      const leadEmp: Employee = {
        id: leadId,
        employeeId: `${branch.branchCode.replace(/[^A-Z]/g, "") || "EMP"}-${2000 + dIdx * 10 + 3}`,
        firstName: leadFirstName,
        lastName: leadLastName,
        name: `${leadFirstName} ${leadLastName}`,
        email: `${leadFirstName.toLowerCase()}.${leadLastName.toLowerCase()}@${companyDomain}`,
        phone: `+91 98765 ${40000 + dIdx * 333}`,
        gender: "male",
        dateOfBirth: "1994-11-05",
        avatar: AVATARS[(dIdx + 2) % AVATARS.length],
        department: dept.name,
        departmentId: dept.id,
        designation: rank4Desig,
        role: "admin",
        managerId: mgrId,
        managerName: mgrName,
        employmentType: "full_time",
        status: "active",
        dateOfJoining: "2022-09-12",
        salary: 1250000,
        companyId: company.id || "comp-default",
        companyName: company.companyName,
        branchId: branch.id,
        branchCompanyId: branch.branchCompanyId,
        branchName: branch.branchName,
        accessScope: "assigned_branch_only",
        userAccessEnabled: true,
        address: {
          street: "18 Tech Crest",
          city: branch.city || "Bangalore",
          state: branch.state || "Karnataka",
          postalCode: branch.postalCode || "560100",
          country: "India",
        },
        emergencyContact: {
          name: "Parent",
          relationship: "Father",
          phone: "+91 98765 00004",
        },
        timeline: [
          {
            id: `time-lead-${dIdx}`,
            title: `Appointed as ${rank4Desig}`,
            description: `Reporting directly to Department Head ${mgrName}.`,
            date: "2022-09-12",
            category: "joined",
          },
        ],
      };
      employees.push(leadEmp);

      // 4. Senior Specialist / Practitioner (Rank 3) reports to Team Lead
      const specId = `emp-spec-${sectorId}-${dIdx + 1}`;
      const specFirstName = FIRST_NAMES[(dIdx + 9) % FIRST_NAMES.length];
      const specLastName = LAST_NAMES[(dIdx + 10) % LAST_NAMES.length];
      const specEmp: Employee = {
        id: specId,
        employeeId: `${branch.branchCode.replace(/[^A-Z]/g, "") || "EMP"}-${2000 + dIdx * 10 + 4}`,
        firstName: specFirstName,
        lastName: specLastName,
        name: `${specFirstName} ${specLastName}`,
        email: `${specFirstName.toLowerCase()}.${specLastName.toLowerCase()}@${companyDomain}`,
        phone: `+91 98765 ${50000 + dIdx * 444}`,
        gender: "female",
        dateOfBirth: "1996-02-18",
        avatar: AVATARS[(dIdx + 3) % AVATARS.length],
        department: dept.name,
        departmentId: dept.id,
        designation: rank3Desig,
        role: "employee",
        managerId: leadId,
        managerName: leadEmp.name,
        employmentType: "full_time",
        status: "active",
        dateOfJoining: "2023-02-01",
        salary: 880000,
        companyId: company.id || "comp-default",
        companyName: company.companyName,
        branchId: branch.id,
        branchCompanyId: branch.branchCompanyId,
        branchName: branch.branchName,
        accessScope: "assigned_branch_only",
        userAccessEnabled: true,
        address: {
          street: "77 Orchid Woods",
          city: branch.city || "Bangalore",
          state: branch.state || "Karnataka",
          postalCode: branch.postalCode || "560100",
          country: "India",
        },
        emergencyContact: {
          name: "Emergency",
          relationship: "Mother",
          phone: "+91 98765 00005",
        },
        timeline: [
          {
            id: `time-spec-${dIdx}`,
            title: `Joined as ${rank3Desig}`,
            description: `Supervised by ${leadEmp.name} in ${dept.name}.`,
            date: "2023-02-01",
            category: "joined",
          },
        ],
      };
      employees.push(specEmp);

      // 5. Staff / Associate / Nurse / Machine Operator (Rank 2) reports to Senior Specialist
      const assocId = `emp-assoc-${sectorId}-${dIdx + 1}`;
      const assocFirstName = FIRST_NAMES[(dIdx + 11) % FIRST_NAMES.length];
      const assocLastName = LAST_NAMES[(dIdx + 12) % LAST_NAMES.length];
      const assocEmp: Employee = {
        id: assocId,
        employeeId: `${branch.branchCode.replace(/[^A-Z]/g, "") || "EMP"}-${2000 + dIdx * 10 + 5}`,
        firstName: assocFirstName,
        lastName: assocLastName,
        name: `${assocFirstName} ${assocLastName}`,
        email: `${assocFirstName.toLowerCase()}.${assocLastName.toLowerCase()}@${companyDomain}`,
        phone: `+91 98765 ${60000 + dIdx * 555}`,
        gender: "male",
        dateOfBirth: "1998-08-25",
        avatar: AVATARS[(dIdx + 5) % AVATARS.length],
        department: dept.name,
        departmentId: dept.id,
        designation: rank2Desig,
        role: "employee",
        managerId: specId,
        managerName: specEmp.name,
        employmentType: "full_time",
        status: "active",
        dateOfJoining: "2023-08-10",
        salary: 540000,
        companyId: company.id || "comp-default",
        companyName: company.companyName,
        branchId: branch.id,
        branchCompanyId: branch.branchCompanyId,
        branchName: branch.branchName,
        accessScope: "assigned_branch_only",
        userAccessEnabled: true,
        address: {
          street: "12 Palm Meadows",
          city: branch.city || "Bangalore",
          state: branch.state || "Karnataka",
          postalCode: branch.postalCode || "560100",
          country: "India",
        },
        emergencyContact: {
          name: "Parent",
          relationship: "Father",
          phone: "+91 98765 00006",
        },
        timeline: [
          {
            id: `time-assoc-${dIdx}`,
            title: `Assigned as ${rank2Desig}`,
            description: `Operational post in ${dept.name} under ${specEmp.name}.`,
            date: "2023-08-10",
            category: "joined",
          },
        ],
      };
      employees.push(assocEmp);

      // 6. Intern / Ward Boy / Apprentice / Trainee (Rank 1) reports to Associate
      const traineeId = `emp-trainee-${sectorId}-${dIdx + 1}`;
      const trFirstName = FIRST_NAMES[(dIdx + 13) % FIRST_NAMES.length];
      const trLastName = LAST_NAMES[(dIdx + 14) % LAST_NAMES.length];
      const traineeEmp: Employee = {
        id: traineeId,
        employeeId: `${branch.branchCode.replace(/[^A-Z]/g, "") || "EMP"}-${2000 + dIdx * 10 + 6}`,
        firstName: trFirstName,
        lastName: trLastName,
        name: `${trFirstName} ${trLastName}`,
        email: `${trFirstName.toLowerCase()}.${trLastName.toLowerCase()}@${companyDomain}`,
        phone: `+91 98765 ${70000 + dIdx * 666}`,
        gender: "male",
        dateOfBirth: "2001-03-14",
        avatar: AVATARS[(dIdx + 6) % AVATARS.length],
        department: dept.name,
        departmentId: dept.id,
        designation: rank1Desig,
        role: "employee",
        managerId: assocId,
        managerName: assocEmp.name,
        employmentType: "intern",
        status: "active",
        dateOfJoining: "2024-01-15",
        salary: 280000,
        companyId: company.id || "comp-default",
        companyName: company.companyName,
        branchId: branch.id,
        branchCompanyId: branch.branchCompanyId,
        branchName: branch.branchName,
        accessScope: "assigned_branch_only",
        userAccessEnabled: true,
        address: {
          street: "98 Green Avenue",
          city: branch.city || "Bangalore",
          state: branch.state || "Karnataka",
          postalCode: branch.postalCode || "560100",
          country: "India",
        },
        emergencyContact: {
          name: "Guardian",
          relationship: "Guardian",
          phone: "+91 98765 00007",
        },
        timeline: [
          {
            id: `time-tr-${dIdx}`,
            title: `Joined as ${rank1Desig}`,
            description: `Commenced foundational role under direct mentorship of ${assocEmp.name}.`,
            date: "2024-01-15",
            category: "joined",
          },
        ],
      };
      employees.push(traineeEmp);
    });

    // Save to persistent database tables
    const existingEmps = this.readFromStorage<Employee[]>(DB_EMPLOYEES_KEY, []);
    const existingDepts = this.readFromStorage<Department[]>(DB_DEPARTMENTS_KEY, []);

    const filteredEmps = existingEmps.filter((e) => e.companyId !== company.id);
    const filteredDepts = existingDepts.filter((d) => d.companyId !== company.id);

    const mergedEmps = [...filteredEmps, ...employees];
    const mergedDepts = [...filteredDepts, ...departments];

    this.writeToStorage(DB_DEPARTMENTS_KEY, mergedDepts);
    this.writeToStorage(DB_EMPLOYEES_KEY, mergedEmps);

    return { employees, departments };
  }

  // =========================================================================
  // EMPLOYEES CRUD
  // =========================================================================

  public getEmployees(params: EmployeeFilterParams = {}): Employee[] {
    const targetCompId =
      params.companyId ||
      (typeof window !== "undefined"
        ? (() => {
            try {
              const u = JSON.parse(localStorage.getItem("currentUser") || localStorage.getItem("user") || "{}");
              if (u.companyId) return u.companyId;
              const em = (u.email || "").toLowerCase();
              const matched = findSeededCompanyByDomainOrEmail(em);
              if (matched) return matched.id;
            } catch {}
            return "comp-it-01";
          })()
        : "comp-it-01");

    let list = this.readFromStorage<Employee[]>(DB_EMPLOYEES_KEY, []);

    // Ensure full hospital roster (437 personnel) or sector initialization
    if (targetCompId === "comp-hospital-01" || targetCompId.includes("hosp")) {
      const hospitalEmps = list.filter((e) => e.companyId === "comp-hospital-01");
      if (hospitalEmps.length < 437) {
        const hospitalRoster = generateHospitalRoster();
        const nonHospital = list.filter((e) => e.companyId !== "comp-hospital-01");
        list = [...nonHospital, ...hospitalRoster];
        this.writeToStorage(DB_EMPLOYEES_KEY, list);
        redisService.invalidatePattern("employees:*");
      }
    } else if (!list.some((e) => e.companyId === targetCompId)) {
      const comp = findSeededCompanyById(targetCompId) || findSeededCompanyByDomainOrEmail(targetCompId);
      if (comp) {
        this.initializeSectorDatabase(comp, comp.businessSector, false);
        list = this.readFromStorage<Employee[]>(DB_EMPLOYEES_KEY, []);
      }
    }

    // Filter strictly by target company
    list = list.filter((e) => (e.companyId || "comp-it-01") === targetCompId);

    // Filter by branch
    if (params.branchId && params.branchId !== "all") {
      list = list.filter((e) => e.branchId === params.branchId || e.branchCompanyId === params.branchId);
    }
    if (params.branchCompanyId) {
      list = list.filter((e) => e.branchCompanyId === params.branchCompanyId);
    }

    // Filter by department
    if (params.department && params.department !== "all") {
      list = list.filter((e) => e.department === params.department || e.departmentId === params.department);
    }

    // Filter by status
    if (params.status && params.status !== "all") {
      list = list.filter((e) => e.status === params.status);
    }

    // Filter by employment type
    if (params.employmentType && params.employmentType !== "all") {
      list = list.filter((e) => e.employmentType === params.employmentType);
    }

    // Search query
    if (params.search && params.search.trim()) {
      const q = params.search.toLowerCase().trim();
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.employeeId.toLowerCase().includes(q) ||
          e.email.toLowerCase().includes(q) ||
          e.designation.toLowerCase().includes(q)
      );
    }

    // Sorting
    if (params.sortBy) {
      const field = params.sortBy as keyof Employee;
      const order = params.sortOrder === "desc" ? -1 : 1;
      list.sort((a, b) => {
        const valA = a[field] ?? "";
        const valB = b[field] ?? "";
        if (typeof valA === "number" && typeof valB === "number") {
          return (valA - valB) * order;
        }
        return String(valA).localeCompare(String(valB)) * order;
      });
    }

    return list;
  }

  public getEmployeeById(id: string): Employee | undefined {
    const list = this.readFromStorage<Employee[]>(DB_EMPLOYEES_KEY, []);
    return list.find((e) => e.id === id || e.employeeId === id);
  }

  public findEmployeeByEmail(email: string): Employee | undefined {
    const cleanEmail = email.trim().toLowerCase();
    let list = this.readFromStorage<Employee[]>(DB_EMPLOYEES_KEY, []);

    // If belongs to a seeded company and company not yet in list, initialize it
    const seededComp = findSeededCompanyByDomainOrEmail(cleanEmail);
    if (seededComp && !list.some((e) => e.companyId === seededComp.id)) {
      this.initializeSectorDatabase(seededComp, seededComp.businessSector, false);
      list = this.readFromStorage<Employee[]>(DB_EMPLOYEES_KEY, []);
    }

    // If hospital email and hospital roster not yet seeded, seed it
    const isHospital =
      cleanEmail.includes("hospital") ||
      cleanEmail.includes("doctor") ||
      cleanEmail.includes("nurse") ||
      cleanEmail.includes("wardboy") ||
      cleanEmail.includes("cmo") ||
      cleanEmail.includes("surgeon") ||
      cleanEmail.includes("intensivist") ||
      cleanEmail.includes("rmo") ||
      cleanEmail.includes("medsupt") ||
      cleanEmail.includes("stock") ||
      cleanEmail.includes("staff");

    if (isHospital && !list.some((e) => e.companyId === "comp-hospital-01")) {
      const hospitalRoster = generateHospitalRoster();
      list = [...list, ...hospitalRoster];
      this.writeToStorage(DB_EMPLOYEES_KEY, list);
    }

    return list.find((e) => {
      const eMail = (e.email || "").toLowerCase();
      const lMail = ((e as { loginEmail?: string }).loginEmail || "").toLowerCase();
      return eMail === cleanEmail || lMail === cleanEmail;
    });
  }

  public saveEmployee(emp: Employee): Employee {
    const cleanEmp = sqlSanitizer.sanitizeObject(emp);
    const list = this.readFromStorage<Employee[]>(DB_EMPLOYEES_KEY, []);
    const idx = list.findIndex((e) => e.id === cleanEmp.id);
    if (idx >= 0) {
      list[idx] = cleanEmp;
    } else {
      list.unshift(cleanEmp);
    }
    this.writeToStorage(DB_EMPLOYEES_KEY, list);
    return cleanEmp;
  }

  public updateEmployee(id: string, partial: Partial<Employee>): Employee {
    const cleanPartial = sqlSanitizer.sanitizeObject(partial);
    const list = this.readFromStorage<Employee[]>(DB_EMPLOYEES_KEY, []);
    const idx = list.findIndex((e) => e.id === id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...cleanPartial };
      this.writeToStorage(DB_EMPLOYEES_KEY, list);
      return list[idx];
    }
    throw new Error(`Employee with ID ${id} not found in database.`);
  }

  public deleteEmployee(id: string): boolean {
    const list = this.readFromStorage<Employee[]>(DB_EMPLOYEES_KEY, []);
    const filtered = list.filter((e) => e.id !== id);
    this.writeToStorage(DB_EMPLOYEES_KEY, filtered);
    return true;
  }

  // =========================================================================
  // PROMOTION WORKFLOW
  // =========================================================================

  public promoteEmployee(dto: EmployeePromotionDTO): Employee {
    const safeDto = sqlSanitizer.sanitizeObject(dto);
    const list = this.readFromStorage<Employee[]>(DB_EMPLOYEES_KEY, []);
    const idx = list.findIndex((e) => e.id === safeDto.employeeId);
    if (idx < 0) {
      throw new Error(`Employee ${safeDto.employeeId} not found.`);
    }

    const currentEmp = list[idx];
    const oldDesig = currentEmp.designation;
    const oldSalary = currentEmp.salary;
    const oldDept = currentEmp.department;
    const hikePercentage =
      oldSalary > 0
        ? Math.round(((dto.newSalary - oldSalary) / oldSalary) * 1000) / 10
        : 0;

    // Timeline event
    const promotionEvent: EmployeeTimelineEvent = {
      id: `promo-${Date.now()}`,
      title: `Promoted to ${dto.newDesignation}`,
      description: `Advancement: ${oldDesig} ➔ ${dto.newDesignation}. Salary adjusted to ₹${dto.newSalary.toLocaleString("en-IN")} (${hikePercentage >= 0 ? "+" : ""}${hikePercentage}%). ${dto.reason || ""}`,
      date: dto.effectiveDate || new Date().toISOString().split("T")[0],
      category: "promotion",
    };

    const updatedTimeline = [promotionEvent, ...(currentEmp.timeline || [])];

    // Build audit record
    const promotionRecord: EmployeePromotionRecord = {
      id: `audit-promo-${Date.now()}`,
      employeeId: currentEmp.id,
      employeeName: currentEmp.name,
      oldDesignation: oldDesig,
      newDesignation: dto.newDesignation,
      oldDepartment: oldDept,
      newDepartment: dto.newDepartment || oldDept,
      oldSalary,
      newSalary: dto.newSalary,
      hikePercentage,
      oldManagerName: currentEmp.managerName,
      newManagerName: dto.newManagerName,
      effectiveDate: dto.effectiveDate,
      reason: dto.reason,
      promotedBy: dto.promotedBy || "Executive Leadership & HR",
      createdAt: Date.now(),
    };

    // Save audit log
    const promotions = this.readFromStorage<EmployeePromotionRecord[]>(DB_PROMOTIONS_KEY, []);
    promotions.unshift(promotionRecord);
    this.writeToStorage(DB_PROMOTIONS_KEY, promotions);

    // Update Employee
    list[idx] = {
      ...currentEmp,
      designation: dto.newDesignation,
      salary: dto.newSalary,
      department: dto.newDepartment || currentEmp.department,
      managerId: dto.newManagerId !== undefined ? dto.newManagerId : currentEmp.managerId,
      managerName: dto.newManagerName !== undefined ? dto.newManagerName : currentEmp.managerName,
      timeline: updatedTimeline,
    };

    this.writeToStorage(DB_EMPLOYEES_KEY, list);
    return list[idx];
  }

  public getPromotions(employeeId?: string): EmployeePromotionRecord[] {
    const records = this.readFromStorage<EmployeePromotionRecord[]>(DB_PROMOTIONS_KEY, []);
    if (employeeId) {
      return records.filter((r) => r.employeeId === employeeId);
    }
    return records;
  }

  // =========================================================================
  // MANAGER & SUPERVISOR ASSIGNMENT
  // =========================================================================

  public assignManager(employeeId: string, managerId: string | null, notes?: string): Employee {
    const list = this.readFromStorage<Employee[]>(DB_EMPLOYEES_KEY, []);
    const idx = list.findIndex((e) => e.id === employeeId);
    if (idx < 0) throw new Error("Employee not found");

    const emp = list[idx];
    let managerName: string | undefined;

    if (managerId && managerId !== "none") {
      const mgr = list.find((e) => e.id === managerId);
      if (mgr) {
        managerName = mgr.name;
      }
    }

    const reassignEvent: EmployeeTimelineEvent = {
      id: `reassign-${Date.now()}`,
      title: managerName ? `Reporting Reassigned to ${managerName}` : "Designated as Direct Branch Authority",
      description: managerName
        ? `Supervisor updated to ${managerName}. ${notes ? `Notes: ${notes}` : ""}`
        : `Reports directly to apex enterprise leadership. ${notes ? `Notes: ${notes}` : ""}`,
      date: new Date().toISOString().split("T")[0],
      category: "department_change",
    };

    list[idx] = {
      ...emp,
      managerId: managerId === "none" ? undefined : (managerId || undefined),
      managerName: managerId === "none" ? undefined : managerName,
      timeline: [reassignEvent, ...(emp.timeline || [])],
    };

    this.writeToStorage(DB_EMPLOYEES_KEY, list);
    return list[idx];
  }

  // =========================================================================
  // DEPARTMENTS CRUD
  // =========================================================================

  public getDepartments(companyId?: string): Department[] {
    const targetCompId =
      companyId ||
      (typeof window !== "undefined"
        ? (() => {
            try {
              const u = JSON.parse(localStorage.getItem("currentUser") || localStorage.getItem("user") || "{}");
              if (u.companyId) return u.companyId;
              const em = (u.email || "").toLowerCase();
              const matched = findSeededCompanyByDomainOrEmail(em);
              if (matched) return matched.id;
            } catch {}
            return "comp-it-01";
          })()
        : "comp-it-01");

    if (targetCompId === "comp-hospital-01") {
      return HOSPITAL_DEPARTMENTS;
    }

    let list = this.readFromStorage<Department[]>(DB_DEPARTMENTS_KEY, []);

    // If target company departments not yet in storage, initialize them
    if (!list.some((d) => d.companyId === targetCompId)) {
      const comp = findSeededCompanyById(targetCompId) || findSeededCompanyByDomainOrEmail(targetCompId);
      if (comp) {
        this.initializeSectorDatabase(comp, comp.businessSector, false);
        list = this.readFromStorage<Department[]>(DB_DEPARTMENTS_KEY, []);
      }
    }

    let modified = false;
    const sanitized = list.map((dept) => {
      let code = (dept.code || "").trim();
      if (code.includes("-REG-")) {
        code = code.split("-")[0].toUpperCase();
        modified = true;
      }
      return { ...dept, code };
    });
    if (modified) {
      this.writeToStorage(DB_DEPARTMENTS_KEY, sanitized);
    }
    return sanitized.filter((d) => (d.companyId || "comp-it-01") === targetCompId);
  }

  public saveDepartment(deptDto: CreateDepartmentDTO): Department {
    const safeDto = sqlSanitizer.sanitizeObject(deptDto);
    const list = this.readFromStorage<Department[]>(DB_DEPARTMENTS_KEY, []);
    const cleanCode = (safeDto.code || "").includes("-REG-")
      ? safeDto.code.split("-")[0].toUpperCase()
      : safeDto.code;

    const newDept: Department = {
      id: `dept-${Date.now()}`,
      name: safeDto.name,
      code: cleanCode,
      headId: safeDto.headId,
      headName: safeDto.headName,
      headDesignation: safeDto.headDesignation,
      hrPartnerId: safeDto.hrPartnerId,
      hrPartnerName: safeDto.hrPartnerName,
      hrPartnerEmail: safeDto.hrPartnerEmail,
      annualBudget: safeDto.annualBudget,
      location: safeDto.location,
      description: safeDto.description,
      employeeCount: 0,
      createdAt: new Date().toISOString().split("T")[0],
    };

    list.unshift(newDept);
    this.writeToStorage(DB_DEPARTMENTS_KEY, list);
    return newDept;
  }

  public updateDepartment(id: string, partial: Partial<CreateDepartmentDTO>): Department {
    const safePartial = sqlSanitizer.sanitizeObject(partial);
    const list = this.readFromStorage<Department[]>(DB_DEPARTMENTS_KEY, []);
    const idx = list.findIndex((d) => d.id === id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...safePartial };
      this.writeToStorage(DB_DEPARTMENTS_KEY, list);
      return list[idx];
    }
    throw new Error(`Department ${id} not found`);
  }

  public deleteDepartment(id: string): boolean {
    const list = this.readFromStorage<Department[]>(DB_DEPARTMENTS_KEY, []);
    const filtered = list.filter((d) => d.id !== id);
    this.writeToStorage(DB_DEPARTMENTS_KEY, filtered);
    return true;
  }

  // =========================================================================
  // SYSTEM METADATA & DROPDOWN TAXONOMY REPOSITORY
  // =========================================================================

  public getDropdownOptions(groupKey: string): DropdownOptionItem[] {
    const meta = this.readFromStorage<SystemMetadataDictionary>(
      DB_SYSTEM_METADATA_KEY,
      DEFAULT_SYSTEM_METADATA
    );
    const options = meta[groupKey] || DEFAULT_SYSTEM_METADATA[groupKey] || [];
    return options.filter((o) => o.active !== false);
  }

  public setDropdownOptions(groupKey: string, options: DropdownOptionItem[]): void {
    const meta = this.readFromStorage<SystemMetadataDictionary>(
      DB_SYSTEM_METADATA_KEY,
      DEFAULT_SYSTEM_METADATA
    );
    meta[groupKey] = options;
    this.writeToStorage(DB_SYSTEM_METADATA_KEY, meta);
    this.broadcastChange("metadata_updated", { groupKey, count: options.length });
  }

  public addDropdownOption(groupKey: string, option: DropdownOptionItem): void {
    const current = this.getDropdownOptions(groupKey);
    const exists = current.some((o) => o.id === option.id || o.value === option.value);
    if (!exists) {
      this.setDropdownOptions(groupKey, [...current, option]);
    }
  }

  public resetDropdownOptionsToDefaults(groupKey?: string): void {
    if (groupKey) {
      this.setDropdownOptions(groupKey, DEFAULT_SYSTEM_METADATA[groupKey] || []);
    } else {
      this.writeToStorage(DB_SYSTEM_METADATA_KEY, DEFAULT_SYSTEM_METADATA);
      this.broadcastChange("metadata_updated", { resetAll: true });
    }
  }

  // =========================================================================
  // ENTERPRISE ATTENDANCE & TIME-TRACKING DATABASE (REDIS-INTEGRATED)
  // =========================================================================

  public async getAttendanceRecords(params: {
    companyId?: string;
    branchCompanyId?: string;
    branchId?: string;
    date?: string;
    month?: string;
    department?: string;
    status?: string;
    search?: string;
    employeeId?: string;
  } = {}): Promise<AttendanceRecord[]> {
    const isHospital =
      params.companyId === "comp-hospital-01" ||
      (params.companyId && params.companyId.includes("hosp")) ||
      companyService.isCurrentSessionHospital();
    const compId = isHospital ? "comp-hospital-01" : (params.companyId || "comp-it-01");
    const targetDate = params.date || (params.employeeId || params.month ? undefined : "2026-11-26");
    const cacheKey = `attendance:logs:${compId}:${params.branchCompanyId || "all"}:${targetDate || "all"}:${params.month || "all"}:${params.department || "all"}:${params.status || "all"}:${params.employeeId || "all"}:${params.search || ""}`;

    // 1. Try Redis In-Memory Cache first
    const cached = await redisService.get<AttendanceRecord[]>(cacheKey);
    if (cached) {
      return cached;
    }

    // 2. Read from Database persistent store
    let records = this.readFromStorage<AttendanceRecord[]>(DB_ATTENDANCE_KEY, []);

    // Check if month records exist and cover workforce
    if (isHospital) {
      const novRecordsCount = records.filter((r) => {
        const rComp = r.companyId || (r.internalEmployeeId?.startsWith("HOSP-") || r.employeeId?.includes("hosp") ? "comp-hospital-01" : "comp-it-01");
        const rDate = typeof r.date === "string" ? r.date : new Date(Number(r.date)).toISOString().slice(0, 10);
        return rComp === "comp-hospital-01" && rDate.startsWith("2026-11");
      }).length;

      if (novRecordsCount < 1000) {
        const hospitalEmps = this.getEmployees({ companyId: "comp-hospital-01" });
        const rosterEmps = hospitalEmps.length >= 400 ? hospitalEmps : generateHospitalRoster();
        const monthRecords = generateMonthHospitalAttendanceRecords(rosterEmps, 2026, 11);

        // Merge avoiding duplicate IDs
        const existingIds = new Set(records.map((r) => r.id));
        const freshToAdd = monthRecords.filter((r) => !existingIds.has(r.id));
        records = [...freshToAdd, ...records];
        this.writeToStorage(DB_ATTENDANCE_KEY, records);
        redisService.invalidatePattern("attendance:*");
      }
    } else {
      // Non-hospital company (e.g. comp-it-01 / Dynamite Technologies, etc.)
      const compRecordsCount = records.filter((r) => {
        const rComp = r.companyId || (r.internalEmployeeId?.startsWith("HOSP-") || r.employeeId?.includes("hosp") ? "comp-hospital-01" : "comp-it-01");
        const rDate = typeof r.date === "string" ? r.date : new Date(Number(r.date)).toISOString().slice(0, 10);
        return rComp === compId && rDate.startsWith("2026-11");
      }).length;

      if (compRecordsCount < 100) {
        const compEmps = this.getEmployees({ companyId: compId });
        if (compEmps.length > 0) {
          const compMonthRecords = generateMonthCompanyAttendanceRecords(compEmps, compId, 2026, 11);
          const existingIds = new Set(records.map((r) => r.id));
          const freshToAdd = compMonthRecords.filter((r) => !existingIds.has(r.id));
          records = [...freshToAdd, ...records];
          this.writeToStorage(DB_ATTENDANCE_KEY, records);
          redisService.invalidatePattern("attendance:*");
        }
      }
    }

    // 3. Apply Multi-Parameter Filtering with Strict Company & Branch Isolation
    const filtered = records.filter((r) => {
      // Strict Company Isolation
      const rComp = r.companyId || (r.internalEmployeeId?.startsWith("HOSP-") || r.employeeId?.includes("hosp") ? "comp-hospital-01" : "comp-it-01");
      if (rComp !== compId) {
        return false;
      }

      // Strict Branch Isolation
      if (params.branchCompanyId && params.branchCompanyId !== "all") {
        if (r.branchCompanyId && r.branchCompanyId !== params.branchCompanyId) {
          return false;
        }
      }
      if (params.branchId && params.branchId !== "all") {
        if (r.branchId && r.branchId !== params.branchId && r.branchCompanyId !== params.branchId) {
          return false;
        }
      }

      const rDate = typeof r.date === "string" ? r.date : new Date(Number(r.date)).toISOString().slice(0, 10);
      if (params.date && rDate !== params.date) {
        return false;
      }
      if (params.month && !rDate.startsWith(params.month)) {
        return false;
      }
      if (params.department && params.department !== "all") {
        if (r.department !== params.department && r.departmentId !== params.department) {
          return false;
        }
      }
      if (params.status && params.status !== "all") {
        if (r.status !== params.status) {
          return false;
        }
      }
      if (params.employeeId && params.employeeId !== "all") {
        if (r.employeeId !== params.employeeId && r.internalEmployeeId !== params.employeeId) {
          return false;
        }
      }
      if (params.search && params.search.trim()) {
        const q = params.search.toLowerCase().trim();
        const nameMatch = (r.employeeName || "").toLowerCase().includes(q);
        const idMatch = (r.internalEmployeeId || r.employeeId || "").toLowerCase().includes(q);
        const deptMatch = (r.department || "").toLowerCase().includes(q);
        const desigMatch = (r.designation || "").toLowerCase().includes(q);
        if (!nameMatch && !idMatch && !deptMatch && !desigMatch) {
          return false;
        }
      }
      return true;
    });

    // 4. Save to Redis Cache (5-minute TTL)
    await redisService.set(cacheKey, filtered, 300);

    return filtered;
  }

  public async getAttendanceRecordsCursor(
    params: {
      date?: string;
      month?: string;
      department?: string;
      status?: string;
      search?: string;
      employeeId?: string;
      companyId?: string;
      branchCompanyId?: string;
      limit?: number;
      after?: string | null;
      before?: string | null;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
    } = {}
  ): Promise<CursorPaginatedResult<AttendanceRecord>> {
    const records = await this.getAttendanceRecords(params);
    return cursorPagination.paginate(records, {
      limit: params.limit || 10,
      after: params.after,
      before: params.before,
      sortBy: params.sortBy || "date",
      sortOrder: params.sortOrder || "desc",
    });
  }

  public async getAttendanceStats(companyId?: string, branchCompanyId?: string): Promise<AttendanceStats> {
    const isHospital = companyId
      ? (companyId === "comp-hospital-01" || companyId.includes("hosp"))
      : companyService.isCurrentSessionHospital();
    const compId = companyId || (isHospital ? "comp-hospital-01" : "comp-it-01");
    const targetBranch = branchCompanyId && branchCompanyId !== "all" ? branchCompanyId : undefined;
    const cacheKey = `attendance:stats:${compId}:${targetBranch || "all"}`;

    const cached = await redisService.get<AttendanceStats>(cacheKey);
    if (cached) {
      return cached;
    }

    const todayStr = "2026-11-26";
    const dailyRecords = await this.getAttendanceRecords({
      companyId: compId,
      branchCompanyId: targetBranch,
      date: todayStr,
    });

    const compEmployees = this.getEmployees({
      companyId: compId,
      branchCompanyId: targetBranch,
    });

    const total = compEmployees.length > 0 ? compEmployees.length : (dailyRecords.length > 0 ? dailyRecords.length : (isHospital ? 437 : 49));
    const rawPresent = dailyRecords.filter((r) => r.status === "present" || r.status === "wfh").length;
    // Strictly cap present to total to ensure active counts never leak or exceed company headcount
    const present = Math.min(rawPresent, total);
    const late = Math.min(dailyRecords.filter((r) => r.status === "late").length, Math.max(0, total - present));
    const onLeave = Math.min(dailyRecords.filter((r) => r.status === "on_leave").length, total);
    const absent = Math.min(dailyRecords.filter((r) => r.status === "absent").length, total);

    // Department Compliance Ratios
    const deptMap: Record<string, { total: number; present: number; late: number; onLeave: number }> = {};
    dailyRecords.forEach((r) => {
      const dName = r.department || "General";
      if (!deptMap[dName]) {
        deptMap[dName] = { total: 0, present: 0, late: 0, onLeave: 0 };
      }
      deptMap[dName].total++;
      if (r.status === "present" || r.status === "wfh") deptMap[dName].present++;
      else if (r.status === "late") {
        deptMap[dName].present++;
        deptMap[dName].late++;
      } else if (r.status === "on_leave") deptMap[dName].onLeave++;
    });

    const departmentRatios = Object.entries(deptMap).map(([departmentName, data]) => ({
      departmentId: departmentName.toLowerCase().replace(/[^a-z0-9]/g, "-"),
      departmentName,
      total: data.total,
      present: data.present,
      late: data.late,
      onLeave: data.onLeave,
      ratio: data.total > 0 ? Number(((data.present / data.total) * 100).toFixed(1)) : 100,
    }));

    const attendanceRate = total > 0 ? Number((((present + late) / total) * 100).toFixed(1)) : (isHospital ? 93.8 : 91.8);
    const punctualityScore = (present + late) > 0 ? Number(((present / (present + late)) * 100).toFixed(1)) : 98.4;

    const stats: AttendanceStats = {
      totalEmployees: total,
      presentToday: present > 0 ? present : (isHospital ? 395 : Math.max(1, Math.min(total, Math.round(total * 0.91)))),
      lateToday: late,
      absentToday: absent,
      onLeaveToday: onLeave,
      attendanceRate,
      punctualityScore,
      avgWorkingHours: 8.5,
      departmentRatios: departmentRatios.length > 0 ? departmentRatios : (isHospital ? [
        { departmentId: "dept-ecc", departmentName: "Emergency & Critical Care", total: 35, present: 33, late: 1, onLeave: 1, ratio: 94.3 },
        { departmentId: "dept-icu", departmentName: "Intensive Care Unit (ICU)", total: 32, present: 30, late: 0, onLeave: 2, ratio: 93.8 },
        { departmentId: "dept-surg", departmentName: "Surgery & Anesthesia", total: 40, present: 37, late: 1, onLeave: 2, ratio: 92.5 },
        { departmentId: "dept-nurs", departmentName: "Nursing Administration", total: 120, present: 112, late: 2, onLeave: 6, ratio: 93.3 },
        { departmentId: "dept-card", departmentName: "Cardiology & Cath Lab", total: 25, present: 24, late: 0, onLeave: 1, ratio: 96.0 },
      ] : [
        { departmentId: "dept-eng", departmentName: "Engineering & Architecture", total: 25, present: 23, late: 1, onLeave: 1, ratio: 92.0 },
        { departmentId: "dept-plat", departmentName: "Platform & Cloud Systems", total: 12, present: 11, late: 1, onLeave: 0, ratio: 91.7 },
        { departmentId: "dept-qa", departmentName: "QA & Reliability", total: 8, present: 7, late: 0, onLeave: 1, ratio: 87.5 },
        { departmentId: "dept-sec", departmentName: "Security & SecOps", total: 4, present: 4, late: 0, onLeave: 0, ratio: 100 },
      ]),
    };

    await redisService.set(cacheKey, stats, 300);
    return stats;
  }

  public async punchIn(
    employeeId: string,
    employeeName: string,
    department: string,
    workMode: string = "WFO",
    location: string = "Metropolitan Super-Specialty Hospital & Trauma Center"
  ): Promise<AttendanceRecord> {
    const todayStr = new Date().toISOString().slice(0, 10);
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const records = this.readFromStorage<AttendanceRecord[]>(DB_ATTENDANCE_KEY, []);
    const existingIdx = records.findIndex(
      (r) => (r.employeeId === employeeId || r.internalEmployeeId === employeeId) && r.date === todayStr
    );

    let updatedRecord: AttendanceRecord;

    if (existingIdx !== -1) {
      records[existingIdx] = {
        ...records[existingIdx],
        checkIn: now.getTime(),
        checkInFormatted: timeStr,
        status: "present",
        workMode,
        notes: `Authenticated via ${location}`,
      };
      updatedRecord = records[existingIdx];
    } else {
      updatedRecord = {
        id: `att-rec-${employeeId}-${todayStr}`,
        employeeId,
        internalEmployeeId: employeeId,
        employeeName,
        department,
        date: todayStr,
        dateFormatted: todayStr,
        checkIn: now.getTime(),
        checkInFormatted: timeStr,
        checkOut: null,
        checkOutFormatted: "Active Shift",
        workingHours: 0,
        workingHoursFormatted: "0.0 hrs",
        status: "present",
        workMode,
        notes: `Authenticated via ${location}`,
        ipAddress: "192.168.10.101",
      };
      records.unshift(updatedRecord);
    }

    // 1. Write to database table
    this.writeToStorage(DB_ATTENDANCE_KEY, records);

    // 2. Write active punch state into Redis
    await redisService.set(
      `attendance:active:${employeeId}`,
      {
        isCheckedIn: true,
        punchTime: timeStr,
        workLocation: location,
        timestamp: now.getTime(),
      },
      86400
    );

    // 3. Invalidate Redis query cache
    await redisService.invalidatePattern("attendance:*");

    this.broadcastChange("attendance_punch_in", updatedRecord);
    return updatedRecord;
  }

  public async punchOut(
    employeeId: string,
    recordId?: string
  ): Promise<AttendanceRecord> {
    const todayStr = new Date().toISOString().slice(0, 10);
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const records = this.readFromStorage<AttendanceRecord[]>(DB_ATTENDANCE_KEY, []);
    const idx = records.findIndex((r) => {
      if (recordId && r.id === recordId) return true;
      return (r.employeeId === employeeId || r.internalEmployeeId === employeeId) && r.date === todayStr;
    });

    let updated: AttendanceRecord;
    if (idx !== -1) {
      const checkInEpoch = Number(records[idx].checkIn) || (now.getTime() - 8.5 * 3600000);
      const hours = Math.max(0.5, Number(((now.getTime() - checkInEpoch) / 3600000).toFixed(1)));
      const overtimeHours = hours > 8 ? Number((hours - 8).toFixed(1)) : 0;
      records[idx] = {
        ...records[idx],
        checkOut: now.getTime(),
        checkOutFormatted: timeStr,
        workingHours: hours,
        workingHoursFormatted: `${hours} hrs`,
        overtimeHours,
        overtimeStatus: overtimeHours > 0 ? "approved" : "none",
        overtimePayEstimate: overtimeHours > 0 ? Math.round(overtimeHours * 500) : 0,
      };
      updated = records[idx];
    } else {
      const hours = 8.5;
      const overtimeHours = 0.5;
      updated = {
        id: recordId || `att-rec-${employeeId}-${todayStr}`,
        employeeId,
        internalEmployeeId: employeeId,
        employeeName: "Employee",
        department: "Clinical Operations",
        date: todayStr,
        dateFormatted: todayStr,
        checkIn: now.getTime() - 8.5 * 3600000,
        checkInFormatted: "09:00 AM",
        checkOut: now.getTime(),
        checkOutFormatted: timeStr,
        workingHours: hours,
        workingHoursFormatted: `${hours} hrs`,
        overtimeHours,
        overtimeStatus: "approved",
        overtimePayEstimate: 250,
        status: "present",
      };
      records.unshift(updated);
    }

    // 1. Write to database table
    this.writeToStorage(DB_ATTENDANCE_KEY, records);

    // 2. Remove active punch in Redis
    await redisService.del(`attendance:active:${employeeId}`);

    // 3. Invalidate Redis attendance queries
    await redisService.invalidatePattern("attendance:*");

    this.broadcastChange("attendance_punch_out", updated);
    return updated;
  }

  public async getActivePunchState(employeeId: string): Promise<{
    isCheckedIn: boolean;
    punchTime?: string;
    workLocation?: string;
  } | null> {
    return redisService.get<{
      isCheckedIn: boolean;
      punchTime?: string;
      workLocation?: string;
    }>(`attendance:active:${employeeId}`);
  }

  public updateAttendanceRecord(recordId: string, updates: Partial<AttendanceRecord>): AttendanceRecord | null {
    const records = this.readFromStorage<AttendanceRecord[]>(DB_ATTENDANCE_KEY, []);
    const idx = records.findIndex((r) => r.id === recordId);
    if (idx !== -1) {
      records[idx] = { ...records[idx], ...updates };
      this.writeToStorage(DB_ATTENDANCE_KEY, records);
      redisService.invalidatePattern("attendance:*");
      this.broadcastChange("attendance_record_updated", records[idx]);
      return records[idx];
    }
    return null;
  }

  public getShiftDefinitions(_companyId?: string): ShiftDefinition[] {
    const defs = this.readFromStorage<ShiftDefinition[]>(DB_SHIFT_DEFS_KEY, []);
    if (defs.length > 0) return defs;
    this.writeToStorage(DB_SHIFT_DEFS_KEY, HOSPITAL_SHIFT_DEFINITIONS);
    return HOSPITAL_SHIFT_DEFINITIONS;
  }

  public getShiftRoster(_companyId?: string): ShiftSchedule[] {
    const roster = this.readFromStorage<ShiftSchedule[]>(DB_SHIFTS_KEY, []);
    if (roster.length > 0) return roster;
    this.writeToStorage(DB_SHIFTS_KEY, SEEDED_HOSPITAL_SHIFTS);
    return SEEDED_HOSPITAL_SHIFTS;
  }

  public assignShift(schedule: Omit<ShiftSchedule, "id">): ShiftSchedule {
    const roster = this.getShiftRoster();
    const existingIdx = roster.findIndex((s) => s.employeeId === schedule.employeeId);
    const newSchedule: ShiftSchedule = {
      ...schedule,
      id: `SCH-HOSP-${Math.floor(100 + Math.random() * 900)}`,
    };
    if (existingIdx !== -1) {
      roster[existingIdx] = newSchedule;
    } else {
      roster.push(newSchedule);
    }
    this.writeToStorage(DB_SHIFTS_KEY, roster);
    redisService.invalidatePattern("attendance:*");
    this.broadcastChange("shift_roster_updated", newSchedule);
    return newSchedule;
  }

  public getRegularizations(_companyId?: string): AttendanceRegularizationRequest[] {
    const reqs = this.readFromStorage<AttendanceRegularizationRequest[]>(DB_REGULARIZATIONS_KEY, []);
    if (reqs.length > 0) return reqs;
    this.writeToStorage(DB_REGULARIZATIONS_KEY, SEEDED_HOSPITAL_REGULARIZATIONS);
    return SEEDED_HOSPITAL_REGULARIZATIONS;
  }

  public submitRegularization(
    request: Omit<AttendanceRegularizationRequest, "id" | "status" | "createdAt">
  ): AttendanceRegularizationRequest {
    const list = this.getRegularizations();
    const newReq: AttendanceRegularizationRequest = {
      ...request,
      id: `REG-HOSP-${Math.floor(100 + Math.random() * 900)}`,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    list.unshift(newReq);
    this.writeToStorage(DB_REGULARIZATIONS_KEY, list);
    redisService.invalidatePattern("attendance:*");
    this.broadcastChange("regularization_submitted", newReq);
    return newReq;
  }

  public approveRegularization(id: string, reviewerName: string = "Super Admin"): boolean {
    const list = this.getRegularizations();
    const idx = list.findIndex((r) => r.id === id);
    if (idx !== -1) {
      list[idx].status = "approved";
      list[idx].reviewedBy = reviewerName;
      list[idx].reviewedAt = new Date().toISOString();
      this.writeToStorage(DB_REGULARIZATIONS_KEY, list);
      redisService.invalidatePattern("attendance:*");
      this.broadcastChange("regularization_approved", list[idx]);
      return true;
    }
    return false;
  }

  public rejectRegularization(id: string, reviewerName: string = "Super Admin"): boolean {
    const list = this.getRegularizations();
    const idx = list.findIndex((r) => r.id === id);
    if (idx !== -1) {
      list[idx].status = "rejected";
      list[idx].reviewedBy = reviewerName;
      list[idx].reviewedAt = new Date().toISOString();
      this.writeToStorage(DB_REGULARIZATIONS_KEY, list);
      redisService.invalidatePattern("attendance:*");
      this.broadcastChange("regularization_rejected", list[idx]);
      return true;
    }
    return false;
  }

  public getOvertimeRecords(_companyId?: string): OvertimeRecord[] {
    const list = this.readFromStorage<OvertimeRecord[]>(DB_OVERTIME_KEY, []);
    if (list.length > 0) return list;
    this.writeToStorage(DB_OVERTIME_KEY, SEEDED_HOSPITAL_OVERTIME);
    return SEEDED_HOSPITAL_OVERTIME;
  }

  public approveOvertime(id: string, approverName: string = "Super Admin"): boolean {
    const list = this.getOvertimeRecords();
    const idx = list.findIndex((r) => r.id === id);
    if (idx !== -1) {
      list[idx].status = "approved";
      list[idx].approvedBy = approverName;
      this.writeToStorage(DB_OVERTIME_KEY, list);
      redisService.invalidatePattern("attendance:*");
      this.broadcastChange("overtime_approved", list[idx]);
      return true;
    }
    return false;
  }

  public getBiometricTerminals(_companyId?: string): BiometricTerminal[] {
    const list = this.readFromStorage<BiometricTerminal[]>(DB_TERMINALS_KEY, []);
    if (list.length > 0) return list;
    this.writeToStorage(DB_TERMINALS_KEY, SEEDED_HOSPITAL_TERMINALS);
    return SEEDED_HOSPITAL_TERMINALS;
  }

  public syncBiometricTerminal(id: string): BiometricTerminal | null {
    const list = this.getBiometricTerminals();
    const idx = list.findIndex((t) => t.id === id);
    if (idx !== -1) {
      list[idx].lastSyncAt = new Date().toISOString();
      list[idx].todayPunchesCount += Math.floor(10 + Math.random() * 20);
      list[idx].status = "online";
      this.writeToStorage(DB_TERMINALS_KEY, list);
      redisService.invalidatePattern("attendance:*");
      this.broadcastChange("terminal_synced", list[idx]);
      return list[idx];
    }
    return null;
  }

  // =========================================================================
  // ENTERPRISE BROADCASTS & ALERTS DATABASE (REDIS-INTEGRATED)
  // =========================================================================

  public async getBroadcasts(companyId?: string): Promise<BroadcastMessage[]> {
    const compId = companyId || "comp-hospital-01";
    const cacheKey = `broadcasts:${compId}`;
    const cached = await redisService.get<BroadcastMessage[]>(cacheKey);
    if (cached && cached.length > 0) return cached;

    let list = this.readFromStorage<BroadcastMessage[]>(DB_BROADCASTS_KEY, []);
    const isHospital = compId === "comp-hospital-01" || compId.includes("hosp");

    if (list.length === 0 || !list.some((b) => isHospital ? b.id.includes("hosp") : !b.id.includes("hosp"))) {
      const seeded = isHospital ? INITIAL_HOSPITAL_BROADCASTS : INITIAL_TECH_BROADCASTS;
      const existingIds = new Set(list.map((b) => b.id));
      const freshToAdd = seeded.filter((b) => !existingIds.has(b.id));
      list = [...freshToAdd, ...list];
      this.writeToStorage(DB_BROADCASTS_KEY, list);
    }

    const filtered = isHospital ? list.filter((b) => b.id.includes("hosp")) : list;
    await redisService.set(cacheKey, filtered, 300);
    return filtered;
  }

  public async saveBroadcast(bc: BroadcastMessage): Promise<BroadcastMessage> {
    const list = this.readFromStorage<BroadcastMessage[]>(DB_BROADCASTS_KEY, []);
    const existingIdx = list.findIndex((b) => b.id === bc.id);
    if (existingIdx !== -1) {
      list[existingIdx] = bc;
    } else {
      list.unshift(bc);
    }
    this.writeToStorage(DB_BROADCASTS_KEY, list);
    await redisService.invalidatePattern("broadcasts:*");
    this.broadcastChange("broadcast_created", bc);
    return bc;
  }

  public async acknowledgeBroadcast(
    broadcastId: string,
    employeeId: string,
    notes: string = "Signed via Enterprise Portal"
  ): Promise<boolean> {
    const list = this.readFromStorage<BroadcastMessage[]>(DB_BROADCASTS_KEY, []);
    const target = list.find((b) => b.id === broadcastId);
    if (target) {
      target.totalAcknowledged = (target.totalAcknowledged || 0) + 1;
      this.writeToStorage(DB_BROADCASTS_KEY, list);

      // Record in persistent audit table
      const audits = this.readFromStorage<BroadcastRecipientAudit[]>(DB_BROADCAST_AUDITS_KEY, []);
      audits.push({
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        broadcastId,
        employeeId,
        employeeName: "Verified Healthcare Personnel",
        employeeEmail: "staff@dynamitehospital.com",
        department: "Clinical Administration",
        designation: "Staff Member",
        branch: "Metropolitan Super-Specialty Hospital & Trauma Center",
        channelsDelivered: ["in_app"],
        deliveredAt: new Date(Date.now() - 3600000).toISOString(),
        readAt: new Date(Date.now() - 1800000).toISOString(),
        acknowledgedAt: new Date().toISOString(),
        status: "acknowledged",
        notes,
      });
      this.writeToStorage(DB_BROADCAST_AUDITS_KEY, audits);

      await redisService.invalidatePattern("broadcasts:*");
      this.broadcastChange("broadcast_acknowledged", { broadcastId, employeeId });
      return true;
    }
    return false;
  }

  public async addBroadcastComment(broadcastId: string, comment: BroadcastComment): Promise<boolean> {
    const list = this.readFromStorage<BroadcastMessage[]>(DB_BROADCASTS_KEY, []);
    const target = list.find((b) => b.id === broadcastId);
    if (target) {
      if (!target.comments) target.comments = [];
      target.comments.push(comment);
      this.writeToStorage(DB_BROADCASTS_KEY, list);
      await redisService.invalidatePattern("broadcasts:*");
      this.broadcastChange("broadcast_comment_added", { broadcastId, comment });
      return true;
    }
    return false;
  }

  public getBroadcastAudits(_companyId?: string): BroadcastRecipientAudit[] {
    const list = this.readFromStorage<BroadcastRecipientAudit[]>(DB_BROADCAST_AUDITS_KEY, []);
    if (list.length > 0) return list;
    this.writeToStorage(DB_BROADCAST_AUDITS_KEY, SEEDED_HOSPITAL_AUDITS);
    return SEEDED_HOSPITAL_AUDITS;
  }

  // =========================================================================
  // ENTERPRISE ASSETS & EQUIPMENT LIFECYCLE DATABASE (REDIS-INTEGRATED)
  // =========================================================================

  public async getAssets(companyId?: string, industry?: string): Promise<AssetItem[]> {
    const compId = companyId || "comp-hospital-01";
    const targetIndustry = industry || (compId === "comp-hospital-01" ? "healthcare" : "technology");
    const cacheKey = `assets:${compId}:${targetIndustry}`;
    const cached = await redisService.get<AssetItem[]>(cacheKey);
    if (cached && cached.length > 0) return cached;

    let list = this.readFromStorage<AssetItem[]>(DB_ASSETS_KEY, []);
    const isHospital = compId === "comp-hospital-01" || compId.includes("hosp");

    const hasHospitalAssets = list.some((a) => a.companyId === "comp-hospital-01" || a.industryType === "healthcare");
    if (!hasHospitalAssets || list.length === 0) {
      const existingIds = new Set(list.map((a) => a.id));
      const freshToAdd = INITIAL_MULTI_INDUSTRY_ASSETS.filter((a) => !existingIds.has(a.id));
      list = [...freshToAdd, ...list];
      this.writeToStorage(DB_ASSETS_KEY, list);
    }

    let filtered = list;
    if (isHospital) {
      filtered = list.filter((a) => a.companyId === "comp-hospital-01" || a.industryType === "healthcare");
    } else if (industry && industry !== "all") {
      filtered = list.filter((a) => a.industryType === industry);
    }

    await redisService.set(cacheKey, filtered, 300);
    return filtered;
  }

  public async saveAsset(asset: AssetItem): Promise<AssetItem> {
    const list = this.readFromStorage<AssetItem[]>(DB_ASSETS_KEY, []);
    const idx = list.findIndex((a) => a.id === asset.id);
    if (idx !== -1) {
      list[idx] = asset;
    } else {
      list.unshift(asset);
    }
    this.writeToStorage(DB_ASSETS_KEY, list);
    await redisService.invalidatePattern("assets:*");
    this.broadcastChange("asset_saved", asset);
    return asset;
  }

  public async updateAsset(id: string, updates: Partial<AssetItem>): Promise<AssetItem | null> {
    const list = this.readFromStorage<AssetItem[]>(DB_ASSETS_KEY, []);
    const idx = list.findIndex((a) => a.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates };
      this.writeToStorage(DB_ASSETS_KEY, list);
      await redisService.invalidatePattern("assets:*");
      this.broadcastChange("asset_updated", list[idx]);
      return list[idx];
    }
    return null;
  }

  public async allocateAsset(
    id: string,
    empId: string,
    empName: string,
    dept?: string,
    email?: string,
    avatar?: string
  ): Promise<boolean> {
    const list = this.readFromStorage<AssetItem[]>(DB_ASSETS_KEY, []);
    const idx = list.findIndex((a) => a.id === id);
    if (idx !== -1) {
      list[idx].status = "allocated";
      list[idx].assignedToEmployeeId = empId;
      list[idx].assignedToEmployeeName = empName;
      list[idx].assignedToDepartment = dept || list[idx].assignedToDepartment;
      list[idx].assignedToEmail = email || list[idx].assignedToEmail;
      list[idx].assignedToAvatar = avatar || list[idx].assignedToAvatar;
      list[idx].assignedDate = new Date().toISOString().split("T")[0];
      this.writeToStorage(DB_ASSETS_KEY, list);
      await redisService.invalidatePattern("assets:*");
      this.broadcastChange("asset_allocated", list[idx]);
      return true;
    }
    return false;
  }

  public async returnAsset(
    id: string,
    options: {
      condition: AssetCondition;
      destinationStatus: AssetStatus;
      notes?: string;
    }
  ): Promise<boolean> {
    const list = this.readFromStorage<AssetItem[]>(DB_ASSETS_KEY, []);
    const idx = list.findIndex((a) => a.id === id);
    if (idx !== -1) {
      const target = list[idx];
      target.status = options.destinationStatus || "available";
      target.condition = options.condition || "Good";
      target.returnDate = new Date().toISOString().split("T")[0];
      target.returnCondition = options.condition || "Good";
      target.returnNotes = options.notes || "Standard equipment check-in inspection completed.";
      target.assignedToEmployeeId = undefined;
      target.assignedToEmployeeName = undefined;
      target.assignedToDepartment = undefined;
      target.assignedToEmail = undefined;
      target.assignedDate = undefined;
      this.writeToStorage(DB_ASSETS_KEY, list);
      await redisService.invalidatePattern("assets:*");
      this.broadcastChange("asset_returned", target);
      return true;
    }
    return false;
  }
}

export const appDatabase = EnterpriseAppDatabase.getInstance();
