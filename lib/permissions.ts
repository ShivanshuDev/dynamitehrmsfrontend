export interface RoleAccessUser {
  id?: string;
  role?: string;
  name?: string;
  email?: string;
  designation?: string;
  companyId?: string;
  branchId?: string;
  branchCompanyId?: string;
  branchName?: string;
  accessScope?: "all_branches" | "assigned_branch_only";
}

/**
 * Checks if the user can access all branches data (Super Admin only).
 */
export function canAccessAllBranches(user?: RoleAccessUser | null): boolean {
  if (!user) return false;
  return isSuperAdmin(user) || user.accessScope === "all_branches";
}

/**
 * Gets the branch isolation scope for a user.
 * If user is Super Admin, isGlobal is true.
 * If user is Branch Admin/HR/Manager/Employee, isGlobal is false and branchId is returned.
 */
export function getUserBranchScope(user?: RoleAccessUser | null): {
  isGlobal: boolean;
  branchId?: string;
  branchCompanyId?: string;
  branchName?: string;
} {
  if (!user) {
    return { isGlobal: false };
  }
  if (canAccessAllBranches(user)) {
    return { isGlobal: true };
  }
  return {
    isGlobal: false,
    branchId: user.branchId,
    branchCompanyId: user.branchCompanyId,
    branchName: user.branchName,
  };
}

/**
 * Checks if a user is attempting to transfer himself/herself.
 * Strict enterprise rule: Self-transfers on any post are prohibited.
 */
export function isSelfTransfer(
  user?: RoleAccessUser | null,
  employee?: { id?: string; employeeId?: string; email?: string } | null
): boolean {
  if (!user || !employee) return false;
  if (user.id && employee.id && user.id === employee.id) return true;
  if (user.email && employee.email && user.email.toLowerCase() === employee.email.toLowerCase()) return true;
  return false;
}

/**
 * Checks if the user has authority to initiate an employee branch transfer request.
 * - Prohibits self-transfers on any post.
 * - Prohibits regular employee role.
 * - Allowed for Super Admin (global) and Branch Admin/HR (for employees in their branch).
 */
export function canInitiateTransfer(
  user?: RoleAccessUser | null,
  employee?: { id?: string; employeeId?: string; email?: string; branchId?: string; branchCompanyId?: string } | null
): boolean {
  if (!user) return false;
  if (employee && isSelfTransfer(user, employee)) return false;

  const role = (user.role || "").toLowerCase();
  if (role === "employee") return false;

  if (isSuperAdmin(user)) return true;

  if (role === "admin" || role === "hr_manager") {
    if (!employee) return true;
    return (
      user.branchId === employee.branchId ||
      user.branchCompanyId === employee.branchCompanyId
    );
  }

  return false;
}

/** Backward compatibility alias */
export function canTransferEmployee(
  user?: RoleAccessUser | null,
  employee?: { id?: string; employeeId?: string; email?: string; branchId?: string; branchCompanyId?: string } | null
): boolean {
  return canInitiateTransfer(user, employee);
}

/**
 * Checks if the user has authority to review and approve/deny an incoming branch transfer request.
 * - Super Admin can review any request across the company.
 * - Destination Branch (Branch B) Admin or HR Manager can review requests targeted to their branch.
 */
export function canReviewTransfer(
  user?: RoleAccessUser | null,
  request?: { toBranchId: string; toBranchCompanyId?: string } | null
): boolean {
  if (!user || !request) return false;
  if (isSuperAdmin(user)) return true;

  const role = (user.role || "").toLowerCase();
  if (role === "admin" || role === "hr_manager") {
    return (
      user.branchId === request.toBranchId ||
      user.branchCompanyId === request.toBranchCompanyId
    );
  }

  return false;
}

/**
 * Checks if the user has authority to provide additional info for a transfer marked 'need_more_info'.
 * - Super Admin can respond.
 * - Source Branch (Branch A) Admin or HR Manager can respond.
 */
export function canProvideMoreInfo(
  user?: RoleAccessUser | null,
  request?: { fromBranchId: string; fromBranchCompanyId?: string; status: string } | null
): boolean {
  if (!user || !request) return false;
  if (request.status !== "need_more_info") return false;
  if (isSuperAdmin(user)) return true;

  const role = (user.role || "").toLowerCase();
  if (role === "admin" || role === "hr_manager") {
    return (
      user.branchId === request.fromBranchId ||
      user.branchCompanyId === request.fromBranchCompanyId
    );
  }

  return false;
}

/**
 * Checks if the user has authority to manage and assign reporting hierarchy (who works under whom).
 * Permitted for Super Admin, Admin, HR Manager, Manager, and Department Head.
 * Regular employees have view-only access.
 */
export function canManageHierarchy(user?: RoleAccessUser | null): boolean {
  if (!user) return false;
  const role = (user.role || "").toLowerCase();
  return (
    isSuperAdmin(user) ||
    role === "admin" ||
    role === "hr_manager" ||
    role === "manager" ||
    role === "department_head"
  );
}

/**
 * Checks if the user can view the organization hierarchy for a given branch.
 * Permitted for all employees within their assigned branch.
 * Super Admin has global visibility across all branches.
 */
export function canViewHierarchy(user?: RoleAccessUser | null, branchId?: string): boolean {
  if (!user) return false;
  if (canAccessAllBranches(user)) return true;
  if (!branchId) return true;
  return user.branchId === branchId;
}

