import { apiClient } from "./api";
import { CompanyRegistrationDTO, CompanyRegistrationResponse, CompanyProfile, CompanyBranch } from "@/types/company";
import { ApiResponse } from "@/types/common";
import { appDatabase } from "@/services/database/appDatabase.service";
import { normalizeSectorId } from "@/data/businessSectors";
import {
  SEEDED_ENTERPRISE_COMPANIES,
  findSeededCompanyByDomainOrEmail,
  findSeededCompanyById,
} from "@/data/seededCompanies";
import { featureSeederService } from "./featureSeeder.service";


export const DEFAULT_BRANCHES: CompanyBranch[] = [
  {
    id: "branch-blr-01",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
    name: "Bangalore Global Technology HQ",
    branchCode: "BLR-01",
    branchType: "headquarters",
    type: "headquarters",
    isHeadquarters: true,
    address: "Dynamite Tower, 4th Floor, Tech Innovation Park, Outer Ring Road",
    city: "Bangalore",
    state: "Karnataka",
    country: "India",
    postalCode: "560103",
    phone: "+91 80 4123 4567",
    email: "blr.hq@weardynamite.com",
    gstin: "29AABCU9603R1ZM",
    branchHeadName: "Shivanshu Mishra",
    branchHeadEmail: "contact@weardynamite.com",
    status: "active",
    employeeCount: 42,
    createdAt: Date.now() - 90 * 86400000,
  },
  {
    id: "branch-bom-02",
    branchCompanyId: "CMP-BOM-002",
    branchName: "Mumbai Commercial & Executive Hub",
    name: "Mumbai Commercial & Executive Hub",
    branchCode: "BOM-02",
    branchType: "regional",
    type: "regional",
    isHeadquarters: false,
    address: "One BKC, 8th Floor, G Block, Bandra Kurla Complex",
    city: "Mumbai",
    state: "Maharashtra",
    country: "India",
    postalCode: "400051",
    phone: "+91 22 6123 7890",
    email: "mumbai.office@weardynamite.com",
    gstin: "27AABCU9603R1ZN",
    branchHeadName: "Pooja Singhania",
    branchHeadEmail: "pooja.s@weardynamite.com",
    status: "active",
    employeeCount: 28,
    createdAt: Date.now() - 60 * 86400000,
  },
  {
    id: "branch-hyd-03",
    branchCompanyId: "CMP-HYD-003",
    branchName: "Hyderabad Cyber Innovation Center",
    name: "Hyderabad Cyber Innovation Center",
    branchCode: "HYD-03",
    branchType: "rnd",
    type: "rnd",
    isHeadquarters: false,
    address: "Cyber Gateway, Level 5, HITEC City, Madhapur",
    city: "Hyderabad",
    state: "Telangana",
    country: "India",
    postalCode: "500081",
    phone: "+91 40 4987 6543",
    email: "hyd.rd@weardynamite.com",
    gstin: "36AABCU9603R1ZO",
    branchHeadName: "Ananya Rao",
    branchHeadEmail: "ananya.rao@weardynamite.com",
    status: "active",
    employeeCount: 35,
    createdAt: Date.now() - 30 * 86400000,
  },
];

export const DEFAULT_HOSPITAL_BRANCHES: CompanyBranch[] = [
  {
    id: "branch-hosp-01",
    branchCompanyId: "CMP-HOSP-001",
    branchName: "Metropolitan Super-Specialty Hospital & Trauma Center",
    name: "Metropolitan Super-Specialty Hospital & Trauma Center",
    branchCode: "HOSP-01",
    branchType: "headquarters",
    type: "headquarters",
    isHeadquarters: true,
    address: "Plot 42, Health City Expressway, Sector 18",
    city: "New Delhi",
    state: "Delhi",
    country: "India",
    postalCode: "110001",
    phone: "+91 11 4988 7700",
    email: "emergency@dynamitehospital.com",
    gstin: "07AABCD8821K1ZX",
    branchHeadName: "Dr. Devendra Singhania, MD, FRCS",
    branchHeadEmail: "superadmin@dynamitehospital.com",
    status: "active",
    employeeCount: 437,
    createdAt: Date.now() - 365 * 86400000,
  },
];

