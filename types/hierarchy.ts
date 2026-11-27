import { Employee } from "./employee";
import { getSectorHierarchyLabels } from "@/data/businessSectors";

export type HierarchyRoleBand =
  | "executive" // CTO, VP, Director, Medical Director, Chancellor
  | "manager"   // Engineering Manager, Medical Superintendent, Dean, Production Manager
  | "team_lead" // Senior Team Lead, Lead Surgeon, Professor, Shift In-Charge
  | "sde_2"     // SDE 2, Specialist Doctor, Senior Lecturer, Senior Machinist
  | "sde_1"     // SDE 1, Staff Nurse, Teacher, Machine Operator
  | "intern";   // Intern, Trainee, Apprentice, Teaching Assistant

export interface HierarchyBreakdownMetrics {
  managersCount: number;
  teamLeadsCount: number;
  sde2Count: number;
  sde1Count: number;
  internsCount: number;
  totalDescendants: number;
}

export interface HierarchyNode {
  employee: Employee;
  roleBand: HierarchyRoleBand;
  directReports: HierarchyNode[];
  metrics: HierarchyBreakdownMetrics;
}

export interface AssignManagerDTO {
  employeeId: string;
  managerId: string | null;
  notes?: string;
}

/**
 * Classifies an employee's designation or system role into enterprise hierarchy bands
 * with multi-sector awareness (Healthcare, Education, Manufacturing, Banking, IT, etc.)
 */
export function classifyHierarchyBand(
  designation?: string,
  role?: string,
  sector?: string
): HierarchyRoleBand {
  const d = (designation || "").toLowerCase();
  const r = (role || "").toLowerCase();

  // Tier 6: Interns, Trainees, Apprentices, Assistants
  if (
    d.includes("intern") ||
    d.includes("trainee") ||
    d.includes("apprentice") ||
    d.includes("fellow") ||
    d.includes("teaching assistant") ||
    d.includes("junior resident")
  ) {
    return "intern";
  }

  // Tier 1: Executives, C-Suite, Directorate, Chancellors
  if (
    d.includes("chief") ||
    d.includes("cmo") ||
    d.includes("cto") ||
    d.includes("ceo") ||
    d.includes("cfo") ||
    d.includes("coo") ||
    d.includes("vp") ||
    d.includes("vice president") ||
    d.includes("director") ||
    d.includes("managing director") ||
    d.includes("chancellor") ||
    d.includes("principal / director") ||
    d.includes("plant head") ||
    r === "super_admin"
  ) {
    return "executive";
  }

  // Tier 2: Managers, Superintendents, Deans, HODs
  if (
    d.includes("manager") ||
    d.includes("superintendent") ||
    d.includes("dean") ||
    d.includes("hod") ||
    d.includes("head of") ||
    d.includes("controller of") ||
    d.includes("lead ui") ||
    r === "manager" ||
    r === "department_head"
  ) {
    return "manager";
  }

  // Tier 3: Team Leads, Principal Architects, Lead Surgeons, Lead Professors, Supervisors
  if (
    d.includes("team lead") ||
    d.includes("tech lead") ||
    d.includes("architect") ||
    d.includes("principal") ||
    d.includes("professor") ||
    d.includes("consultant") ||
    d.includes("surgeon") ||
    d.includes("shift in-charge") ||
    d.includes("shift supervisor") ||
    d.includes("site engineer")
  ) {
    return "team_lead";
  }

  // Tier 4: Senior Specialists, SDE 2, Resident Doctors, Senior Lecturers, Senior Machinists
  if (
    d.includes("sde 2") ||
    d.includes("sde-2") ||
    d.includes("sde ii") ||
    d.includes("senior") ||
    d.includes("devops") ||
    d.includes("cloud") ||
    d.includes("specialist") ||
    d.includes("doctor") ||
    d.includes("physician") ||
    d.includes("lecturer") ||
    d.includes("analyst") ||
    d.includes("programmer") ||
    d.includes("radiologist") ||
    d.includes("pathologist")
  ) {
    return "sde_2";
  }

  // Tier 5: SDE 1, Staff Nurses, Teachers, Machine Operators, Associates, Tellers
  if (
    d.includes("sde 1") ||
    d.includes("sde-1") ||
    d.includes("sde i") ||
    d.includes("junior") ||
    d.includes("associate") ||
    d.includes("nurse") ||
    d.includes("technician") ||
    d.includes("operator") ||
    d.includes("teller") ||
    d.includes("cashier") ||
    d.includes("teacher") ||
    d.includes("instructor") ||
    d.includes("developer") ||
    d.includes("qa engineer")
  ) {
    return "sde_1";
  }

  // Fallback heuristics
  if (r === "super_admin") return "executive";
  if (r === "admin" || r === "manager" || r === "hr_manager") return "manager";

  return "sde_1";
}