export type PermissionModule =
  | "dashboard"
  | "employee"
  | "offer_letter"
  | "id_card"
  | "department"
  | "attendance"
  | "leave"
  | "payroll"
  | "reports"
  | "settings"
  | "assets"
  | "expenses"
  | "recruitment"
  | "performance"
  | "offboarding"
  | "helpdesk"
  | "chat"
  | "broadcast"
  | "tasks";

export type PermissionAction = "canView" | "canCreate" | "canEdit" | "canDelete";

export interface ModulePermission {
  module: PermissionModule;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export interface RoleConfigItem {
  role: string;
  name: string;
  description: string;
  permissions: ModulePermission[];
}

export interface EmployeeOverrideItem {
  employeeId: string;
  employeeEmail: string;
  employeeName: string;
  permissions: ModulePermission[];
}

export type PermissionScope = "global" | "branch" | "department" | "self";

export interface SubFeatureDefinition {
  id: string;
  name: string;
  description: string;
  module: PermissionModule;
  category: string;
  defaultRoles: string[];
  defaultScope: PermissionScope;
}

export interface DepartmentPermissionRule {
  id: string;
  departmentId: string;
  departmentName: string;
  scope: PermissionScope;
  allowedModules: PermissionModule[];
  allowedSubFeatures: string[];
}

export interface GranularEmployeeOverride {
  employeeId: string;
  employeeEmail: string;
  employeeName: string;
  department?: string;
  branchName?: string;
  customScope?: PermissionScope;
  grantedSubFeatures: string[];
  revokedSubFeatures: string[];
  notes?: string;
  updatedAt?: string;
}

/**
 * Checks if the user is the sole Super Admin of the company
 */
export function isSuperAdmin(user?: RoleAccessUser | null): boolean {
  if (!user) return false;
  const role = (user.role || "").toLowerCase();
  const desig = (user.designation || "").toLowerCase();
  const name = (user.name || "").toLowerCase();

  return (
    role === "super_admin" ||
    desig.includes("super admin") ||
    name.includes("super admin")
  );
}

/**
 * Checks if user has top-level authority to view and manage the Permissions Tab.
 * Allowed strictly for: Super Admin, Admin, CEO, Director.
 */
export function isTopLevelAuthority(user?: RoleAccessUser | null): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;

  const role = (user.role || "").toLowerCase();
  const desig = (user.designation || "").toLowerCase();
  const name = (user.name || "").toLowerCase();

  if (role === "admin") return true;

  const topLevelKeywords = ["ceo", "director", "managing director", "chairman", "board"];
  return topLevelKeywords.some((k) => desig.includes(k) || name.includes(k));
}

/**
 * Checks if the user has management or executive access.
 * Allowed for: Super Admin, Admin, Manager, HR, HR Manager, CEO, CTO, COO, Director, Board Members.
 * Disallowed for: Standard employees (SDE 1, SDE 2, Intern, etc.).
 */
export function hasManagementAccess(user?: RoleAccessUser | null): boolean {
  if (!user) return false;
  if (isSuperAdmin(user) || isTopLevelAuthority(user)) return true;

  const role = (user.role || "").toLowerCase();
  const desig = (user.designation || "").toLowerCase();

  // Roles that qualify
  if (["admin", "hr_manager", "department_head", "manager", "hr"].includes(role)) {
    return true;
  }

  // Designations that qualify
  const managementKeywords = [
    "manager",
    "lead",
    "head",
    "hr",
    "human resources",
    "cto",
    "ceo",
    "coo",
    "director",
    "vp",
    "president",
    "board",
    "partner",
  ];

  return managementKeywords.some((k) => desig.includes(k));
}

/**
 * Checks if user is authorized to view the Monthly Payroll card and Payroll module
 */
export function canAccessPayroll(user?: RoleAccessUser | null): boolean {
  return hasPermission(user, "payroll", "canView");
}

/**
 * Checks if user is authorized to access Reports & Analytics
 */
export function canAccessReports(user?: RoleAccessUser | null): boolean {
  return hasPermission(user, "reports", "canView");
}

/**
 * Checks if user is authorized to access System Settings
 */
export function canAccessSettings(user?: RoleAccessUser | null): boolean {
  return hasPermission(user, "settings", "canView");
}

/**
 * Default Master Permissions Matrix
 */