export const HOSPITAL_COMPANY_PROFILE: CompanyProfile = {
  id: "comp-hospital-01",
  companyName: "Dynamite Metropolitan Super-Specialty Hospital",
  gstNumber: "07AABCD8821K1ZX",
  mobileNumber: "+91 11 4988 7700",
  address: "Plot 42, Health City Expressway, Sector 18, New Delhi - 110001",
  companyLogo: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=300&auto=format&fit=crop&q=80",
  directorName: "Dr. Devendra Singhania, MD, FRCS",
  ceoName: "Dr. Devendra Singhania",
  ctoName: "Dr. Rajeshwar Rao, MS (Med Supt)",
  cooName: "Col. Sanjeev Khanna (COO)",
  boardMembers: [
    { name: "Dr. Devendra Singhania, MD, FRCS", designation: "Chief Medical Director & Executive Chairman" },
    { name: "Dr. Rajeshwar Rao, MS", designation: "Medical Superintendent & Clinical Governance Lead" },
    { name: "Col. Sanjeev Khanna", designation: "Hospital Administrator & Chief Operating Officer" },
    { name: "Dr. Alok Verma, MCh", designation: "Chief of Surgery & OT Director" },
    { name: "Sister Mary Varghese, MSc", designation: "Director of Nursing Administration" },
  ],
  websiteLink: "https://dynamitehospital.com",
  panNumber: "AABCD8821K",
  companyImages: [],
  email: "superadmin@dynamitehospital.com",
  description: "Tertiary-care 500-bed super-specialty hospital, NABH accredited level-1 trauma care and academic research institute",
  rulesRegulations: "NABH, JCI, AERB & Clinical Establishments Act Standards",
  timing: "24/7 Emergency & Inpatient Services (08:00 AM - 08:00 PM OPD)",
  businessSector: "Healthcare & Life Sciences",
  businessCategory: "Super-Specialty Hospital & Research Institute",
  sectorKey: "healthcare",
  registrationNumber: "REG-HOSP-2026-DELHI",
  createdAt: Date.now() - 365 * 86400000,
  updatedAt: Date.now(),
  branches: DEFAULT_HOSPITAL_BRANCHES,
};

const BRANCHES_STORAGE_KEY = "weardynamite_company_branches";
const ACTIVE_SECTOR_KEY = "weardynamite_active_business_sector";
const ACTIVE_CATEGORY_KEY = "weardynamite_active_business_category";

const COMPANY_STORAGE_KEY = "weardynamite_registered_company_profile";

export function isCurrentSessionHospital(user?: { companyId?: string; email?: string } | null): boolean {
  if (user) {
    const cId = (user.companyId || "").toLowerCase();
    const email = (user.email || "").toLowerCase();
    if (cId === "comp-hospital-01" || cId === "comp-hosp-01" || cId.includes("hosp")) return true;
    if (
      email.includes("hospital") ||
      email.includes("doctor") ||
      email.includes("nurse") ||
      email.includes("wardboy") ||
      email.includes("cmo") ||
      email.includes("medsupt") ||
      email.includes("surgeon") ||
      email.includes("intensivist") ||
      email.includes("rmo") ||
      email.includes("singhania")
    ) {
      return true;
    }
  }
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem("currentUser") || localStorage.getItem("user");
    if (!raw) return false;
    const u = JSON.parse(raw);
    const cId = (u.companyId || "").toLowerCase();
    const email = (u.email || "").toLowerCase();
    return (
      cId === "comp-hospital-01" ||
      cId === "comp-hosp-01" ||
      cId.includes("hosp") ||
      email.includes("hospital") ||
      email.includes("doctor") ||
      email.includes("nurse") ||
      email.includes("wardboy") ||
      email.includes("cmo") ||
      email.includes("medsupt") ||
      email.includes("surgeon") ||
      email.includes("intensivist") ||
      email.includes("rmo") ||
      email.includes("singhania")
    );
  } catch {
    return false;
  }
}

