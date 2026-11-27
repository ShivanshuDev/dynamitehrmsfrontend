import {
  appDatabase,
  DropdownOptionItem,
  DEFAULT_SYSTEM_METADATA,
} from "./database/appDatabase.service";
import { companyService } from "./company.service";
import { Department } from "@/types/department";
import { CompanyBranch } from "@/types/company";
import { Employee } from "@/types/employee";

export class MetadataService {
  private static instance: MetadataService;

  private constructor() {}

  public static getInstance(): MetadataService {
    if (!MetadataService.instance) {
      MetadataService.instance = new MetadataService();
    }
    return MetadataService.instance;
  }

  // =========================================================================
  // METADATA DROPDOWN OPTIONS (PERSISTED IN DATABASE)
  // =========================================================================

  public getBroadcastCategories(): DropdownOptionItem[] {
    return appDatabase.getDropdownOptions("broadcast_categories");
  }

  public getBroadcastPriorities(): DropdownOptionItem[] {
    return appDatabase.getDropdownOptions("broadcast_priorities");
  }

  public getBroadcastChannels(): DropdownOptionItem[] {
    return appDatabase.getDropdownOptions("broadcast_channels");
  }

  public getBroadcastTargetTiers(): DropdownOptionItem[] {
    return appDatabase.getDropdownOptions("broadcast_target_types");
  }

  public getBroadcastAuditStatuses(): DropdownOptionItem[] {
    return appDatabase.getDropdownOptions("broadcast_audit_statuses");
  }

  public getTransferStatuses(): DropdownOptionItem[] {
    return appDatabase.getDropdownOptions("transfer_statuses");
  }

  public getEmployeeStatuses(): DropdownOptionItem[] {
    return appDatabase.getDropdownOptions("employee_statuses");
  }

  public getEmploymentTypes(): DropdownOptionItem[] {
    return appDatabase.getDropdownOptions("employment_types");
  }

  public getAssetPriorities(): DropdownOptionItem[] {
    return appDatabase.getDropdownOptions("asset_priorities");
  }

  public getAssetPurposes(): DropdownOptionItem[] {
    return appDatabase.getDropdownOptions("asset_purposes");
  }

  public getDropdownOptions(groupKey: string): DropdownOptionItem[] {
    return appDatabase.getDropdownOptions(groupKey);
  }

  public addOption(groupKey: string, option: DropdownOptionItem): void {
    appDatabase.addDropdownOption(groupKey, option);
  }

  public resetToDefaults(groupKey?: string): void {
    appDatabase.resetDropdownOptionsToDefaults(groupKey);
  }

  // =========================================================================
  // DYNAMIC WORKFORCE & TAXONOMY ENTITIES FROM DATABASE
  // =========================================================================

  /**
   * Dynamically fetch all registered departments from the database
   */
  public getDynamicDepartments(): Department[] {
    const departments = appDatabase.getDepartments();
    if (departments && departments.length > 0) {
      return departments;
    }
    const company = companyService.getCurrentCompanySync();
    const initialized = appDatabase.initializeSectorDatabase(
      company,
      company.businessSector,
      false
    );
    return initialized.departments;
  }

  /**
   * Dynamically fetch all company branches from the database
   */
  public getDynamicBranches(): CompanyBranch[] {
    const stored = companyService.getStoredBranches();
    if (stored && stored.length > 0) {
      return stored;
    }
    const company = companyService.getCurrentCompanySync();
    if (company.branches && company.branches.length > 0) {
      return company.branches;
    }
    return [
      {
        id: "branch-hq-01",
        branchCompanyId: "CMP-HQ-001",
        branchName: "Global Technology HQ",
        name: "Global Technology HQ",
        branchCode: "HQ-01",
        branchType: "headquarters",
        type: "headquarters",
        isHeadquarters: true,
        address: "101 Industrial Tech Park",
        city: "Bangalore",
        state: "Karnataka",
        country: "India",
        postalCode: "560100",
        phone: "+91 98765 43210",
        email: "hq@enterprise.com",
        gstin: "29AABCU9603R1ZM",
        branchHeadName: "Director General",
        branchHeadEmail: "director@enterprise.com",
        status: "active",
        employeeCount: 24,
        createdAt: Date.now() - 60 * 86400000,
      },
    ];
  }

  /**
   * Dynamically fetch resolved string names of all branches
   */
  public getDynamicBranchNames(): string[] {
    const branches = this.getDynamicBranches();
    return Array.from(
      new Set(branches.map((b) => b.branchName || b.name || "Main HQ"))
    ).filter((b): b is string => Boolean(b));
  }

  /**
   * Dynamically fetch all designations from the sector taxonomy database
   */
  public getDynamicDesignations(sectorNameOrId?: string): string[] {
    const list = appDatabase.getSectorDesignations(sectorNameOrId);
    return Array.from(new Set(list.map((d) => d.name))).filter(Boolean);
  }

  /**
   * Dynamically fetch all employees from the database
   */
  public getDynamicEmployees(): Employee[] {
    const employees = appDatabase.getEmployees();
    if (employees && employees.length > 0) {
      return employees;
    }
    const company = companyService.getCurrentCompanySync();
    const initialized = appDatabase.initializeSectorDatabase(
      company,
      company.businessSector,
      false
    );
    return initialized.employees;
  }

  /**
   * Dynamically compute groups based on departments and branches
   */
  public getDynamicGroups(): string[] {
    const departments = this.getDynamicDepartments();
    const branches = this.getDynamicBranches();
    const deptGroups = departments.map((d) => `${d.name} Team`);
    const branchGroups = branches.map((b) => `${b.branchName || b.name} Hub`);
    return [...deptGroups, ...branchGroups, "Executive Committee", "Diversity & Wellness Taskforce"];
  }
}

export const metadataService = MetadataService.getInstance();