export const DEFAULT_PERMISSIONS_MATRIX: RoleConfigItem[] = [
  {
    role: "super_admin",
    name: "Super Administrator",
    description: "Absolute root governance, full CRUD across all entities and succession transfer rights.",
    permissions: [
      { module: "dashboard", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "employee", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "offer_letter", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "id_card", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "department", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "attendance", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "leave", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "payroll", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "reports", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "settings", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "assets", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "expenses", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "recruitment", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "performance", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "offboarding", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "helpdesk", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "chat", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "broadcast", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "tasks", canView: true, canCreate: true, canEdit: true, canDelete: true },
    ],
  },
  {
    role: "admin",
    name: "System Administrator",
    description: "Enterprise management, employee lifecycle governance, and administrative oversight.",
    permissions: [
      { module: "dashboard", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "employee", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "offer_letter", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "id_card", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "department", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "attendance", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "leave", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "payroll", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "reports", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "settings", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "assets", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "expenses", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "recruitment", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "performance", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "offboarding", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "helpdesk", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "chat", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "broadcast", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "tasks", canView: true, canCreate: true, canEdit: true, canDelete: true },
    ],
  },
  {
    role: "hr_manager",
    name: "HR Business Partner / Manager",
    description: "People operations, employee onboarding, attendance, leave approvals, and payroll processing.",
    permissions: [
      { module: "dashboard", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "employee", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "offer_letter", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "id_card", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "department", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "attendance", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "leave", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "payroll", canView: true, canCreate: true, canEdit: false, canDelete: false },
      { module: "reports", canView: true, canCreate: true, canEdit: false, canDelete: false },
      { module: "settings", canView: false, canCreate: false, canEdit: false, canDelete: false },
      { module: "assets", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "expenses", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "recruitment", canView: true, canCreate: true, canEdit: true, canDelete: true },
      { module: "performance", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "offboarding", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "helpdesk", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "chat", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "broadcast", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "tasks", canView: true, canCreate: true, canEdit: true, canDelete: true },
    ],
  },
  {
    role: "department_head",
    name: "Department Head / Manager",
    description: "Team management, operational department analytics, shift tracking, and leave authorizations.",
    permissions: [
      { module: "dashboard", canView: true, canCreate: false, canEdit: false, canDelete: false },
      { module: "employee", canView: true, canCreate: false, canEdit: false, canDelete: false },
      { module: "offer_letter", canView: true, canCreate: false, canEdit: false, canDelete: false },
      { module: "id_card", canView: true, canCreate: false, canEdit: false, canDelete: false },
      { module: "department", canView: true, canCreate: false, canEdit: false, canDelete: false },
      { module: "attendance", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "leave", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "payroll", canView: false, canCreate: false, canEdit: false, canDelete: false },
      { module: "reports", canView: true, canCreate: false, canEdit: false, canDelete: false },
      { module: "settings", canView: false, canCreate: false, canEdit: false, canDelete: false },
      { module: "assets", canView: true, canCreate: false, canEdit: false, canDelete: false },
      { module: "expenses", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "recruitment", canView: true, canCreate: false, canEdit: false, canDelete: false },
      { module: "performance", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "offboarding", canView: false, canCreate: false, canEdit: false, canDelete: false },
      { module: "helpdesk", canView: true, canCreate: true, canEdit: false, canDelete: false },
      { module: "chat", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "broadcast", canView: true, canCreate: true, canEdit: false, canDelete: false },
      { module: "tasks", canView: true, canCreate: true, canEdit: true, canDelete: true },
    ],
  },
  {
    role: "employee",
    name: "Standard Employee (Self-Service)",
    description: "Personal workplace self-service: attendance clock-in, personal leave requests, and individual profile.",
    permissions: [
      { module: "dashboard", canView: true, canCreate: false, canEdit: false, canDelete: false },
      { module: "employee", canView: false, canCreate: false, canEdit: false, canDelete: false },
      { module: "offer_letter", canView: false, canCreate: false, canEdit: false, canDelete: false },
      { module: "id_card", canView: true, canCreate: false, canEdit: false, canDelete: false },
      { module: "department", canView: false, canCreate: false, canEdit: false, canDelete: false },
      { module: "attendance", canView: true, canCreate: true, canEdit: false, canDelete: false },
      { module: "leave", canView: true, canCreate: true, canEdit: false, canDelete: false },
      { module: "payroll", canView: false, canCreate: false, canEdit: false, canDelete: false },
      { module: "reports", canView: false, canCreate: false, canEdit: false, canDelete: false },
      { module: "settings", canView: false, canCreate: false, canEdit: false, canDelete: false },
      { module: "assets", canView: false, canCreate: false, canEdit: false, canDelete: false },
      { module: "expenses", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "recruitment", canView: true, canCreate: false, canEdit: false, canDelete: false },
      { module: "performance", canView: true, canCreate: true, canEdit: false, canDelete: false },
      { module: "offboarding", canView: false, canCreate: false, canEdit: false, canDelete: false },
      { module: "helpdesk", canView: true, canCreate: true, canEdit: false, canDelete: false },
      { module: "chat", canView: true, canCreate: true, canEdit: true, canDelete: false },
      { module: "broadcast", canView: true, canCreate: false, canEdit: false, canDelete: false },
      { module: "tasks", canView: true, canCreate: true, canEdit: true, canDelete: false },
    ],
  },
];

export const ALL_PERMISSION_MODULES: PermissionModule[] = [
  "dashboard",
  "employee",
  "offer_letter",
  "id_card",
  "department",
  "attendance",
  "leave",
  "payroll",
  "reports",
  "settings",
  "assets",
  "expenses",
  "recruitment",
  "performance",
  "offboarding",
  "helpdesk",
  "chat",
  "broadcast",
  "tasks",
];

/**
 * Resolves the effective permission matrix for a user, taking into account:
 * 1. Super Admin exemption (full access to everything)
 * 2. Employee specific overrides from localStorage or backend
 * 3. Role-based permissions matrix from localStorage or DEFAULT_PERMISSIONS_MATRIX
 */
