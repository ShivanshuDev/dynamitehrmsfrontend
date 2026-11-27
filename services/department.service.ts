import { apiClient } from "./api";
import { Department, CreateDepartmentDTO } from "@/types/department";
import { ApiResponse } from "@/types/common";
import { appDatabase } from "./database/appDatabase.service";
import { companyService } from "./company.service";
import { findSeededCompanyByDomainOrEmail, findSeededCompanyById } from "@/data/seededCompanies";

export const departmentService = {
  /**
   * Fetch all departments from database with remote fallback
   */
  async getDepartments(companyId?: string): Promise<Department[]> {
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
            return companyService.getCurrentCompanySync().id;
          })()
        : companyService.getCurrentCompanySync().id);

    try {
      const response = await apiClient.get<ApiResponse<Department[]>>("/departments", {
        params: targetCompId ? { companyId: targetCompId } : undefined,
      });
      if (response.data?.data && response.data.data.length > 0) {
        return response.data.data;
      }
    } catch {}

    // Persistent in-app database
    let list = appDatabase.getDepartments(targetCompId);
    if (!list || list.length === 0) {
      const company = findSeededCompanyById(targetCompId) || companyService.getCurrentCompanySync();
      const initialized = appDatabase.initializeSectorDatabase(company, company.businessSector, false);
      list = initialized.departments;
    }
    return list;
  },

  /**
   * Create department
   */
  async createDepartment(dto: CreateDepartmentDTO): Promise<Department> {
    try {
      const response = await apiClient.post<ApiResponse<Department>>("/departments", dto);
      if (response.data?.data) {
        appDatabase.saveDepartment(dto);
        return response.data.data;
      }
    } catch {}

    return appDatabase.saveDepartment(dto);
  },

  /**
   * Update department
   */
  async updateDepartment(id: string, dto: Partial<CreateDepartmentDTO>): Promise<Department> {
    try {
      const response = await apiClient.put<ApiResponse<Department>>(`/departments/${id}`, dto);
      if (response.data?.data) {
        appDatabase.updateDepartment(id, dto);
        return response.data.data;
      }
    } catch {}

    return appDatabase.updateDepartment(id, dto);
  },

  /**
   * Delete department
   */
  async deleteDepartment(id: string): Promise<boolean> {
    try {
      await apiClient.delete(`/departments/${id}`);
    } catch {}

    return appDatabase.deleteDepartment(id);
  },
};

