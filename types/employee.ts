export type EmploymentType = "full_time" | "part_time" | "contract" | "intern";
export type EmployeeStatus =
  | "active"
  | "disabled"
  | "onhold"
  | "fired"
  | "resigned"
  | "on_leave"
  | "inactive"
  | "terminated"
  | "pending_password";

export interface Address {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
  email?: string;
}

export interface EmployeeDocument {
  id: string;
  title: string;
  type: "resume" | "offer_letter" | "id_proof" | "contract" | "certification" | "other";
  fileUrl: string;
  fileSize: string;
  uploadDate: string;
}

export interface EmployeeTimelineEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  category: "promotion" | "award" | "department_change" | "joined" | "certification" | "branch_transfer";
}

export interface Employee {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  phone: string;
  gender: "male" | "female" | "other";
  dateOfBirth: number | string;
  avatar: string;
  department: string;
  departmentId: string;
  designation: string;
  role: string;
  roles?: string[];
  employmentType: EmploymentType;
  status: EmployeeStatus;
  dateOfJoining: number | string;
  managerName?: string;
  managerId?: string;
  salary: number;
  companyId?: string;
  companyName?: string;
  branchId?: string;
  branchCompanyId?: string;
  branchName?: string;
  accessScope?: "all_branches" | "assigned_branch_only";
  userAccessEnabled?: boolean;
  loginEmail?: string;
  businessSector?: string;
  businessCategory?: string;
  sectorKey?: string;
  bloodGroup?: string;
  address: Address;
  emergencyContact: EmergencyContact;
  documents?: EmployeeDocument[];
  timeline?: EmployeeTimelineEvent[];
}

export interface EmployeeFilterParams {
  search?: string;
  department?: string;
  status?: string;
  employmentType?: string;
  businessSector?: string;
  businessCategory?: string;
  sectorKey?: string;
  companyId?: string;
  branchId?: string;
  branchCompanyId?: string;
  fromJoiningDate?: string;
  toJoiningDate?: string;
  designation?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface EmployeeTransferDTO {
  targetBranchId: string;
  targetBranchCompanyId: string;
  targetBranchName: string;
  effectiveDate: string;
  reason: string;
  notes?: string;
  newDepartment?: string;
  newManagerName?: string;
}

export interface EmployeePromotionDTO {
  employeeId: string;
  newDesignation: string;
  newDepartment?: string;
  newSalary: number;
  newManagerId?: string;
  newManagerName?: string;
  effectiveDate: string;
  reason: string;
  promotedBy?: string;
}

export interface EmployeePromotionRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  oldDesignation: string;
  newDesignation: string;
  oldDepartment: string;
  newDepartment: string;
  oldSalary: number;
  newSalary: number;
  hikePercentage: number;
  oldManagerName?: string;
  newManagerName?: string;
  effectiveDate: string;
  reason: string;
  promotedBy: string;
  createdAt: number;
}