export function getEffectivePermissions(
  user?: RoleAccessUser | null
): Record<PermissionModule, ModulePermission> {
  const result = {} as Record<PermissionModule, ModulePermission>;

  if (!user) {
    ALL_PERMISSION_MODULES.forEach((m) => {
      result[m] = { module: m, canView: false, canCreate: false, canEdit: false, canDelete: false };
    });
    return result;
  }

  // Super Admin has unrestricted access to all modules and actions
  if (isSuperAdmin(user)) {
    ALL_PERMISSION_MODULES.forEach((m) => {
      result[m] = { module: m, canView: true, canCreate: true, canEdit: true, canDelete: true };
    });
    return result;
  }

  // Check for employee-specific override in localStorage
  if (typeof window !== "undefined") {
    try {
      const storedOverrides = localStorage.getItem("hrms_employee_overrides");
      if (storedOverrides) {
        const overrides: EmployeeOverrideItem[] = JSON.parse(storedOverrides);
        const match = overrides.find(
          (o) =>
            (user.id && o.employeeId === user.id) ||
            (user.email && o.employeeEmail?.toLowerCase() === user.email.toLowerCase())
        );
        if (match && match.permissions && Array.isArray(match.permissions)) {
          match.permissions.forEach((p) => {
            result[p.module] = p;
          });
          ALL_PERMISSION_MODULES.forEach((m) => {
            if (!result[m]) {
              result[m] = { module: m, canView: false, canCreate: false, canEdit: false, canDelete: false };
            }
          });
          return result;
        }
      }
    } catch {}
  }

  // Look up user role
  const userRole = (user.role || "employee").toLowerCase();

  // Try to load cached role configs from localStorage
  let matrix = DEFAULT_PERMISSIONS_MATRIX;
  if (typeof window !== "undefined") {
    try {
      const storedRoles = localStorage.getItem("hrms_role_permissions");
      if (storedRoles) {
        matrix = JSON.parse(storedRoles);
      }
    } catch {}
  }

  const roleConfig =
    matrix.find((r) => r.role.toLowerCase() === userRole) ||
    matrix.find((r) => r.role === "employee") ||
    DEFAULT_PERMISSIONS_MATRIX[4];

  if (roleConfig && roleConfig.permissions) {
    roleConfig.permissions.forEach((p) => {
      result[p.module] = p;
    });
  }

  // Ensure every module is populated - fallback to default matrix if role config in cache is missing newer modules
  const defaultRoleConfig =
    DEFAULT_PERMISSIONS_MATRIX.find((r) => r.role.toLowerCase() === userRole) ||
    DEFAULT_PERMISSIONS_MATRIX.find((r) => r.role === "employee") ||
    DEFAULT_PERMISSIONS_MATRIX[4];

  ALL_PERMISSION_MODULES.forEach((m) => {
    if (!result[m]) {
      const fallbackPerm = defaultRoleConfig?.permissions?.find((p) => p.module === m);
      result[m] = fallbackPerm
        ? { ...fallbackPerm }
        : { module: m, canView: false, canCreate: false, canEdit: false, canDelete: false };
    }
  });

  return result;
}

/**
 * Checks if the user has permission to perform a specific action on a module
 */
export function hasPermission(
  user: RoleAccessUser | null | undefined,
  module: PermissionModule,
  action: PermissionAction = "canView"
): boolean {
  if (!user) return false;
  if (isSuperAdmin(user)) return true;

  // Settings & Permissions tab top-level protection
  if (module === "settings" && action === "canView") {
    return isTopLevelAuthority(user);
  }

  const perms = getEffectivePermissions(user);
  return Boolean(perms[module]?.[action]);
}

/**
 * Maps a URL pathname to its corresponding PermissionModule
 */
export function getModuleFromPath(pathname: string): PermissionModule | null {
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) return "dashboard";
  if (pathname === "/employee" || pathname.startsWith("/employee/")) return "employee";
  if (pathname === "/department" || pathname.startsWith("/department/")) return "department";
  if (pathname === "/id-cards" || pathname.startsWith("/id-cards/")) return "id_card";
  if (pathname === "/assets" || pathname.startsWith("/assets/")) return "assets";
  if (pathname === "/attendance" || pathname.startsWith("/attendance/")) return "attendance";
  if (pathname === "/leave" || pathname.startsWith("/leave/")) return "leave";
  if (pathname === "/payroll" || pathname.startsWith("/payroll/")) return "payroll";
  if (pathname === "/expenses" || pathname.startsWith("/expenses/")) return "expenses";
  if (pathname === "/recruitment" || pathname.startsWith("/recruitment/")) return "recruitment";
  if (pathname === "/performance" || pathname.startsWith("/performance/")) return "performance";
  if (pathname === "/offboarding" || pathname.startsWith("/offboarding/")) return "offboarding";
  if (pathname === "/reports" || pathname.startsWith("/reports/")) return "reports";
  if (pathname === "/helpdesk" || pathname.startsWith("/helpdesk/")) return "helpdesk";
  if (pathname === "/chat" || pathname.startsWith("/chat/")) return "chat";
  if (pathname === "/broadcast" || pathname.startsWith("/broadcast/")) return "broadcast";
  if (pathname === "/tasks" || pathname.startsWith("/tasks/")) return "tasks";
  if (pathname === "/settings" || pathname.startsWith("/settings/")) return "settings";
  if (pathname === "/permissions" || pathname.startsWith("/permissions/")) return "settings";
  return null;
}

/**
 * Universal Sub-Feature Definitions across all 16 System Modules
 */
