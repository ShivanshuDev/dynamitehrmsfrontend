import {
  AssetItem,
  AssetStatus,
  AssetCondition,
  AssetCategoryDef,
  IndustryType,
  AssetRequisition,
  RequestPriority,
} from "@/types/asset";
import { User } from "@/types/auth";
import { companyService } from "@/services/company.service";
import { kafkaService } from "@/lib/kafka/kafka.service";
import { apiClient } from "./api";
import {
  INITIAL_MULTI_INDUSTRY_ASSETS,
  INITIAL_REQUISITIONS,
  SEEDED_HOSPITAL_ASSETS as HOSPITAL_MASTER_ASSETS,
  SEEDED_HOSPITAL_ASSETS,
} from "@/data/seededAssets";
import { appDatabase } from "@/services/database/appDatabase.service";

export { INITIAL_MULTI_INDUSTRY_ASSETS, INITIAL_REQUISITIONS, HOSPITAL_MASTER_ASSETS };

/**
 * Dynamically resolves an IndustryType ("technology" | "healthcare" | "education" | "manufacturing")
 * from the company's registered business sector (from 50 universal sectors)
 */
export function mapSectorToIndustryType(sectorName?: string): IndustryType {
  if (!sectorName) return "technology";
  const lower = sectorName.toLowerCase();
  if (
    lower.includes("health") ||
    lower.includes("hospital") ||
    lower.includes("medical") ||
    lower.includes("pharma") ||
    lower.includes("clinic") ||
    lower.includes("diagnostic") ||
    lower.includes("biotech") ||
    lower.includes("dental") ||
    lower.includes("pathology")
  ) {
    return "healthcare";
  }
  if (
    lower.includes("education") ||
    lower.includes("school") ||
    lower.includes("college") ||
    lower.includes("university") ||
    lower.includes("institute") ||
    lower.includes("academy") ||
    lower.includes("training")
  ) {
    return "education";
  }
  if (
    lower.includes("manufactur") ||
    lower.includes("industrial") ||
    lower.includes("automotive") ||
    lower.includes("machin") ||
    lower.includes("mining") ||
    lower.includes("aerospace") ||
    lower.includes("steel") ||
    lower.includes("construction") ||
    lower.includes("chemical") ||
    lower.includes("plant") ||
    lower.includes("textile")
  ) {
    return "manufacturing";
  }
  return "technology";
}

