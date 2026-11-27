import { Permission, UserRole } from "./auth";
import { CompanyBranch } from "./company";

export interface CompanySettings {
  companyName: string;
  legalEntity: string;
  taxId: string;
  contactEmail: string;
  phone: string;
  website: string;
  currency: "INR" | "USD" | "EUR";
  timezone: string;
  fiscalYearStart: string;
  address: string;
  businessSector?: string;
  businessCategory?: string;
  branches?: CompanyBranch[];
  defaultBranchId?: string;
}

export interface SecuritySettings {
  twoFactorAuth: boolean;
  passwordExpirationDays: number;
  sessionTimeoutMinutes: number;
  ipWhitelistEnabled: boolean;
}

export interface AuditLog {
  id: string;
  userName: string;
  userEmail: string;
  action: string;
  module: string;
  timestamp: string;
  ipAddress: string;
  status: "success" | "warning" | "failure";
  details?: string;
}

export interface RoleConfig {
  role: UserRole;
  name: string;
  description: string;
  userCount: number;
  permissions: Permission[];
}

export interface AnnouncementItem {
  id: string;
  title: string;
  category: string;
  date: string;
  content: string;
  author: string;
}

export interface VaultDocument {
  id: string;
  title: string;
  type: string;
  fileSize: string;
  uploadDate: string;
  fileUrl: string;
}
