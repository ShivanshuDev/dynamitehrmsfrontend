"use client";

import { CompanyProfile } from "@/types/company";

/**
 * FeatureSeederService (No-Op)
 * All feature data (Chat, Expenses, Tasks, Recruitment, Offboarding, Performance,
 * Helpdesk, Broadcast, Assets, GatePass, Transfers) is now fully persisted in
 * MongoDB Atlas and PostgreSQL databases. LocalStorage seeding has been deprecated and disabled.
 */
export class FeatureSeederService {
  private static instance: FeatureSeederService;

  public static getInstance(): FeatureSeederService {
    if (!FeatureSeederService.instance) {
      FeatureSeederService.instance = new FeatureSeederService();
    }
    return FeatureSeederService.instance;
  }

  public seedAllFeaturesForCompany(_company?: CompanyProfile, _force: boolean = false): void {
    // No-op: Data is loaded live from MongoDB Atlas and PostgreSQL
  }

  public ensureFeaturesSeededForCurrentCompany(): void {
    // No-op: Data is loaded live from MongoDB Atlas and PostgreSQL
  }

  public purgeAllFeatureData(): void {
    // No-op: Database records are managed by the enterprise backend
  }

  public reseedCurrentCompany(_force: boolean = true): void {
    // No-op
  }
}

export const featureSeederService = FeatureSeederService.getInstance();