export const SUB_FEATURE_DEFINITIONS: SubFeatureDefinition[] = [
  // --- Employee Directory & Lifecycle ---
  {
    id: "emp_dir",
    name: "Employee Directory & Records",
    description: "Search, filter, and inspect workforce employee profiles across departments",
    module: "employee",
    category: "Workforce",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "branch",
  },
  {
    id: "emp_onboard",
    name: "Onboard & Register New Employee",
    description: "Register new staff with statutory, branch, and 50-sector business classifications",
    module: "employee",
    category: "Lifecycle",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "emp_edit",
    name: "Profile & Contract Modification",
    description: "Edit compensation, personal details, contact info, and statutory compliance data",
    module: "employee",
    category: "Lifecycle",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "emp_transfer",
    name: "Inter-Branch Transfer Initiation & Review",
    description: "Initiate branch transfer dossiers, approve incoming staff, and re-route payroll",
    module: "employee",
    category: "Mobility",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "emp_hierarchy",
    name: "Hierarchy Promotion & Manager Assignment",
    description: "Promote role bands (Specialist to Lead) and reassign team reporting managers",
    module: "employee",
    category: "Governance",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "emp_passwords",
    name: "Credential Provisioning & Password Reset",
    description: "Set initial employee login passwords and perform emergency credential resets",
    module: "employee",
    category: "Security",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "emp_offboard",
    name: "Deactivation, Termination & Resignation",
    description: "Change employee status to resigned, terminated, on-hold, or disabled",
    module: "employee",
    category: "Lifecycle",
    defaultRoles: ["super_admin", "admin"],
    defaultScope: "branch",
  },

  // --- Assets & Equipment Management ---
  {
    id: "ast_fleet",
    name: "Equipment Fleet Registry",
    description: "View equipment catalog, serial tags, physical custody, and warranty runway",
    module: "assets",
    category: "Inventory",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "branch",
  },
  {
    id: "ast_procure",
    name: "Procure & Catalog Equipment",
    description: "Register new enterprise hardware, diagnostic scanners, or factory machinery",
    module: "assets",
    category: "Procurement",
    defaultRoles: ["super_admin", "admin"],
    defaultScope: "branch",
  },
  {
    id: "ast_barcode",
    name: "Thermal Barcode & PDF Tag Label Printing",
    description: "Print authentic 3.5\"x2\" Code 39 barcode stickers and download thermal label PDFs",
    module: "assets",
    category: "Tagging",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "ast_request",
    name: "Submit Asset Requisitions",
    description: "Submit requisitions for workstations, lab equipment, or tools with justification",
    module: "assets",
    category: "Requisitions",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "self",
  },
  {
    id: "ast_approve_l1",
    name: "Manager Level 1 Requisition Authorization",
    description: "Review, approve, or decline employee asset requests at reporting manager level",
    module: "assets",
    category: "Requisitions",
    defaultRoles: ["super_admin", "admin", "department_head", "manager"],
    defaultScope: "department",
  },
  {
    id: "ast_approve_l2",
    name: "Admin Level 2 Final Authorization",
    description: "Grant Level 2 final approval for branch inventory allocation and procurement",
    module: "assets",
    category: "Requisitions",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "ast_fulfill",
    name: "Dispatch & Physical Handover Allocation",
    description: "Select available asset from branch vault, assign serial tag, and complete handover",
    module: "assets",
    category: "Fulfillment",
    defaultRoles: ["super_admin", "admin"],
    defaultScope: "branch",
  },
  {
    id: "ast_categories",
    name: "Universal 50-Sector Category Registry",
    description: "Switch active industry preset and register custom multi-sector equipment classes",
    module: "assets",
    category: "Registry",
    defaultRoles: ["super_admin", "admin"],
    defaultScope: "global",
  },

  // --- Physical Identity, Gate Pass & Visitor Badges ---
  {
    id: "id_card_view",
    name: "View ID Badges & Passes",
    description: "Browse workforce credentials, contractor badges, and visitor entry passes",
    module: "id_card",
    category: "Identity",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "self",
  },
  {
    id: "id_card_generate",
    name: "Generate & Print Vector Badges",
    description: "Render dual-sided CR-80 RFID badges and download printable batch sheets",
    module: "id_card",
    category: "Identity",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "id_card_template",
    name: "Badge Template & Brand Customization",
    description: "Configure corporate badge layouts, QR barcodes, and color palettes",
    module: "id_card",
    category: "Branding",
    defaultRoles: ["super_admin", "admin"],
    defaultScope: "global",
  },
  {
    id: "gatepass_issue",
    name: "Issue Material & Personnel Gate Pass",
    description: "Generate returnable/non-returnable material gate passes and employee early departure vouchers",
    module: "id_card",
    category: "Security",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "self",
  },
  {
    id: "gatepass_approve",
    name: "Gate Pass Review & Security Clearance",
    description: "Endorse material dispatch requests and record guard post outward/inward timestamps",
    module: "id_card",
    category: "Security",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "branch",
  },
  {
    id: "visitor_pass",
    name: "Visitor Reception & Guest Badging (VMS)",
    description: "Issue 3x4\" clip-on visitor badges with host linkage, NDAs, and guest Wi-Fi access",
    module: "id_card",
    category: "Reception",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "branch",
  },
  {
    id: "card_blacklist",
    name: "Turnstile Access & Lost Card Kill-Switch",
    description: "Manage facility turnstile security zones and instantly blacklist lost/stolen RFID cards",
    module: "id_card",
    category: "Security",
    defaultRoles: ["super_admin", "admin"],
    defaultScope: "global",
  },

  // --- Attendance & Shifts ---
  {
    id: "att_clock",
    name: "Daily Web Clock-In / Out & Break Timer",
    description: "Punch in and out daily with geolocation timestamp, work mode selection, and break tracking",
    module: "attendance",
    category: "Operations",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "self",
  },
  {
    id: "att_override",
    name: "Biometric Sync & Manual Punch Override",
    description: "Correct check-in/out discrepancies, override punch records, and adjust workforce timestamps",
    module: "attendance",
    category: "Administration",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "att_shifts",
    name: "Shift Rostering & Schedule Allocation",
    description: "Assign shift rotations (Morning, General, Evening, Night) and manage department schedule rosters",
    module: "attendance",
    category: "Scheduling",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "department",
  },
  {
    id: "att_regularize",
    name: "Attendance Regularization & Missed Punch Approvals",
    description: "Submit and review attendance regularizations, missed punches, and on-duty travel claims",
    module: "attendance",
    category: "Operations",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "department",
  },
  {
    id: "att_overtime",
    name: "Overtime Tracking, Approvals & Payroll Sync",
    description: "Track extended working hours, endorse overtime multipliers (1.5x/2.0x), and sync to payroll",
    module: "attendance",
    category: "Administration",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "att_terminals",
    name: "Hardware Biometric Terminals Management",
    description: "Monitor physical IoT biometric terminal machines, RFID readers, and trigger hardware sync pulses",
    module: "attendance",
    category: "Infrastructure",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "att_export",
    name: "Export Timesheets & Executive PDF Reports",
    description: "Generate and download full enterprise attendance rosters, CSV timesheets, and signed PDF audit reports",
    module: "attendance",
    category: "Reporting",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "department",
  },

  // --- Leave & Time-Off ---
  {
    id: "leave_apply",
    name: "Apply for Time-Off",
    description: "Submit casual, sick, earned, or compensatory leave applications",
    module: "leave",
    category: "Self-Service",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "self",
  },
  {
    id: "leave_approve",
    name: "Leave Authorizations & Review",
    description: "Approve or decline employee leave applications with reviewer notes",
    module: "leave",
    category: "Management",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "department",
  },
  {
    id: "leave_view_all",
    name: "Organization Leave Roster & Ledger",
    description: "Inspect time-off records and historical leave applications across teams",
    module: "leave",
    category: "Management",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "department",
  },
  {
    id: "leave_calendar",
    name: "Out-of-Office Calendar & Collision Heatmap",
    description: "Inspect team absence schedules and collision bottlenecks to prevent understaffing",
    module: "leave",
    category: "Planning",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "department",
  },
  {
    id: "leave_compoff",
    name: "Compensatory Off (Comp-Off) Vault",
    description: "Log weekend or overtime shifts and claim compensatory leave credits",
    module: "leave",
    category: "Self-Service",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "self",
  },
  {
    id: "leave_encashment",
    name: "Leave Encashment & Carry-Forward",
    description: "Convert accumulated earned leave days into payroll cash settlements",
    module: "leave",
    category: "Self-Service",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "self",
  },
  {
    id: "leave_policy",
    name: "Statutory Leave Entitlements & Policies",
    description: "Configure statutory annual leave quotas, maternity leave, and holiday schedules",
    module: "leave",
    category: "Governance",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },

  // --- Payroll & Compensation ---
  {
    id: "pay_payslips",
    name: "Personal Salary Slips (PDF)",
    description: "View and download monthly earnings & deductions salary certificates (PDF)",
    module: "payroll",
    category: "Self-Service",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "self",
  },
  {
    id: "pay_ledger",
    name: "Company Disbursal Ledger",
    description: "Inspect gross salary, deductions (PF, ESI, TDS), and net bank transfers across employees",
    module: "payroll",
    category: "Accounting",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "pay_execute",
    name: "Execute Monthly Payroll Run",
    description: "Trigger monthly payroll calculation, finalize disbursals, and lock payment ledger",
    module: "payroll",
    category: "Execution",
    defaultRoles: ["super_admin", "admin"],
    defaultScope: "branch",
  },
  {
    id: "pay_statutory",
    name: "Statutory Compliance (EPFO ECR, ESIC, Form 16)",
    description: "Generate and download EPFO ECR 2.0 text file, ESIC returns, PT challans, and Form 16",
    module: "payroll",
    category: "Compliance",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "pay_ai_audit",
    name: "AI Pre-Disbursement Audit Guardian",
    description: "Inspect pre-flight fraud scores, duplicate bank accounts, and salary spike anomalies",
    module: "payroll",
    category: "Security",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "pay_bank_batch",
    name: "Corporate Bank Direct Disbursal Files",
    description: "Generate and authorize HDFC CMS, ICICI, SBI, and NACH payment batch files",
    module: "payroll",
    category: "Banking",
    defaultRoles: ["super_admin", "admin"],
    defaultScope: "branch",
  },
  {
    id: "pay_sandbox",
    name: "What-If Salary Sandbox & CTC Modeler",
    description: "Strategic appraisal increment modeling, bonus multipliers, and tax regime simulation",
    module: "payroll",
    category: "Finance",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "global",
  },
  {
    id: "pay_ewa",
    name: "Earned Wage Access & On-Demand Pay",
    description: "Access and draw on-demand micro-advances against accrued monthly earnings",
    module: "payroll",
    category: "Self-Service",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "self",
  },

  // --- Expense Claims & Reimbursements ---
  {
    id: "exp_submit",
    name: "Submit Personal Claims & Receipts",
    description: "Create employee travel, medical, hardware, or mileage expense claims with receipt OCR",
    module: "expenses",
    category: "Self-Service",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "self",
  },
  {
    id: "exp_review",
    name: "Manager & Finance Approvals Queue",
    description: "Audit merchant invoices, verify GST compliance, check policy collision flags, and approve/reject",
    module: "expenses",
    category: "Management",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "department",
  },
  {
    id: "exp_advances",
    name: "Corporate Travel Advances & Per-Diem Desk",
    description: "Request and approve pre-trip cash advances, calculate tier per-diems, and reconcile trip balance",
    module: "expenses",
    category: "Travel",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "self",
  },
  {
    id: "exp_corporate_cards",
    name: "Corporate Card Reconciliation & Auto-Match",
    description: "Monitor linked corporate credit card feeds, match statement line items to receipts, and flag disputes",
    module: "expenses",
    category: "Finance",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "exp_policy_config",
    name: "Spending Policies & Department Budgets",
    description: "Configure expense category limits, mandatory receipt caps, and track department budget burn rates",
    module: "expenses",
    category: "Governance",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "exp_settle",
    name: "Payroll Disbursal Sync & Settlement",
    description: "Push approved employee claims into active payroll cycle and mark bank reimbursements as paid",
    module: "expenses",
    category: "Finance",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "exp_view_all",
    name: "Organization Expense Audit & Reports",
    description: "Inspect full organization reimbursement ledger, financial analytics, and tax dossiers",
    module: "expenses",
    category: "Analytics",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "department",
  },

  // --- Recruitment & ATS Suite ---
  {
    id: "rec_jobs",
    name: "Job Openings & Requisition Hub",
    description: "Create corporate job postings, manage vacancy quotas, department budgets, and external career links",
    module: "recruitment",
    category: "Requisitions",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "rec_pipeline",
    name: "ATS Candidate Kanban & Stage Progression",
    description: "Screen incoming applications across 6 stages, parse resumes with AI, review matches, and advance candidates",
    module: "recruitment",
    category: "ATS Pipeline",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "department",
  },
  {
    id: "rec_interviews",
    name: "Interview Scheduling & Rubric Scorecards",
    description: "Coordinate technical/HR interview panels, generate virtual meeting links, and submit 8-metric scorecards",
    module: "recruitment",
    category: "Evaluations",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "department",
  },
  {
    id: "rec_offers",
    name: "Executive CTC Breakdown & PDF Offer Letters",
    description: "Structure executive compensation packages (CTC, Basic, HRA, PF) and issue 5-page vector PDF offer letters",
    module: "recruitment",
    category: "Offers & Onboarding",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "rec_referrals",
    name: "Employee Referral Portal & Bonus Ledger",
    description: "Self-service referral submissions, peer pipeline tracking, and bonus payout disbursement tracking",
    module: "recruitment",
    category: "Self-Service",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "self",
  },
  {
    id: "rec_talent_pool",
    name: "Passive Talent Pool & Sourced Pipeline",
    description: "Repository of pre-screened passive candidates, skill taxonomy tags, and 1-click requisition assignment",
    module: "recruitment",
    category: "Sourcing",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },

  // --- Reports & Deep Analytics ---
  {
    id: "rep_operational",
    name: "Operational Ledgers & Attendance Rosters",
    description: "Generate and review staff attendance sheets, late marks, shift rosters, and headcount",
    module: "reports",
    category: "Analytics",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "department",
  },
  {
    id: "rep_attendance",
    name: "Attendance Logs & Timesheets",
    description: "Review staff attendance sheets, late marks, and punctuality ratios",
    module: "reports",
    category: "Analytics",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "department",
  },
  {
    id: "rep_financial",
    name: "Department Payroll Costs & Overheads",
    description: "Analyze cross-departmental compensation, employer PF/ESI overheads, and budgets",
    module: "reports",
    category: "Analytics",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },
  {
    id: "rep_statutory",
    name: "Statutory Filings (EPF, ESI, Form 24Q, POSH)",
    description: "Generate and audit statutory tax filings, EPF ECR returns, Form 16, and POSH compliance",
    module: "reports",
    category: "Compliance",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "global",
  },
  {
    id: "rep_talent_analytics",
    name: "Predictive Talent & Attrition Analytics",
    description: "Monitor flight-risk employees, 9-box performance vs potential grid, and gender pay parity",
    module: "reports",
    category: "Analytics",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "global",
  },
  {
    id: "rep_custom_builder",
    name: "Custom Multi-Metric Report Query Builder",
    description: "Design custom cross-functional datasets, select columns, filter metrics, and build custom queries",
    module: "reports",
    category: "Analytics",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "global",
  },
  {
    id: "rep_scheduled",
    name: "Automated Report Subscriptions & Dispatches",
    description: "Manage automated recurring email dispatches, C-suite digests, and Kafka event streaming",
    module: "reports",
    category: "Governance",
    defaultRoles: ["super_admin", "admin"],
    defaultScope: "global",
  },
  {
    id: "rep_export",
    name: "Multi-Format Regulatory Data Exports & Dossiers",
    description: "Export full regulatory compliance datasets to Excel/CSV and print signed executive dossiers",
    module: "reports",
    category: "Compliance",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "branch",
  },

  // --- System Settings & Corporate Governance ---
  {
    id: "set_company",
    name: "Company Legal Profile & Statutory Data",
    description: "Manage registered company name, PAN, GST, Director/CEO names, and board members",
    module: "settings",
    category: "Corporate",
    defaultRoles: ["super_admin", "admin"],
    defaultScope: "global",
  },
  {
    id: "set_branches",
    name: "Multi-Location Branch Network",
    description: "Add, modify, and monitor corporate branches, regional hubs, and R&D facilities",
    module: "settings",
    category: "Corporate",
    defaultRoles: ["super_admin", "admin"],
    defaultScope: "global",
  },
  {
    id: "set_permissions",
    name: "RBAC & Granular Policy Governance",
    description: "Configure role templates, department rules, and individual employee delegations",
    module: "settings",
    category: "Governance",
    defaultRoles: ["super_admin", "admin"],
    defaultScope: "global",
  },
  {
    id: "set_super_admin",
    name: "Root Super Admin Succession Transfer",
    description: "Execute executive succession transfer of the sole Root Super Admin role",
    module: "settings",
    category: "Executive",
    defaultRoles: ["super_admin"],
    defaultScope: "global",
  },

  // --- Branch & Location Collaboration ---
  {
    id: "branch_chat_direct",
    name: "1-on-1 Direct Messaging",
    description: "Search colleagues by Employee ID, Name, or Email and initiate direct branch chats",
    module: "chat",
    category: "Collaboration",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "branch",
  },
  {
    id: "branch_chat_group",
    name: "Create & Manage Branch Groups",
    description: "Create branch team channels, add colleagues, and manage group discussions",
    module: "chat",
    category: "Collaboration",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "branch",
  },
  // Broadcasts, Alerts & Multi-Channel Announcements
  {
    id: "bc_compose",
    name: "Multi-Channel Broadcast Authoring",
    description: "Author, design, and schedule corporate announcements and priority broadcasts",
    module: "broadcast",
    category: "Authoring",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "department",
  },
  {
    id: "bc_inapp",
    name: "In-App Banners & Notification Alerts",
    description: "Broadcast sticky banners, popups, and bell notifications directly inside the web portal",
    module: "broadcast",
    category: "Delivery Channels",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "global",
  },
  {
    id: "bc_email",
    name: "Corporate Email Broadcasts",
    description: "Send formatted HTML newsletters and priority email blasts to staff",
    module: "broadcast",
    category: "Delivery Channels",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "global",
  },
  {
    id: "bc_push",
    name: "Mobile Push & Emergency SMS Gateways",
    description: "Dispatch urgent alerts to registered mobile apps and emergency SMS feeds",
    module: "broadcast",
    category: "Delivery Channels",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "global",
  },
  {
    id: "bc_ack",
    name: "Compliance Sign-off & Audit Tracking",
    description: "Require mandatory policy sign-offs, track employee read receipts, and send automated reminders",
    module: "broadcast",
    category: "Compliance & Audits",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "department",
  },
  {
    id: "bc_templates",
    name: "Announcement Template Management",
    description: "Create, edit, and organize corporate announcement and emergency alert presets",
    module: "broadcast",
    category: "Templates",
    defaultRoles: ["super_admin", "admin", "hr_manager"],
    defaultScope: "global",
  },
  // --- Task & Work Orchestration ---
  {
    id: "task_board",
    name: "Enterprise Task Board & Hierarchy Tree",
    description: "Browse recursive multi-tier task trees, Kanban sprint boards, and project timelines",
    module: "tasks",
    category: "Work Orchestration",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "branch",
  },
  {
    id: "task_create",
    name: "Task Creation, Sub-Tasks & Delegation",
    description: "Create root tasks, delegate cross-functional assignments, and add recursive sub-tasks",
    module: "tasks",
    category: "Work Orchestration",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "branch",
  },
  {
    id: "task_claim",
    name: "Pull & Self-Assign Unassigned Tasks",
    description: "Claim open pool tasks into personal sprint backlog with 1-click self-serve allocation",
    module: "tasks",
    category: "Self-Service",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "branch",
  },
  {
    id: "task_timetrack",
    name: "Billable Hours, Live Stopwatch & Payroll Sync",
    description: "Track live execution time, log billable hours, and sync overtime directly to payroll",
    module: "tasks",
    category: "Time & Finance",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
    defaultScope: "self",
  },
  {
    id: "task_review",
    name: "QA Sign-off & Verification Audit",
    description: "Review completed deliverables, approve acceptance criteria, and sign off task completion",
    module: "tasks",
    category: "Quality Assurance",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "department",
  },
  {
    id: "task_analytics",
    name: "Velocity, Milestone Burndown & OKR Linkage",
    description: "Inspect team work velocity, recursive completion rollup, and strategic OKR progress",
    module: "tasks",
    category: "Analytics & OKRs",
    defaultRoles: ["super_admin", "admin", "hr_manager", "department_head"],
    defaultScope: "branch",
  },
];

