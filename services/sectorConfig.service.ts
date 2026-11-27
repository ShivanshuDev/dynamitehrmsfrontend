import {
  BusinessSectorId,
  SectorDetailConfig,
  SectorCategoryDetailConfig,
  SectorTerminology,
  SectorKpi,
  SectorHierarchyBandConfig,
  SectorModuleConfig,
} from "@/types/businessSector";
import { User } from "@/types/auth";
import { PermissionModule } from "@/lib/permissions";
import { companyService } from "./company.service";
import {
  SECTOR_JSON_MAP,
  ALL_SECTOR_KEYS,
  getSectorJsonConfig,
} from "@/data/sectors";

const STORAGE_ACTIVE_SECTOR_KEY = "weardynamite_active_sector_key";
const STORAGE_ACTIVE_CATEGORY_KEY = "weardynamite_active_business_category";

export const sectorConfigService = {
  /**
   * Resolves the sector ID from a user, company profile, or localStorage
   */
  resolveSectorKey(userOrKeyOrName?: User | string | null): BusinessSectorId {
    // 1. If explicit string key provided
    if (typeof userOrKeyOrName === "string" && userOrKeyOrName.trim()) {
      const s = userOrKeyOrName.toLowerCase().trim();
      if (SECTOR_JSON_MAP[s as BusinessSectorId]) {
        return s as BusinessSectorId;
      }
      for (const key of ALL_SECTOR_KEYS) {
        if (s.includes(key) || key.includes(s)) return key;
      }
    }

    // 2. If User object provided
    if (userOrKeyOrName && typeof userOrKeyOrName === "object") {
      const user = userOrKeyOrName as User;
      if (user.sectorKey && SECTOR_JSON_MAP[user.sectorKey as BusinessSectorId]) {
        return user.sectorKey as BusinessSectorId;
      }
      if (user.businessSector) {
        return this.resolveSectorKey(user.businessSector);
      }
    }

    // 3. Check browser localStorage
    if (typeof window !== "undefined") {
      try {
        const storedKey = localStorage.getItem(STORAGE_ACTIVE_SECTOR_KEY);
        if (storedKey && SECTOR_JSON_MAP[storedKey as BusinessSectorId]) {
          return storedKey as BusinessSectorId;
        }
      } catch {
        // Ignore storage exceptions
      }
    }

    // 4. Check active company profile
    try {
      const company = companyService.getStoredCompany() || companyService.getCurrentCompanySync();
      if (company?.sectorKey && SECTOR_JSON_MAP[company.sectorKey as BusinessSectorId]) {
        return company.sectorKey as BusinessSectorId;
      }
      if (company?.businessSector) {
        return this.resolveSectorKey(company.businessSector);
      }
    } catch {
      // Ignore
    }

    // Default to IT
    return "it";
  },

  /**
   * Get the complete JSON configuration for any sector
   */
  getSectorConfig(sectorKeyOrName?: string): SectorDetailConfig {
    const key = this.resolveSectorKey(sectorKeyOrName);
    return getSectorJsonConfig(key);
  },

  /**
   * Get the sector JSON configuration tailored for the active user
   */
  getUserSectorConfig(user?: User | null): SectorDetailConfig {
    const key = this.resolveSectorKey(user);
    return getSectorJsonConfig(key);
  },

  /**
   * Get category details within a sector
   */
  getCategoryDetail(
    sectorKeyOrName: string,
    categoryNameOrId: string
  ): SectorCategoryDetailConfig | null {
    if (!categoryNameOrId) return null;
    const config = this.getSectorConfig(sectorKeyOrName);
    const needle = categoryNameOrId.toLowerCase().trim();

    return (
      config.categories.find(
        (c) =>
          c.id.toLowerCase() === needle ||
          c.name.toLowerCase() === needle ||
          c.name.toLowerCase().includes(needle) ||
          needle.includes(c.id.toLowerCase())
      ) || null
    );
  },

  /**
   * Get all 50 sector JSON configurations mapped by sectorId
   */
  getAllSectorConfigs(): Record<BusinessSectorId, SectorDetailConfig> {
    return SECTOR_JSON_MAP;
  },

  /**
   * Get terminology for a sector or user
   */
  getTerminology(userOrSector?: User | string | null): SectorTerminology {
    const config = this.getUserSectorConfig(
      typeof userOrSector === "string" ? null : userOrSector
    );
    if (typeof userOrSector === "string") {
      return this.getSectorConfig(userOrSector).terminology;
    }
    return config.terminology;
  },

  /**
   * Get 6-tier hierarchy labels for a sector or user
   */
  getHierarchyBands(userOrSector?: User | string | null): SectorHierarchyBandConfig {
    if (typeof userOrSector === "string") {
      return this.getSectorConfig(userOrSector).hierarchyBands;
    }
    return this.getUserSectorConfig(userOrSector).hierarchyBands;
  },

  /**
   * Get tailored departments for a sector or user
   */
  getDepartments(userOrSector?: User | string | null): string[] {
    if (typeof userOrSector === "string") {
      return this.getSectorConfig(userOrSector).departments;
    }
    return this.getUserSectorConfig(userOrSector).departments;
  },

  /**
   * Get post groups for a sector or user
   */
  getPostGroups(
    userOrSector?: User | string | null
  ): { groupName: string; posts: string[] }[] {
    if (typeof userOrSector === "string") {
      return this.getSectorConfig(userOrSector).postGroups;
    }
    return this.getUserSectorConfig(userOrSector).postGroups;
  },

  /**
   * Get tailored KPIs for a sector or user
   */
  getKpis(userOrSector?: User | string | null): SectorKpi[] {
    if (typeof userOrSector === "string") {
      return this.getSectorConfig(userOrSector).kpis;
    }
    return this.getUserSectorConfig(userOrSector).kpis;
  },

  /**
   * Check if a module is enabled in the sector's JSON configuration
   */
  isModuleEnabled(
    module: PermissionModule,
    userOrSector?: User | string | null
  ): boolean {
    const config =
      typeof userOrSector === "string"
        ? this.getSectorConfig(userOrSector)
        : this.getUserSectorConfig(userOrSector);

    const modConfig = config.modules[module];
    if (modConfig) {
      return modConfig.enabled;
    }
    return true;
  },

  /**
   * Get module title and badge from the sector's JSON
   */
  getModuleDisplayInfo(
    module: PermissionModule,
    defaultTitle: string,
    defaultBadge: string | null,
    userOrSector?: User | string | null
  ): { title: string; badge: string | null; description?: string } {
    const config =
      typeof userOrSector === "string"
        ? this.getSectorConfig(userOrSector)
        : this.getUserSectorConfig(userOrSector);

    const modConfig = config.modules[module];
    return {
      title: modConfig?.customTitle || defaultTitle,
      badge: modConfig?.customBadge !== undefined ? modConfig.customBadge : defaultBadge,
      description: modConfig?.description,
    };
  },

  /**
   * Persist active sector and category into localStorage
   */
  setActiveSectorAndCategory(sectorKey: string, categoryName?: string): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_ACTIVE_SECTOR_KEY, sectorKey);
      if (categoryName) {
        localStorage.setItem(STORAGE_ACTIVE_CATEGORY_KEY, categoryName);
      }
      window.dispatchEvent(
        new CustomEvent("hrms_sector_config_updated", {
          detail: { sectorKey, categoryName },
        })
      );
    } catch (e) {
      console.error("Failed to persist sector config in localStorage", e);
    }
  },
};