export const DEFAULT_CATEGORY_DEFINITIONS: AssetCategoryDef[] = [
  // --- Corporate & Technology ---
  {
    id: "cat-laptop",
    name: "Laptop / Workstation",
    industry: "technology",
    iconName: "Laptop",
    description: "Laptops, high-performance mobile workstations, and developer machines.",
    color: "#6366f1",
  },
  {
    id: "cat-monitor",
    name: "Monitor & Display",
    industry: "technology",
    iconName: "Monitor",
    description: "4K displays, ultrawide monitors, and USB-C color-accurate panels.",
    color: "#0ea5e9",
  },
  {
    id: "cat-mobile",
    name: "Mobile / Test Device",
    industry: "technology",
    iconName: "Smartphone",
    description: "iOS and Android QA test devices, biometric tablets, and cellular units.",
    color: "#8b5cf6",
  },
  {
    id: "cat-security",
    name: "Security Access Fob",
    industry: "technology",
    iconName: "KeyRound",
    description: "FIPS certified YubiKeys, RFID smart badges, and physical cryptographic keys.",
    color: "#f59e0b",
  },
  {
    id: "cat-peripherals",
    name: "Peripheral & Accessories",
    industry: "technology",
    iconName: "Headphones",
    description: "ANC headsets, ergonomic mice, mechanical keyboards, and docking hubs.",
    color: "#10b981",
  },

  // --- Hospital & Healthcare ---
  {
    id: "cat-med-diag",
    name: "Medical Diagnostic Equipment",
    industry: "healthcare",
    iconName: "Activity",
    description: "Ultrasound scanners, portable X-Ray units, and ECG telemetry monitors.",
    color: "#ef4444",
  },
  {
    id: "cat-med-mon",
    name: "Patient Monitoring Systems",
    industry: "healthcare",
    iconName: "HeartPulse",
    description: "ICU bedside vital sign monitors, pulse oximeters, and capnographs.",
    color: "#f43f5e",
  },
  {
    id: "cat-med-surg",
    name: "Surgical & ICU Instruments",
    industry: "healthcare",
    iconName: "Syringe",
    description: "Ventilators, infusion pumps, defibrillators, and surgical electro-cautery units.",
    color: "#ec4899",
  },
  {
    id: "cat-med-lab",
    name: "Laboratory Analyzers",
    industry: "healthcare",
    iconName: "FlaskConical",
    description: "Centrifuges, hematology analyzers, PCR thermal cyclers, and blood gas units.",
    color: "#06b6d4",
  },
  {
    id: "cat-med-bed",
    name: "Hospital Beds & Mobility",
    industry: "healthcare",
    iconName: "Bed",
    description: "Motorized ICU beds, hydraulic patient stretchers, and specialized wheelchairs.",
    color: "#14b8a6",
  },

  // --- Colleges & Universities / Schools ---
  {
    id: "cat-edu-smart",
    name: "Classroom Smart Boards & AV",
    industry: "education",
    iconName: "Projector",
    description: "Interactive 75\" touch panels, laser projectors, and podium PA mic systems.",
    color: "#3b82f6",
  },
  {
    id: "cat-edu-lab",
    name: "Science Lab Apparatus",
    industry: "education",
    iconName: "Microscope",
    description: "Optical compound microscopes, spectrophotometers, and digital balances.",
    color: "#10b981",
  },
  {
    id: "cat-edu-it",
    name: "Campus Computer Lab",
    industry: "education",
    iconName: "Computer",
    description: "High-density desktop lab stations, student CAD terminals, and campus servers.",
    color: "#6366f1",
  },
  {
    id: "cat-edu-lib",
    name: "Library & Study Equipment",
    industry: "education",
    iconName: "BookOpen",
    description: "RFID book checkout kiosks, digital microfilm readers, and study carrels.",
    color: "#d97706",
  },

  // --- Manufacturing & Production ---
  {
    id: "cat-mfg-cnc",
    name: "CNC & Machining Centers",
    industry: "manufacturing",
    iconName: "Cog",
    description: "5-Axis CNC milling machines, precision lathes, and automated laser cutters.",
    color: "#f97316",
  },
  {
    id: "cat-mfg-robot",
    name: "Assembly Robotics & Conveyors",
    industry: "manufacturing",
    iconName: "Boxes",
    description: "Robotic arm pick-and-place stations, motorized roller conveyors, and feeders.",
    color: "#eab308",
  },
  {
    id: "cat-mfg-fork",
    name: "Material Handling & Forklifts",
    industry: "manufacturing",
    iconName: "Truck",
    description: "Electric reach forklifts, pallet stackers, and heavy crane hoists.",
    color: "#84cc16",
  },
  {
    id: "cat-mfg-qc",
    name: "Quality Inspection & Gauges",
    industry: "manufacturing",
    iconName: "Gauge",
    description: "Coordinate measuring machines (CMM), surface roughness testers, and calipers.",
    color: "#06b6d4",
  },
];

const _assetsCache: Record<string, AssetItem[]> = {};
const _loadingCompanies: Set<string> = new Set();

