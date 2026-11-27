export interface BoardMember {
  name: string;
  designation: string;
}

export type BranchType = "headquarters" | "regional" | "branch" | "rnd" | "warehouse";

export interface CompanyBranch {
  id: string;
  branchCompanyId: string;    // Unique branch-level company code (e.g. CMP-BLR-001)
  branchName: string;         // e.g. "Bangalore Global Tech HQ"
  name?: string;              // Alias for branchName
  branchCode: string;         // e.g. "BLR-01"
  branchType: BranchType;
  type?: BranchType;          // Alias for branchType
  isHeadquarters: boolean;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone: string;
  email: string;
  gstin?: string;
  branchHeadName?: string;
  branchHeadEmail?: string;
  status: "active" | "inactive";
  employeeCount?: number;
  createdAt?: number | string;
  businessSector?: string;
  businessCategory?: string;
}

export interface CompanyRegistrationDTO {
  companyName: string;
  gstNumber: string;
  mobileNumber: string;
  address: string;
  companyLogo: string;
  directorName: string;
  ceoName: string;
  ctoName: string;
  cooName: string;
  boardMembers: BoardMember[];
  websiteLink: string;
  panNumber: string;
  companyImages: string[];
  email: string;
  description: string;
  rulesRegulations: string;
  timing: string;
  businessSector?: string;
  businessCategory?: string;
  sectorKey?: string;
  superAdminEmail?: string;
  branches?: CompanyBranch[];
}

export interface CompanyProfile extends CompanyRegistrationDTO {
  id?: string;
  _id?: string;
  registrationNumber: string;
  superAdminId?: string;
  superAdminEmail?: string;
  createdAt?: number;
  updatedAt?: number;
  branches?: CompanyBranch[];
}

export interface SuperAdminCredentials {
  id: string;
  name: string;
  email: string;
  temporaryPassword: string;
  role: string;
  registrationNumber: string;
  loginUrl: string;
}

export interface CompanyRegistrationResponse {
  company: CompanyProfile;
  superAdmin: SuperAdminCredentials;
}