/**
 * Checks if a user has access to a specific sub-feature, considering:
 * 1. Super Admin exemption (always true)
 * 2. Individual Employee Overrides (grant/revoke)
 * 3. Department / Group Rules
 * 4. Role Templates
 */
export function hasSubFeatureAccess(
  user?: RoleAccessUser | null,
  subFeatureId?: string
): boolean {
  if (!user || !subFeatureId) return false;
  if (isSuperAdmin(user)) return true;

  // Check individual employee overrides in localStorage
  if (typeof window !== "undefined") {
    try {
      const storedGranular = localStorage.getItem("hrms_granular_employee_overrides");
      if (storedGranular) {
        const overrides: GranularEmployeeOverride[] = JSON.parse(storedGranular);
        const match = overrides.find(
          (o) =>
            (user.id && o.employeeId === user.id) ||
            (user.email && o.employeeEmail?.toLowerCase() === user.email.toLowerCase())
        );
        if (match) {
          if (match.revokedSubFeatures?.includes(subFeatureId)) return false;
          if (match.grantedSubFeatures?.includes(subFeatureId)) return true;
        }
      }
    } catch {}
  }

  // Check customized role sub-features if stored in localStorage
  if (typeof window !== "undefined") {
    try {
      const storedRoleSubFeatures = localStorage.getItem("hrms_role_sub_features");
      if (storedRoleSubFeatures) {
        const roleMap: Record<string, string[]> = JSON.parse(storedRoleSubFeatures);
        const userRole = (user.role || "employee").toLowerCase();
        if (roleMap[userRole]) {
          return roleMap[userRole].includes(subFeatureId);
        }
      }
    } catch {}
  }

  // Look up default sub-feature definition
  const def = SUB_FEATURE_DEFINITIONS.find((d) => d.id === subFeatureId);
  if (!def) return false;

  const userRole = (user.role || "employee").toLowerCase();
  return def.defaultRoles.includes(userRole);
}