export interface RoleBandConfig {
  label: string;
  badgeClass: string;
  borderClass: string;
  bgClass: string;
  textClass: string;
}

export const ROLE_BAND_CONFIGS: Record<HierarchyRoleBand, RoleBandConfig> = {
  executive: {
    label: "Executive / Director",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-900/60",
    borderClass: "border-rose-500",
    bgClass: "bg-rose-500",
    textClass: "text-rose-600 dark:text-rose-400",
  },
  manager: {
    label: "Manager",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-900/60",
    borderClass: "border-purple-500",
    bgClass: "bg-purple-500",
    textClass: "text-purple-600 dark:text-purple-400",
  },
  team_lead: {
    label: "Senior Team Lead",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-900/60",
    borderClass: "border-indigo-500",
    bgClass: "bg-indigo-500",
    textClass: "text-indigo-600 dark:text-indigo-400",
  },
  sde_2: {
    label: "SDE 2 (Senior)",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/60",
    borderClass: "border-blue-500",
    bgClass: "bg-blue-500",
    textClass: "text-blue-600 dark:text-blue-400",
  },
  sde_1: {
    label: "SDE 1 (Mid)",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/60",
    borderClass: "border-emerald-500",
    bgClass: "bg-emerald-500",
    textClass: "text-emerald-600 dark:text-emerald-400",
  },
  intern: {
    label: "Intern / Trainee",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/60",
    borderClass: "border-amber-500",
    bgClass: "bg-amber-500",
    textClass: "text-amber-600 dark:text-amber-400",
  },
};

/**
 * Returns dynamic role band configurations with labels tailored to the active business sector
 */
export function getDynamicRoleBandConfigs(sector?: string): Record<HierarchyRoleBand, RoleBandConfig> {
  const labels = getSectorHierarchyLabels(sector);
  return {
    executive: {
      ...ROLE_BAND_CONFIGS.executive,
      label: labels.executiveLabel,
    },
    manager: {
      ...ROLE_BAND_CONFIGS.manager,
      label: labels.managerLabel,
    },
    team_lead: {
      ...ROLE_BAND_CONFIGS.team_lead,
      label: labels.leadLabel,
    },
    sde_2: {
      ...ROLE_BAND_CONFIGS.sde_2,
      label: labels.specialistLabel,
    },
    sde_1: {
      ...ROLE_BAND_CONFIGS.sde_1,
      label: labels.associateLabel,
    },
    intern: {
      ...ROLE_BAND_CONFIGS.intern,
      label: labels.traineeLabel,
    },
  };
}

export const ROLE_BAND_RANKS: Record<HierarchyRoleBand, number> = {
  executive: 6,
  manager: 5,
  team_lead: 4,
  sde_2: 3,
  sde_1: 2,
  intern: 1,
};

export function getHierarchyRank(
  designation?: string,
  role?: string,
  sector?: string
): number {
  const band = classifyHierarchyBand(designation, role, sector);
  return ROLE_BAND_RANKS[band] || 2;
}

