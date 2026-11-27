import { apiClient } from "./api";
import { CompanySettings, SecuritySettings, AuditLog, RoleConfig, AnnouncementItem, VaultDocument } from "@/types/settings";
import { CompanyBranch } from "@/types/company";
import { ApiResponse } from "@/types/common";
import { companyService } from "./company.service";

export const settingsService = {
  /**
   * Fetch company profile settings
   */
  async getCompanySettings(): Promise<CompanySettings> {
    const response = await apiClient.get<ApiResponse<CompanySettings>>("/settings/company");
    return response.data.data;
  },

  /**
   * Update company settings
   */
  async updateCompanySettings(data: Partial<CompanySettings>): Promise<CompanySettings> {
    const response = await apiClient.put<ApiResponse<CompanySettings>>("/settings/company", data);
    return response.data.data;
  },

  /**
   * Fetch security policy configurations
   */
  async getSecuritySettings(): Promise<SecuritySettings> {
    const response = await apiClient.get<ApiResponse<SecuritySettings>>("/settings/security");
    return response.data.data;
  },

  /**
   * Update security settings
   */
  async updateSecuritySettings(data: Partial<SecuritySettings>): Promise<SecuritySettings> {
    const response = await apiClient.put<ApiResponse<SecuritySettings>>("/settings/security", data);
    return response.data.data;
  },

  /**
   * Fetch roles & RBAC matrix
   */
  async getRolesConfig(): Promise<RoleConfig[]> {
    const response = await apiClient.get<ApiResponse<RoleConfig[]>>("/settings/roles");
    return response.data.data || [];
  },

  /**
   * Fetch audit logs from MongoDB
   */
  async getAuditLogs(): Promise<AuditLog[]> {
    const response = await apiClient.get<ApiResponse<AuditLog[]>>("/settings/audit-logs");
    return response.data.data || [];
  },

  /**
   * Fetch company announcements from backend or storage with resilient offline fallback
   */
  async getAnnouncements(): Promise<AnnouncementItem[]> {
    try {
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("auth_token") || localStorage.getItem("token");
        if (!token) {
          return this.getDefaultAnnouncements();
        }
      }
      const response = await apiClient.get<ApiResponse<AnnouncementItem[]>>("/settings/announcements");
      if (response.data?.data && Array.isArray(response.data.data) && response.data.data.length > 0) {
        return response.data.data;
      }
    } catch {
      // Resilient local fallback
    }
    return this.getDefaultAnnouncements();
  },

  getDefaultAnnouncements(): AnnouncementItem[] {
    if (companyService.isCurrentSessionHospital()) {
      return [
        {
          id: "ann-nabh-audit",
          title: "NABH 5th Edition Re-Accreditation Mock Inspection",
          content: "All clinical HODs, nursing supervisors, and OT staff must ensure documentation, drug-store audits, and emergency protocols are fully signed off.",
          date: new Date().toISOString().split("T")[0],
          category: "Clinical Quality",
          author: "Medical Director Office",
        },
        {
          id: "ann-code-blue-drill",
          title: "Hospital Code-Blue & Disaster Management Protocols",
          content: "Mandatory emergency drill scheduled for night and morning rotational shifts across Trauma Bay, CCU, and Surgical Wards.",
          date: new Date().toISOString().split("T")[0],
          category: "Patient Safety",
          author: "Casualty & Emergency Board",
        },
      ];
    }
    return [
      {
        id: "ann-q4-review",
        title: "Q4 Performance & Talent Reviews Initiated",
        content: "Department heads and managers must review all submitted appraisal goals and competency ratings before the quarterly deadline.",
        date: new Date().toISOString().split("T")[0],
        category: "Talent",
        author: "Executive Leadership",
      },
      {
        id: "ann-transfer-workflow",
        title: "Inter-Branch Transfer Authorization Protocol Active",
        content: "Transfer requests between regional hubs now require Super Admin or Branch HR approval with automated ledger auditing.",
        date: new Date().toISOString().split("T")[0],
        category: "Operations",
        author: "Corporate Operations",
      },
    ];
  },

  /**
   * Fetch employee documents from Document Vault
   */
  async getEmployeeDocuments(employeeId: string): Promise<VaultDocument[]> {
    const response = await apiClient.get<ApiResponse<VaultDocument[]>>(`/settings/documents/${employeeId}`);
    return response.data.data || [];
  },

  /**
   * Transfer Super Admin Role to another employee
   */
  async transferSuperAdmin(payload: {
    targetEmployeeId: string;
    newPostForCaller?: string;
    newRoleForCaller?: string;
  }): Promise<any> {
    const response = await apiClient.post("/company/transfer-super-admin", payload);
    return response.data.data || response.data;
  },

  /**
   * Fetch Master Permissions Matrix
   */
  async getPermissions(): Promise<any> {
    const response = await apiClient.get("/permissions");
    return response.data.data;
  },

  /**
   * Save Master Permissions Matrix
   */
  async updatePermissions(payload: { roles?: any[]; overrides?: any[] }): Promise<any> {
    const response = await apiClient.put("/permissions", payload);
    return response.data.data;
  },

  /**
   * Fetch all company branches
   */
  async getBranches(): Promise<CompanyBranch[]> {
    try {
      const response = await apiClient.get<ApiResponse<CompanyBranch[]>>("/settings/branches");
      if (response.data.data && response.data.data.length > 0) {
        companyService.saveStoredBranches(response.data.data);
        return response.data.data;
      }
    } catch {}
    return companyService.getStoredBranches();
  },

  /**
   * Create a new company branch
   */
  async createBranch(data: Omit<CompanyBranch, "id">): Promise<CompanyBranch> {
    const newBranch: CompanyBranch = {
      ...data,
      id: "branch-" + Date.now(),
      name: data.name || data.branchName,
      branchName: data.branchName || data.name || "Corporate Operating Branch",
      type: data.type || data.branchType || "branch",
      branchType: data.branchType || data.type || "branch",
      createdAt: Date.now(),
    };
    try {
      const response = await apiClient.post<ApiResponse<CompanyBranch>>("/settings/branches", newBranch);
      if (response.data.data) {
        const branches = companyService.getStoredBranches();
        if (newBranch.isHeadquarters) {
          branches.forEach((b) => (b.isHeadquarters = false));
        }
        branches.push(response.data.data);
        companyService.saveStoredBranches(branches);
        return response.data.data;
      }
    } catch {}

    const branches = companyService.getStoredBranches();
    if (newBranch.isHeadquarters) {
      branches.forEach((b) => (b.isHeadquarters = false));
    }
    branches.push(newBranch);
    companyService.saveStoredBranches(branches);
    return newBranch;
  },

  /**
   * Update existing branch details
   */
  async updateBranch(id: string, data: Partial<CompanyBranch>): Promise<CompanyBranch> {
    try {
      const response = await apiClient.put<ApiResponse<CompanyBranch>>(`/settings/branches/${id}`, data);
      if (response.data.data) {
        const branches = companyService.getStoredBranches().map((b) => (b.id === id ? response.data.data : b));
        companyService.saveStoredBranches(branches);
        return response.data.data;
      }
    } catch {}

    const branches = companyService.getStoredBranches();
    const index = branches.findIndex((b) => b.id === id);
    if (index === -1) throw new Error("Branch not found");

    if (data.isHeadquarters) {
      branches.forEach((b) => (b.isHeadquarters = false));
    }
    branches[index] = {
      ...branches[index],
      ...data,
      name: data.name || data.branchName || branches[index].name,
      branchName: data.branchName || data.name || branches[index].branchName,
      type: data.type || data.branchType || branches[index].type,
      branchType: data.branchType || data.type || branches[index].branchType,
    };
    companyService.saveStoredBranches(branches);
    return branches[index];
  },

  /**
   * Delete a branch
   */
  async deleteBranch(id: string): Promise<boolean> {
    try {
      await apiClient.delete(`/settings/branches/${id}`);
    } catch {}
    const branches = companyService.getStoredBranches().filter((b) => b.id !== id);
    companyService.saveStoredBranches(branches);
    return true;
  },

  /**
   * Designate a branch as the company Headquarters
   */
  async setHeadquartersBranch(id: string): Promise<CompanyBranch[]> {
    const branches = companyService.getStoredBranches().map((b) => ({
      ...b,
      isHeadquarters: b.id === id,
      branchType: b.id === id ? ("headquarters" as const) : b.branchType === "headquarters" ? ("branch" as const) : b.branchType,
    }));
    try {
      await apiClient.post(`/settings/branches/${id}/set-hq`, {});
    } catch {}
    companyService.saveStoredBranches(branches);
    return branches;
  },
};