export const companyService = {
  isCurrentSessionHospital(user?: { companyId?: string; email?: string } | null): boolean {
    return isCurrentSessionHospital(user);
  },

  getActiveBusinessSector(): { sector: string; category: string } {
    if (isCurrentSessionHospital()) {
      return { sector: "Healthcare & Life Sciences", category: "Super-Specialty Hospital & Research Institute" };
    }
    if (typeof window === "undefined") {
      return { sector: "5. Information Technology (IT)", category: "Software Development" };
    }
    try {
      const s = localStorage.getItem(ACTIVE_SECTOR_KEY);
      const c = localStorage.getItem(ACTIVE_CATEGORY_KEY);
      return {
        sector: s || "5. Information Technology (IT)",
        category: c || "Software Development",
      };
    } catch {
      return { sector: "5. Information Technology (IT)", category: "Software Development" };
    }
  },

  setActiveBusinessSector(sector: string, category: string): void {
    if (typeof window === "undefined") return;
    try {
      const sectorKey = normalizeSectorId(sector);
      localStorage.setItem(ACTIVE_SECTOR_KEY, sector);
      localStorage.setItem(ACTIVE_CATEGORY_KEY, category);
      localStorage.setItem("weardynamite_active_sector_key", sectorKey);

      // Re-initialize sector database for current company
      const company = this.getCurrentCompanySync();
      if (company) {
        company.businessSector = sector;
        company.businessCategory = category;
        company.sectorKey = sectorKey;
        this.saveStoredCompany(company);
        appDatabase.initializeSectorDatabase(company, sector, true);
        featureSeederService.seedAllFeaturesForCompany(company, true);
      }

      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("sectorChange"));
        window.dispatchEvent(new CustomEvent("hrms_sector_config_updated", { detail: { sectorKey, categoryName: category } }));
      }
    } catch (err) {
      console.error("Failed to persist business sector:", err);
    }
  },

  getStoredCompany(): CompanyProfile | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(COMPANY_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return null;
  },

  saveStoredCompany(comp: CompanyProfile): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(COMPANY_STORAGE_KEY, JSON.stringify(comp));
      featureSeederService.seedAllFeaturesForCompany(comp);
    } catch (err) {
      console.error("Failed to save company profile to localStorage:", err);
    }
  },

  getCurrentCompanySync(): CompanyProfile {
    if (isCurrentSessionHospital()) {
      return HOSPITAL_COMPANY_PROFILE;
    }

    // 1. Check if logged in user has an associated company or email
    if (typeof window !== "undefined") {
      try {
        const rawUser = localStorage.getItem("currentUser") || localStorage.getItem("user");
        if (rawUser) {
          const user = JSON.parse(rawUser);
          if (user.companyId) {
            const matched = findSeededCompanyById(user.companyId);
            if (matched) return matched;
          }
          if (user.email) {
            const matched = findSeededCompanyByDomainOrEmail(user.email);
            if (matched) return matched;
          }
        }
      } catch {}
    }

    const stored = this.getStoredCompany();
    if (stored) {
      return {
        ...stored,
        branches: this.getStoredBranches(),
      };
    }

    // Default to the first enterprise IT company: Apex Global Cloud Systems
    return SEEDED_ENTERPRISE_COMPANIES[0];
  },

  getAllCompaniesSync(): CompanyProfile[] {
    return SEEDED_ENTERPRISE_COMPANIES;
  },

  async getAllCompanies(): Promise<CompanyProfile[]> {
    try {
      const response = await apiClient.get<ApiResponse<CompanyProfile[]>>("/company/all");
      if (response.data.data && response.data.data.length > 0) {
        return response.data.data;
      }
    } catch {}
    return SEEDED_ENTERPRISE_COMPANIES;
  },

  getStoredBranches(): CompanyBranch[] {
    if (typeof window !== "undefined") {
      try {
        const rawUser = localStorage.getItem("currentUser") || localStorage.getItem("user");
        if (rawUser) {
          const u = JSON.parse(rawUser);
          const comp = findSeededCompanyById(u.companyId) || findSeededCompanyByDomainOrEmail(u.email || "");
          if (comp && comp.branches && comp.branches.length > 0) {
            return comp.branches;
          }
        }
      } catch {}
    }
    const curr = this.getStoredCompany();
    if (curr && curr.branches && curr.branches.length > 0) {
      return curr.branches;
    }
    return SEEDED_ENTERPRISE_COMPANIES[0].branches;
  },

  saveStoredBranches(branches: CompanyBranch[]): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(BRANCHES_STORAGE_KEY, JSON.stringify(branches));
    } catch (err) {
      console.error("Failed to save branches to localStorage:", err);
    }
  },

  async registerCompany(data: CompanyRegistrationDTO): Promise<CompanyRegistrationResponse> {
    // If branches are provided during registration, cache them locally
    if (data.branches && data.branches.length > 0) {
      this.saveStoredBranches(data.branches);
    }
    if (data.businessSector) {
      this.setActiveBusinessSector(data.businessSector, data.businessCategory || "");
    }
    try {
      const response = await apiClient.post<ApiResponse<CompanyRegistrationResponse>>("/company/register", data);
      const resData = response.data.data;
      if (resData?.company && (!resData.company.branches || resData.company.branches.length === 0)) {
        resData.company.branches = this.getStoredBranches();
      }
      if (resData?.company) {
        this.saveStoredCompany(resData.company);
        appDatabase.initializeSectorDatabase(resData.company, resData.company.businessSector, true);
      }
      return resData;
    } catch {
      // Offline / client-side mock registration fallback
      const sectorKey = data.sectorKey || normalizeSectorId(data.businessSector);
      const branches = data.branches && data.branches.length > 0 ? data.branches : this.getStoredBranches();
      const mockCompany: CompanyProfile = {
        ...data,
        id: "comp-" + Date.now(),
        businessSector: data.businessSector || this.getActiveBusinessSector().sector,
        businessCategory: data.businessCategory || this.getActiveBusinessSector().category,
        sectorKey: sectorKey,
        registrationNumber: "REG-2026-" + Math.floor(100000 + Math.random() * 900000),
        createdAt: Date.now(),
        updatedAt: Date.now(),
        branches,
      };

      // Persist company profile locally
      this.saveStoredCompany(mockCompany);

      // Seed dynamic database immediately for this specific sector!
      appDatabase.initializeSectorDatabase(mockCompany, mockCompany.businessSector, true);

      const mockSuperAdmin = {
        id: "usr-" + Date.now(),
        name: data.directorName || "Company Super Admin",
        email: data.email || data.superAdminEmail || "superadmin@weardynamite.com",
        temporaryPassword: "Dyn@" + Math.floor(100000 + Math.random() * 900000),
        role: "super_admin",
        businessSector: mockCompany.businessSector,
        businessCategory: mockCompany.businessCategory,
        sectorKey: sectorKey,
        registrationNumber: mockCompany.registrationNumber,
        loginUrl: "/login",
      };
      return {
        company: mockCompany,
        superAdmin: mockSuperAdmin,
      };
    }
  },

  async getCurrentCompany(): Promise<CompanyProfile | null> {
    try {
      const response = await apiClient.get<ApiResponse<CompanyProfile>>("/company/current");
      const company = response.data.data;
      if (company && (!company.branches || company.branches.length === 0)) {
        company.branches = this.getStoredBranches();
      }
      return company;
    } catch {
      return this.getCurrentCompanySync();
    }
  },


  async getCompanyProfile(user?: { companyId?: string; email?: string } | null): Promise<CompanyProfile | null> {
    if (isCurrentSessionHospital(user)) {
      return HOSPITAL_COMPANY_PROFILE;
    }
    return this.getCurrentCompany();
  },
};
