export type IndustryType =
  | "technology"
  | "healthcare"
  | "education"
  | "manufacturing"
  | "corporate"
  | "custom";

export type AssetCategory = string;

export interface AssetCategoryDef {
  id: string;
  name: string;
  industry: IndustryType;
  iconName: string;
  description?: string;
  color?: string;
  isCustom?: boolean;
}

export type AssetStatus = "available" | "allocated" | "maintenance" | "retired";
export type AssetCondition = "New" | "Good" | "Fair" | "Damaged";

export interface AssetItem {
  id: string;
  assetTag: string; // e.g. WD-AST-0101
  name: string;
  category: AssetCategory;
  model: string;
  serialNumber: string;
  purchaseDate: string;
  purchaseCost: number;
  status: AssetStatus;
  condition: AssetCondition;
  companyId?: string;
  companyName?: string;
  branchCompanyId?: string;
  branchId?: string;
  branchName?: string;
  industryType?: IndustryType;
  roomOrBay?: string;
  calibrationSchedule?: string;
  assignedToEmployeeId?: string;
  assignedToEmployeeName?: string;
  assignedToDepartment?: string;
  assignedToEmail?: string;
  assignedToAvatar?: string;
  assignedDate?: string;
  notes?: string;
  warrantyExpiry?: string;
  location?: string;
  vendor?: string;
  specs?: string;
  returnDate?: string;
  returnCondition?: AssetCondition;
  returnNotes?: string;
  maintenanceVendor?: string;
  maintenanceEstimateDate?: string;
  maintenanceCost?: number;
  customFields?: Record<string, string | number>;
}

export type AssetRequestStatus =
  | "pending_manager"    // Stage 1: Waiting for Reporting Manager approval
  | "pending_admin"      // Stage 2: Manager approved; waiting for Branch Admin / HR approval
  | "approved"           // Fully approved by both levels; ready for fulfillment / physical allocation
  | "allocated"          // Handover completed; asset tagged and assigned
  | "rejected_manager"   // Rejected by Manager
  | "rejected_admin";    // Rejected by Admin / HR

export type RequestPriority = "low" | "medium" | "high" | "critical";

export interface AssetRequestStageAudit {
  stage: "submission" | "manager_review" | "admin_review" | "fulfillment";
  action: "submitted" | "approved" | "rejected" | "allocated" | "commented";
  performedByRole: string;
  performedByName: string;
  performedByEmail: string;
  performedByAvatar?: string;
  timestamp: string; // ISO string
  comments?: string;
  allocatedAssetTag?: string;
}

export interface AssetRequisition {
  id: string;
  requisitionNumber: string; // e.g. REQ-2026-0042
  requestedByEmployeeId: string;
  requestedByEmployeeName: string;
  requestedByEmail: string;
  requestedByAvatar?: string;
  requestedByDepartment: string;
  branchId: string;
  branchCompanyId: string;
  branchName: string;
  companyId: string;
  category: string;
  itemName: string;
  specifications?: string;
  reason: string;
  priority: RequestPriority;
  requiredByDate: string;
  status: AssetRequestStatus;
  managerId?: string;
  managerName?: string;
  adminId?: string;
  adminName?: string;
  allocatedAssetId?: string;
  allocatedAssetTag?: string;
  createdAt: string;
  updatedAt: string;
  stages: AssetRequestStageAudit[];
}
