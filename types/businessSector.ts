export type BusinessSectorId =
  | "healthcare"
  | "education"
  | "real_estate"
  | "manufacturing"
  | "it"
  | "banking_finance"
  | "retail"
  | "ecommerce"
  | "hospitality"
  | "tourism_travel"
  | "food_beverage"
  | "automobile"
  | "agriculture"
  | "logistics_supply_chain"
  | "construction"
  | "telecommunications"
  | "energy_utilities"
  | "pharmaceutical"
  | "media_entertainment"
  | "advertising_marketing"
  | "legal_services"
  | "human_resources"
  | "government_public_sector"
  | "ngos_non_profit"
  | "textile_apparel"
  | "beauty_wellness"
  | "security_services"
  | "mining_metals"
  | "printing_publishing"
  | "electronics"
  | "chemicals"
  | "furniture_home_decor"
  | "sports"
  | "religious_organizations"
  | "aviation"
  | "marine_shipping"
  | "environment"
  | "research_development"
  | "event_management"
  | "home_services"
  | "professional_services"
  | "warehousing_industrial_parks"
  | "import_export"
  | "luxury_goods"
  | "consumer_goods_fmcg"
  | "renewable_energy"
  | "industrial_automation"
  | "bpo_kpo"
  | "data_centers_cloud"
  | "miscellaneous_commercial_sectors";

export interface BusinessSector {
  id: BusinessSectorId;
  name: string;
  icon?: string;
  badgeColor?: string;
  categories: string[];
}

export interface SectorPostGroup {
  group: string;
  posts: string[];
}

export interface SectorHierarchyBandConfig {
  executiveLabel: string;
  managerLabel: string;
  leadLabel: string;
  specialistLabel: string;
  associateLabel: string;
  traineeLabel: string;
}

export interface SectorConfig {
  id: BusinessSectorId;
  name: string;
  categories: string[];
  departmentPresets: string[];
  postGroups: SectorPostGroup[];
  hierarchyLabels: SectorHierarchyBandConfig;
}

export interface SectorCategoryDetailConfig {
  id: string;
  name: string;
  description: string;
  recommendedModules?: string[];
  specializedDepartments?: string[];
  specializedDesignations?: string[];
  regulatoryCompliance?: string[];
}

export interface SectorTerminology {
  memberTitle: string;
  unitTitle: string;
  taskTitle: string;
  assetTitle: string;
  clientTitle: string;
}

export interface SectorKpi {
  label: string;
  unit: string;
  target: string;
}

export interface SectorModuleConfig {
  enabled: boolean;
  customTitle?: string;
  customBadge?: string | null;
  description?: string;
}

export interface SectorDetailConfig {
  sectorId: BusinessSectorId;
  sectorName: string;
  icon?: string;
  badgeColor?: string;
  categories: SectorCategoryDetailConfig[];
  modules: Record<string, SectorModuleConfig>;
  departments: string[];
  hierarchyBands: SectorHierarchyBandConfig;
  postGroups: { groupName: string; posts: string[] }[];
  terminology: SectorTerminology;
  kpis: SectorKpi[];
}
