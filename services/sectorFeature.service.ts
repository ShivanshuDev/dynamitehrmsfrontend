import { PermissionModule } from "@/lib/permissions";
import { NavigationItem } from "@/constants/navigation";
import { QuickActionItem } from "@/components/dashboard/QuickActions";
import { sectorConfigService } from "./sectorConfig.service";

export interface SectorModuleConfig {
  enabled: boolean;
  customTitle?: string;
  customBadge?: string | null;
  description?: string;
}

export interface SectorFeatureProfile {
  sectorKey: string;
  name: string;
  modules: Partial<Record<PermissionModule, SectorModuleConfig>>;
}

const STORAGE_CUSTOM_FEATURE_OVERRIDES = "weardynamite_company_feature_flags";

export const sectorFeatureService = {
  /**
   * Resolves the active sector profile key safely using sectorConfigService
   */
  resolveSectorKey(sectorNameOrId?: string): string {
    return sectorConfigService.resolveSectorKey(sectorNameOrId);
  },

  /**
   * Get custom feature flags toggled by the admin for the current company
   */
  getCustomFeatureOverrides(): Partial<Record<PermissionModule, boolean>> {
    if (typeof window === "undefined") return {};
    try {
      const stored = localStorage.getItem(STORAGE_CUSTOM_FEATURE_OVERRIDES);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  },

  /**
   * Save customized feature overrides
   */
  saveCustomFeatureOverrides(overrides: Partial<Record<PermissionModule, boolean>>): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_CUSTOM_FEATURE_OVERRIDES, JSON.stringify(overrides));
      window.dispatchEvent(new CustomEvent("hrms_sector_features_updated"));
    } catch (e) {
      console.error("Failed to save feature overrides", e);
    }
  },

  /**
   * Reset custom feature overrides back to sector capability defaults
   */
  resetCustomFeatureOverrides(): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.removeItem(STORAGE_CUSTOM_FEATURE_OVERRIDES);
      window.dispatchEvent(new CustomEvent("hrms_sector_features_updated"));
    } catch (e) {
      console.error("Failed to reset feature overrides", e);
    }
  },

  /**
   * Check whether a specific module is enabled for the active business sector & company (via sector JSON)
   */
  isModuleEnabled(module: PermissionModule, sectorNameOrId?: string): boolean {
    // 1. Check custom company overrides first
    const overrides = this.getCustomFeatureOverrides();
    if (typeof overrides[module] === "boolean") {
      return overrides[module]!;
    }

    // 2. Fetch directly from the 50-sector JSON configuration
    return sectorConfigService.isModuleEnabled(module, sectorNameOrId);
  },

  /**
   * Get dynamic display information (Title, Badge, Description) tailored for the active sector JSON
   */
  getModuleDisplayInfo(
    module: PermissionModule,
    defaultTitle: string,
    defaultBadge: string | null,
    sectorNameOrId?: string
  ): { title: string; badge: string | null; description?: string } {
    return sectorConfigService.getModuleDisplayInfo(
      module,
      defaultTitle,
      defaultBadge,
      sectorNameOrId
    );
  },

  /**
   * Filter navigation items for the Sidebar based on the active sector JSON
   * Preserves the exact original tab names and badges as configured
   */
  filterNavigationItems(
    items: NavigationItem[],
    sectorNameOrId?: string
  ): NavigationItem[] {
    return items.filter((item) => this.isModuleEnabled(item.module, sectorNameOrId));
  },

  /**
   * Filter and customize Dashboard Quick Actions based on enabled modules in the sector JSON
   */
  filterQuickActions(
    actions: QuickActionItem[],
    sectorNameOrId?: string
  ): QuickActionItem[] {
    return actions.filter((action) => {
      // Map action routes to modules
      if (action.href.includes("/employee") && !this.isModuleEnabled("employee", sectorNameOrId)) return false;
      if (action.href.includes("/tasks") && !this.isModuleEnabled("tasks", sectorNameOrId)) return false;
      if (action.href.includes("/leave") && !this.isModuleEnabled("leave", sectorNameOrId)) return false;
      if (action.href.includes("/attendance") && !this.isModuleEnabled("attendance", sectorNameOrId)) return false;
      if (action.href.includes("/payroll") && !this.isModuleEnabled("payroll", sectorNameOrId)) return false;
      if (action.href.includes("/recruitment") && !this.isModuleEnabled("recruitment", sectorNameOrId)) return false;
      if (action.href.includes("/assets") && !this.isModuleEnabled("assets", sectorNameOrId)) return false;
      if (action.href.includes("/broadcast") && !this.isModuleEnabled("broadcast", sectorNameOrId)) return false;
      if (action.href.includes("/expenses") && !this.isModuleEnabled("expenses", sectorNameOrId)) return false;
      return true;
    });
  },

  /**
   * Get all configurable modules for the active sector using its dedicated JSON config
   */
  getAllModulesForSector(sectorNameOrId?: string): Array<{
    module: PermissionModule;
    title: string;
    badge: string | null;
    enabled: boolean;
  }> {
    const config = sectorConfigService.getSectorConfig(sectorNameOrId);
    const overrides = this.getCustomFeatureOverrides();

    const allKeys: PermissionModule[] = [
      "dashboard",
      "employee",
      "department",
      "attendance",
      "leave",
      "payroll",
      "tasks",
      "assets",
      "id_card",
      "recruitment",
      "performance",
      "expenses",
      "offboarding",
      "broadcast",
      "chat",
      "reports",
      "helpdesk",
    ];

    return allKeys.map((mod) => {
      const cfg = config.modules[mod];
      const isEnabled = typeof overrides[mod] === "boolean" ? overrides[mod]! : (cfg?.enabled ?? true);
      const title = cfg?.customTitle || mod.charAt(0).toUpperCase() + mod.slice(1);
      const badge = cfg?.customBadge || null;
      return {
        module: mod,
        title,
        badge,
        enabled: isEnabled,
      };
    });
  },
};
