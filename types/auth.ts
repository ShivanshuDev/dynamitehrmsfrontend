export type UserRole = "super_admin" | "admin" | "hr_manager" | "department_head" | "manager" | "employee";

export type AccessScope = "all_branches" | "assigned_branch_only";

export interface Permission {
  module: "employee" | "department" | "attendance" | "leave" | "payroll" | "reports" | "settings";
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roles?: UserRole[];
  avatar?: string;
  designation: string;
  department: string;
  employeeId?: string;
  companyId?: string;
  companyName?: string;
  branchId?: string;
  branchCompanyId?: string;
  branchName?: string;
  accessScope?: AccessScope;
  permissions?: Permission[];
  businessSector?: string;
  businessCategory?: string;
  sectorKey?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginResponse {
  token: string;
  refreshToken?: string;
  user: User;
}