export const assetService = {
  // ----------------------------------------------------
  // Dynamic Categories & Industry Presets
  // ----------------------------------------------------
  getCategories(industry?: IndustryType | "all"): AssetCategoryDef[] {
    if (typeof window === "undefined") return DEFAULT_CATEGORY_DEFINITIONS;
    const stored = localStorage.getItem("hrms_asset_categories_v4");
    let allCategories: AssetCategoryDef[] = DEFAULT_CATEGORY_DEFINITIONS;
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          allCategories = parsed;
        }
      } catch {}
    } else {
      localStorage.setItem(
        "hrms_asset_categories_v4",
        JSON.stringify(DEFAULT_CATEGORY_DEFINITIONS)
      );
    }

    // If caller explicitly asks for "all", return everything
    if (industry === "all") {
      return allCategories;
    }

    // Default to the registered / active company sector!
    const targetIndustry = industry || this.getActiveIndustry();
    return allCategories.filter((c) => c.industry === targetIndustry || c.isCustom);
  },

  addCustomCategory(cat: Omit<AssetCategoryDef, "id" | "isCustom">): AssetCategoryDef {
    const list = this.getCategories("all");
    const newCat: AssetCategoryDef = {
      ...cat,
      id: `cat-custom-${Date.now()}`,
      isCustom: true,
    };
    list.push(newCat);
    localStorage.setItem("hrms_asset_categories_v4", JSON.stringify(list));
    return newCat;
  },

  getActiveIndustry(): IndustryType {
    if (typeof window === "undefined") return "technology";
    // Check if current user session is Hospital
    if (companyService.isCurrentSessionHospital()) {
      return "healthcare";
    }
    // Check if manually switched in modal / preset
    const manual = localStorage.getItem("hrms_active_asset_industry_v4");
    if (manual && ["technology", "healthcare", "education", "manufacturing"].includes(manual)) {
      return manual as IndustryType;
    }
    // Automatically bind to the registered company's business sector!
    try {
      const activeSector = companyService.getActiveBusinessSector();
      return mapSectorToIndustryType(activeSector.sector);
    } catch {
      return "technology";
    }
  },

  setActiveIndustry(industry: IndustryType): void {
    if (typeof window !== "undefined") {
      localStorage.setItem("hrms_active_asset_industry_v4", industry);
      window.dispatchEvent(
        new CustomEvent("hrms_asset_industry_changed", { detail: { industry } })
      );
    }
  },

  resetToCompanySector(): IndustryType {
    if (typeof window !== "undefined") {
      localStorage.removeItem("hrms_active_asset_industry_v4");
      const sector = this.getActiveIndustry();
      window.dispatchEvent(
        new CustomEvent("hrms_asset_industry_changed", { detail: { industry: sector } })
      );
      return sector;
    }
    return "technology";
  },

  // ----------------------------------------------------
  // Branch-Scoped Asset Fleet Management
  // ----------------------------------------------------
  getRawAssets(): AssetItem[] {
    const comp = companyService.getCurrentCompanySync();
    const compId = comp?.id || "comp-it-01";
    const isHospital =
      compId === "comp-hospital-01" ||
      compId === "comp-hosp-01" ||
      companyService.isCurrentSessionHospital();

    if (typeof window !== "undefined") {
      if (!_assetsCache[compId] || _assetsCache[compId].length === 0) {
        const stored = localStorage.getItem("hrms_company_assets_v4");
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              _assetsCache[compId] = parsed;
            }
          } catch {}
        }
      }

      // Check if hospital session requires hospital assets
      const hasHospital = _assetsCache[compId]?.some(
        (a) => a.companyId === "comp-hospital-01" || a.industryType === "healthcare"
      );

      if (isHospital && !hasHospital) {
        const existing = _assetsCache[compId] || [];
        const existingIds = new Set(existing.map((a) => a.id));
        const hospitalAssets = [
          ...SEEDED_HOSPITAL_ASSETS,
          ...INITIAL_MULTI_INDUSTRY_ASSETS.filter((a) => a.companyId === "comp-hospital-01" || a.industryType === "healthcare"),
        ];
        const fresh = hospitalAssets.filter((a) => !existingIds.has(a.id));
        _assetsCache[compId] = [...fresh, ...existing];
        localStorage.setItem("hrms_company_assets_v4", JSON.stringify(_assetsCache[compId]));
        fresh.forEach((a) => appDatabase.saveAsset(a));
      } else if (!_assetsCache[compId] || _assetsCache[compId].length === 0) {
        _assetsCache[compId] = [...INITIAL_MULTI_INDUSTRY_ASSETS];
        localStorage.setItem("hrms_company_assets_v4", JSON.stringify(INITIAL_MULTI_INDUSTRY_ASSETS));
      }
    }

    if (!_assetsCache[compId] && !_loadingCompanies.has(compId)) {
      _loadingCompanies.add(compId);
      apiClient
        .get(`/features/assets`, { params: { companyId: compId } })
        .then((res) => {
          if (Array.isArray(res.data?.data) && res.data.data.length > 0) {
            _assetsCache[compId] = res.data.data;
            if (typeof window !== "undefined") {
              localStorage.setItem("hrms_company_assets_v4", JSON.stringify(res.data.data));
              window.dispatchEvent(
                new CustomEvent("hrms_assets_updated", { detail: { companyId: compId } })
              );
            }
          }
        })
        .catch((err) => console.error("Failed to fetch assets from database:", err))
        .finally(() => _loadingCompanies.delete(compId));
    }
    return _assetsCache[compId] || INITIAL_MULTI_INDUSTRY_ASSETS;
  },

  /**
   * Returns assets strictly scoped by user role, branch authority, and company industry sector
   */
  getAssets(
    user?: User | null,
    branchFilter?: string,
    industryFilter?: IndustryType | "all"
  ): AssetItem[] {
    let all = this.getRawAssets();

    // Multi-tenant Company Scoping
    const isHospital = companyService.isCurrentSessionHospital(user);
    const currentCompany = companyService.getCurrentCompanySync();
    const targetCompId = user?.companyId || currentCompany.id || "comp-it-01";
    all = all.filter((a) => {
      if (a.companyId === targetCompId) return true;
      if ((targetCompId === "comp-it-01" || targetCompId.startsWith("comp-it")) && a.companyId === "comp-dynamite") return true;
      if ((targetCompId === "comp-hosp-01" || targetCompId === "comp-hospital-01" || targetCompId.startsWith("comp-hosp")) && (a.companyId === "comp-hospital-01" || a.companyId === "comp-hosp-01")) return true;
      if (isHospital && (a.companyId === "comp-hospital-01" || a.companyId === "comp-hosp-01")) return true;
      return false;
    });

    // Filter by registered / active industry (Technology for IT companies, Healthcare for Hospitals, etc.)
    const targetIndustry =
      industryFilter === "all" ? "all" : industryFilter || (isHospital ? "healthcare" : this.getActiveIndustry());
    if (targetIndustry !== "all") {
      all = all.filter((a) => !a.industryType || a.industryType === targetIndustry);
    }

    if (isHospital && all.length === 0) {
      all = [...SEEDED_HOSPITAL_ASSETS];
    }

    if (!user) return all;

    // 1. Super Admin: Global View across all branches
    if (user.role === "super_admin") {
      if (branchFilter && branchFilter !== "all") {
        return all.filter(
          (a) => a.branchCompanyId === branchFilter || a.branchId === branchFilter
        );
      }
      return all;
    }

    // 2. Branch Admin / HR Manager / Top Management (Director/CEO)
    const userBranch = user.branchCompanyId || companyService.getStoredBranches()[0]?.branchCompanyId || "HQ-01";
    if (
      user.role === "admin" ||
      user.role === "hr_manager" ||
      user.role === "department_head"
    ) {
      if (user.accessScope === "all_branches") {
        if (branchFilter && branchFilter !== "all") {
          return all.filter(
            (a) => a.branchCompanyId === branchFilter || a.branchId === branchFilter
          );
        }
        return all;
      }
      return all.filter((a) => a.branchCompanyId === userBranch);
    }

    // 3. Employee: Only assets assigned to them
    const empId = user.employeeId || user.id;
    return all.filter(
      (a) =>
        a.assignedToEmployeeId === empId ||
        (a.assignedToEmail && a.assignedToEmail.toLowerCase() === user.email.toLowerCase()) ||
        (a.status === "available" && a.branchCompanyId === userBranch)
    );
  },

  createAsset(asset: Partial<AssetItem>, user?: User | null): AssetItem {
    const list = this.getRawAssets();
    const isHospital = companyService.isCurrentSessionHospital(user);
    const targetComp = companyService.getStoredCompany();
    const targetCompId = user?.companyId || targetComp?.id || (isHospital ? "comp-hospital-01" : "comp-main");
    const targetCompName = user?.companyName || targetComp?.companyName || (isHospital ? "Dynamite Metropolitan Super-Specialty Hospital" : "Enterprise Workspace");
    const defaultBranch = companyService.getStoredBranches()[0];
    const defaultBranchId = isHospital ? "CMP-HOSP-001" : (defaultBranch?.branchCompanyId || "HQ-01");
    const defaultBranchName = isHospital ? "Metropolitan Super-Specialty Hospital & Trauma Center" : (defaultBranch?.name || "Corporate Headquarters");

    const branchCompId = asset.branchCompanyId || user?.branchCompanyId || defaultBranchId;
    const branchName = asset.branchName || user?.branchName || defaultBranchName;

    const newAsset: AssetItem = {
      id: `AST-${Date.now().toString().slice(-4)}`,
      assetTag: asset.assetTag || (isHospital ? `HOSP-AST-${Date.now().toString().slice(-4)}` : `WD-AST-${Date.now().toString().slice(-4)}`),
      name: asset.name || "Untitled Equipment",
      category: asset.category || (isHospital ? "Ventilators & Life Support" : "Laptop / Workstation"),
      model: asset.model || "Standard Model",
      serialNumber: asset.serialNumber || `SN-${Date.now().toString().slice(-8)}`,
      purchaseDate: asset.purchaseDate || new Date().toISOString().split("T")[0],
      purchaseCost: Number(asset.purchaseCost) || 50000,
      status: asset.status || "available",
      condition: asset.condition || "New",
      companyId: targetCompId,
      companyName: targetCompName,
      branchCompanyId: branchCompId,
      branchId: asset.branchId || user?.branchId || companyService.getStoredBranches()[0]?.id || `branch-${targetCompId}-01`,
      branchName: branchName,
      industryType: asset.industryType || (isHospital ? "healthcare" : this.getActiveIndustry()),
      location: asset.location || `${branchName} - Main Storage`,
      roomOrBay: asset.roomOrBay || "",
      calibrationSchedule: asset.calibrationSchedule || "",
      vendor: asset.vendor || "Direct Commercial Distributor",
      specs: asset.specs || "",
      warrantyExpiry:
        asset.warrantyExpiry ||
        new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().split("T")[0],
      notes: asset.notes || "",
    };

    list.unshift(newAsset);
    appDatabase.saveAsset(newAsset);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("hrms_company_assets_v4", JSON.stringify(list));
      } catch {}
    }
    apiClient.post(`/features/assets`, { ...newAsset, companyId: targetCompId }).catch(() => {});
    return newAsset;
  },

  updateAsset(id: string, asset: Partial<AssetItem>): AssetItem | null {
    const list = this.getRawAssets();
    const idx = list.findIndex((a) => a.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...asset } as AssetItem;
      appDatabase.updateAsset(id, asset);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("hrms_company_assets_v4", JSON.stringify(list));
        } catch {}
      }
      apiClient.put(`/features/assets/${id}`, asset).catch(() => {});
      return list[idx];
    }
    return null;
  },

  allocateAsset(
    id: string,
    employeeId: string,
    employeeName: string,
    department?: string,
    email?: string,
    avatar?: string
  ): AssetItem | null {
    const list = this.getRawAssets();
    const idx = list.findIndex((a) => a.id === id);
    if (idx !== -1) {
      list[idx].status = "allocated";
      list[idx].assignedToEmployeeId = employeeId;
      list[idx].assignedToEmployeeName = employeeName;
      list[idx].assignedToDepartment = department || list[idx].assignedToDepartment || "Corporate Team";
      list[idx].assignedToEmail = email || list[idx].assignedToEmail;
      list[idx].assignedToAvatar = avatar || list[idx].assignedToAvatar;
      list[idx].assignedDate = new Date().toISOString().split("T")[0];

      appDatabase.allocateAsset(id, employeeId, employeeName, department, email, avatar);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("hrms_company_assets_v4", JSON.stringify(list));
        } catch {}
      }

      apiClient
        .put(`/features/assets/${id}`, {
          status: "allocated",
          assignedToEmployeeId: employeeId,
          assignedToEmployeeName: employeeName,
          assignedToDepartment: list[idx].assignedToDepartment,
          assignedToEmail: list[idx].assignedToEmail,
          assignedToAvatar: list[idx].assignedToAvatar,
          assignedDate: list[idx].assignedDate,
        })
        .catch(() => {});

      // Stream asset assignment to Kafka
      kafkaService.produce({
        topic: "hrms.assets.custody",
        key: list[idx].id,
        value: {
          eventType: "asset_allocated",
          assetId: list[idx].id,
          assetTag: list[idx].assetTag,
          name: list[idx].name,
          employeeId,
          employeeName,
          department,
          assignedDate: list[idx].assignedDate,
        },
        headers: {
          sourceModule: "assets.custody",
          senderId: employeeId,
        },
      });

      return list[idx];
    }
    return null;
  },

  returnAsset(
    id: string,
    options: {
      condition?: AssetCondition;
      destinationStatus?: AssetStatus;
      notes?: string;
    } = {}
  ): AssetItem | null {
    const list = this.getRawAssets();
    const idx = list.findIndex((a) => a.id === id);
    if (idx !== -1) {
      const target = list[idx];
      const previousOwner = target.assignedToEmployeeId;
      target.status = options.destinationStatus || "available";
      target.condition = options.condition || "Good";
      target.returnDate = new Date().toISOString().split("T")[0];
      target.returnCondition = options.condition || "Good";
      target.returnNotes = options.notes || "Standard equipment check-in inspection completed.";
      target.assignedToEmployeeId = undefined;
      target.assignedToEmployeeName = undefined;
      target.assignedToDepartment = undefined;
      target.assignedToEmail = undefined;
      target.assignedDate = undefined;

      appDatabase.returnAsset(id, {
        condition: target.condition,
        destinationStatus: target.status,
        notes: target.returnNotes,
      });
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("hrms_company_assets_v4", JSON.stringify(list));
        } catch {}
      }

      apiClient
        .put(`/features/assets/${id}`, {
          status: target.status,
          condition: target.condition,
          returnDate: target.returnDate,
          returnCondition: target.returnCondition,
          returnNotes: target.returnNotes,
          assignedToEmployeeId: null,
          assignedToEmployeeName: null,
          assignedToDepartment: null,
          assignedToEmail: null,
          assignedDate: null,
        })
        .catch(() => {});

      // Stream asset return to Kafka
      kafkaService.produce({
        topic: "hrms.assets.custody",
        key: target.id,
        value: {
          eventType: "asset_returned",
          assetId: target.id,
          assetTag: target.assetTag,
          name: target.name,
          previousOwner,
          condition: target.condition,
          returnDate: target.returnDate,
        },
        headers: {
          sourceModule: "assets.custody",
          senderId: previousOwner,
        },
      });

      return target;
    }
    return null;
  },

  deleteAsset(id: string): void {
    const comp = companyService.getCurrentCompanySync();
    const compId = comp?.id || "comp-it-01";
    if (_assetsCache[compId]) {
      _assetsCache[compId] = _assetsCache[compId].filter((a) => a.id !== id);
    }
    apiClient.delete(`/features/assets/${id}`).catch(() => {});
  },

  seedDemoFleet(): AssetItem[] {
    localStorage.setItem("hrms_company_assets_v4", JSON.stringify(INITIAL_MULTI_INDUSTRY_ASSETS));
    return INITIAL_MULTI_INDUSTRY_ASSETS;
  },

  calculateDepreciation(asset: AssetItem): {
    currentBookValue: number;
    depreciatedAmount: number;
    depreciationRatePercent: number;
    ageInMonths: number;
  } {
    const purchaseDate = new Date(asset.purchaseDate || "2026-01-01");
    const today = new Date();
    const diffMonths = Math.max(
      0,
      (today.getFullYear() - purchaseDate.getFullYear()) * 12 +
        (today.getMonth() - purchaseDate.getMonth())
    );
    const usefulLifeMonths = 36;
    const salvageRate = 0.1;
    const depreciableBase = asset.purchaseCost * (1 - salvageRate);
    const monthlyDepreciation = depreciableBase / usefulLifeMonths;

    const accumulatedDepreciation = Math.min(
      depreciableBase,
      Math.round(monthlyDepreciation * diffMonths)
    );
    const currentBookValue = Math.max(
      Math.round(asset.purchaseCost * salvageRate),
      asset.purchaseCost - accumulatedDepreciation
    );
    const depreciationRatePercent =
      asset.purchaseCost > 0
        ? Math.round((accumulatedDepreciation / asset.purchaseCost) * 100)
        : 0;

    return {
      currentBookValue,
      depreciatedAmount: accumulatedDepreciation,
      depreciationRatePercent,
      ageInMonths: diffMonths,
    };
  },

  exportToCsv(assets: AssetItem[]): string {
    const headers = [
      "Asset Tag",
      "Equipment Name",
      "Category",
      "Model",
      "Serial Number",
      "Branch",
      "Room / Bay",
      "Procurement Cost (INR)",
      "Purchase Date",
      "Status",
      "Condition",
      "Assigned To (Name)",
      "Employee ID",
      "Department",
      "Handover Date",
      "Warranty Expiry",
      "Location / Storage",
      "Vendor",
    ];

    const rows = assets.map((a) => [
      `"${a.assetTag}"`,
      `"${a.name.replace(/"/g, '""')}"`,
      `"${a.category}"`,
      `"${a.model}"`,
      `"${a.serialNumber}"`,
      `"${a.branchName || "Main Branch"}"`,
      `"${a.roomOrBay || "N/A"}"`,
      a.purchaseCost,
      `"${a.purchaseDate}"`,
      `"${a.status.toUpperCase()}"`,
      `"${a.condition}"`,
      `"${a.assignedToEmployeeName || "Unassigned (In Vault)"}"`,
      `"${a.assignedToEmployeeId || "N/A"}"`,
      `"${a.assignedToDepartment || "N/A"}"`,
      `"${a.assignedDate || "N/A"}"`,
      `"${a.warrantyExpiry || "N/A"}"`,
      `"${a.location || "Branch Vault"}"`,
      `"${a.vendor || "Direct Commercial"}"`,
    ]);

    return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  },

  // ----------------------------------------------------
  // 2-Level Approval Asset Requisition Pipeline
  // ----------------------------------------------------
  getRawRequisitions(): AssetRequisition[] {
    if (typeof window === "undefined") return INITIAL_REQUISITIONS;
    const stored = localStorage.getItem("hrms_asset_requisitions");
    if (!stored) {
      localStorage.setItem("hrms_asset_requisitions", JSON.stringify(INITIAL_REQUISITIONS));
      return INITIAL_REQUISITIONS;
    }
    try {
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        localStorage.setItem("hrms_asset_requisitions", JSON.stringify(INITIAL_REQUISITIONS));
        return INITIAL_REQUISITIONS;
      }
      return parsed;
    } catch {
      return INITIAL_REQUISITIONS;
    }
  },

  /**
   * Returns requisitions strictly filtered by privacy & role authority:
   * Super Admin: Sees all requests across all branches
   * Branch Admin / HR: Sees all requests in their assigned branch
   * Reporting Manager: Sees requests from their department or direct team
   * Employee: STRICT PRIVACY — Only sees their own requests
   */
  getRequisitions(user?: User | null, branchFilter?: string): AssetRequisition[] {
    const all = this.getRawRequisitions();
    if (!user) return all;

    // 1. Super Admin: Global View
    if (user.role === "super_admin") {
      if (branchFilter && branchFilter !== "all") {
        return all.filter((r) => r.branchCompanyId === branchFilter || r.branchId === branchFilter);
      }
      return all;
    }

    // 2. Branch Admin / HR Manager
    const userBranch = user.branchCompanyId || companyService.getStoredBranches()[0]?.branchCompanyId || "HQ-01";
    if (user.role === "admin" || user.role === "hr_manager") {
      return all.filter((r) => r.branchCompanyId === userBranch);
    }

    // 3. Department Head / Reporting Manager
    if (user.role === "department_head" || user.role === "manager") {
      const empId = user.employeeId || user.id;
      return all.filter(
        (r) =>
          r.requestedByEmployeeId === empId ||
          r.requestedByDepartment === user.department ||
          r.branchCompanyId === userBranch
      );
    }

    // 4. Employee: Strict privacy — only their own requisitions!
    const empId = user.employeeId || user.id;
    return all.filter(
      (r) =>
        r.requestedByEmployeeId === empId ||
        r.requestedByEmail.toLowerCase() === user.email.toLowerCase()
    );
  },

  createRequisition(
    data: {
      category: string;
      itemName: string;
      specifications?: string;
      reason: string;
      priority: RequestPriority;
      requiredByDate: string;
    },
    user: User
  ): AssetRequisition {
    const list = this.getRawRequisitions();
    const reqNum = `REQ-${new Date().getFullYear()}-${String(list.length + 101).padStart(4, "0")}`;
    const nowIso = new Date().toISOString();

    const newReq: AssetRequisition = {
      id: `req-${Date.now()}`,
      requisitionNumber: reqNum,
      requestedByEmployeeId: user.employeeId || user.id,
      requestedByEmployeeName: user.name,
      requestedByEmail: user.email,
      requestedByAvatar: user.avatar,
      requestedByDepartment: user.department || "General Workforce",
      branchId: user.branchId || companyService.getStoredBranches()[0]?.id || "main-branch",
      branchCompanyId: user.branchCompanyId || companyService.getStoredBranches()[0]?.branchCompanyId || "BR-01",
      branchName: user.branchName || companyService.getStoredBranches()[0]?.name || "Corporate Headquarters",
      companyId: user.companyId || companyService.getStoredCompany()?.id || "comp-main",
      category: data.category,
      itemName: data.itemName,
      specifications: data.specifications || "",
      reason: data.reason,
      priority: data.priority,
      requiredByDate: data.requiredByDate,
      status: "pending_manager",
      createdAt: nowIso,
      updatedAt: nowIso,
      stages: [
        {
          stage: "submission",
          action: "submitted",
          performedByRole: user.role,
          performedByName: user.name,
          performedByEmail: user.email,
          performedByAvatar: user.avatar,
          timestamp: nowIso,
          comments: data.reason,
        },
      ],
    };

    list.unshift(newReq);
    localStorage.setItem("hrms_asset_requisitions", JSON.stringify(list));
    return newReq;
  },

  approveByManager(
    reqId: string,
    manager: User,
    comments?: string
  ): AssetRequisition | null {
    const list = this.getRawRequisitions();
    const idx = list.findIndex((r) => r.id === reqId);
    if (idx === -1) return null;

    const req = list[idx];
    req.status = "pending_admin";
    req.managerId = manager.employeeId || manager.id;
    req.managerName = manager.name;
    req.updatedAt = new Date().toISOString();

    req.stages.push({
      stage: "manager_review",
      action: "approved",
      performedByRole: manager.role,
      performedByName: manager.name,
      performedByEmail: manager.email,
      performedByAvatar: manager.avatar,
      timestamp: new Date().toISOString(),
      comments: comments || "Level 1 Approval granted. Forwarded to Branch Admin for inventory allocation.",
    });

    localStorage.setItem("hrms_asset_requisitions", JSON.stringify(list));
    return req;
  },

  approveByAdmin(
    reqId: string,
    admin: User,
    comments?: string
  ): AssetRequisition | null {
    const list = this.getRawRequisitions();
    const idx = list.findIndex((r) => r.id === reqId);
    if (idx === -1) return null;

    const req = list[idx];
    req.status = "approved";
    req.adminId = admin.employeeId || admin.id;
    req.adminName = admin.name;
    req.updatedAt = new Date().toISOString();

    req.stages.push({
      stage: "admin_review",
      action: "approved",
      performedByRole: admin.role,
      performedByName: admin.name,
      performedByEmail: admin.email,
      performedByAvatar: admin.avatar,
      timestamp: new Date().toISOString(),
      comments: comments || "Level 2 Final Approval granted. Ready for physical inventory allocation and handover.",
    });

    localStorage.setItem("hrms_asset_requisitions", JSON.stringify(list));
    return req;
  },

  fulfillRequisition(
    reqId: string,
    assetId: string,
    admin: User,
    comments?: string
  ): { requisition: AssetRequisition; asset: AssetItem } | null {
    const list = this.getRawRequisitions();
    const idx = list.findIndex((r) => r.id === reqId);
    if (idx === -1) return null;

    const req = list[idx];
    const asset = this.getRawAssets().find((a) => a.id === assetId);
    if (!asset) return null;

    // Allocate physical asset to employee
    this.allocateAsset(
      asset.id,
      req.requestedByEmployeeId,
      req.requestedByEmployeeName,
      req.requestedByDepartment,
      req.requestedByEmail,
      req.requestedByAvatar
    );

    req.status = "allocated";
    req.allocatedAssetId = asset.id;
    req.allocatedAssetTag = asset.assetTag;
    req.updatedAt = new Date().toISOString();

    req.stages.push({
      stage: "fulfillment",
      action: "allocated",
      performedByRole: admin.role,
      performedByName: admin.name,
      performedByEmail: admin.email,
      performedByAvatar: admin.avatar,
      timestamp: new Date().toISOString(),
      comments: comments || `Equipment dispatched and handed over. Asset Tag: ${asset.assetTag} assigned.`,
      allocatedAssetTag: asset.assetTag,
    });

    localStorage.setItem("hrms_asset_requisitions", JSON.stringify(list));
    return { requisition: req, asset };
  },

  rejectRequisition(
    reqId: string,
    user: User,
    comments: string
  ): AssetRequisition | null {
    const list = this.getRawRequisitions();
    const idx = list.findIndex((r) => r.id === reqId);
    if (idx === -1) return null;

    const req = list[idx];
    const isManager = user.role === "manager" || user.role === "department_head";
    req.status = isManager ? "rejected_manager" : "rejected_admin";
    req.updatedAt = new Date().toISOString();

    req.stages.push({
      stage: isManager ? "manager_review" : "admin_review",
      action: "rejected",
      performedByRole: user.role,
      performedByName: user.name,
      performedByEmail: user.email,
      performedByAvatar: user.avatar,
      timestamp: new Date().toISOString(),
      comments: comments || "Requisition declined per organizational guidelines.",
    });

    localStorage.setItem("hrms_asset_requisitions", JSON.stringify(list));
    return req;
  },
};
