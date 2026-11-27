"use client";

import {
  GatePass,
  GatePassItem,
  VisitorPass,
  ContractorBadge,
  TurnstileZone,
  BlacklistedCard,
  GatePassType,
  GatePassStatus,
  VisitorPurpose,
  VisitorStatus,
} from "@/types/gatepass";
import { kafkaService } from "@/lib/kafka/kafka.service";
import { companyService } from "./company.service";
import { apiClient } from "./api";

const DEFAULT_TURNSTILE_ZONES: TurnstileZone[] = [
  { id: "zone-1", code: "GATE-01", zoneName: "Main Entrance Turnstiles", securityLevel: "Level 2 - Staff Only", readersOnline: 4, activeCardHolders: 142, description: "Primary employee and visitor entry gate" },
  { id: "zone-2", code: "DC-01", zoneName: "Server Room & Data Vault", securityLevel: "Level 4 - High Security", readersOnline: 2, activeCardHolders: 12, description: "Restricted tier-3 server rack vault" },
];

class GatePassService {
  private _gatePassesCache: Record<string, GatePass[]> = {};
  private _visitorPassesCache: Record<string, VisitorPass[]> = {};
  private _blacklistedCache: Record<string, BlacklistedCard[]> = {};
  private _loadingCompanies: Set<string> = new Set();

  private isBrowser(): boolean {
    return typeof window !== "undefined";
  }

  private getActiveCompanyId(): string {
    if (!this.isBrowser()) return "comp-it-01";
    try {
      const comp = companyService.getCurrentCompanySync();
      return comp?.id || "comp-it-01";
    } catch {
      return "comp-it-01";
    }
  }

  public async fetchGatePassData(companyId?: string): Promise<GatePass[]> {
    const compId = companyId || this.getActiveCompanyId();
    try {
      const res = await apiClient.get(`/features/gatepass`, {
        params: { companyId: compId },
      });
      const data = res.data?.data || [];
      this._gatePassesCache[compId] = data;

      if (this.isBrowser()) {
        window.dispatchEvent(new CustomEvent("hrms_gatepass_updated", { detail: { companyId: compId } }));
      }
      return data;
    } catch (err) {
      console.error("Failed to fetch gate passes from database:", err);
      return this._gatePassesCache[compId] || [];
    }
  }

  // --- Gate Passes ---
  public getGatePasses(): GatePass[] {
    const compId = this.getActiveCompanyId();
    if (!this._gatePassesCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchGatePassData(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }
    return this._gatePassesCache[compId] || [];
  }

  public createGatePass(
    dto: Omit<GatePass, "id" | "passNumber" | "status" | "qrPayload" | "createdAt">
  ): GatePass {
    const compId = this.getActiveCompanyId();
    const list = this.getGatePasses();
    const count = list.length + 101;
    const newPass: GatePass = {
      ...dto,
      id: "gp-" + Date.now(),
      passNumber: `GP-2026-${count.toString().padStart(4, "0")}`,
      status: "PENDING_APPROVAL",
      qrPayload: `GATEPASS-V2:GP-2026-${count}:${dto.type.toUpperCase()}:${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    if (!this._gatePassesCache[compId]) this._gatePassesCache[compId] = [];
    this._gatePassesCache[compId].unshift(newPass);

    apiClient
      .post(`/features/gate-passes`, { ...newPass, companyId: compId })
      .catch((err) => console.error("Error creating gate pass in database:", err));

    return newPass;
  }

  public approveGatePass(id: string, approverName: string): GatePass {
    const compId = this.getActiveCompanyId();
    const list = this.getGatePasses();
    const target = list.find((gp) => gp.id === id);
    if (target) {
      target.status = "APPROVED";
      target.approverName = approverName;
      target.approvedAt = new Date().toISOString();
      apiClient.put(`/features/gate-passes/${id}`, target).catch(() => {});
      return target;
    }
    throw new Error("Gatepass not found");
  }

  public rejectGatePass(id: string, reason: string): GatePass {
    const compId = this.getActiveCompanyId();
    const list = this.getGatePasses();
    const target = list.find((gp) => gp.id === id);
    if (target) {
      target.status = "REJECTED";
      target.remarks = reason;
      apiClient.put(`/features/gate-passes/${id}`, target).catch(() => {});
      return target;
    }
    throw new Error("Gatepass not found");
  }

  public securityCheckOut(id: string, guardName: string): GatePass {
    const compId = this.getActiveCompanyId();
    const list = this.getGatePasses();
    const target = list.find((gp) => gp.id === id);
    if (target) {
      target.status = "CHECKED_OUT";
      target.securityGuardName = guardName;
      target.checkedOutAt = new Date().toISOString();
      apiClient.put(`/features/gate-passes/${id}`, target).catch(() => {});
      return target;
    }
    throw new Error("Gatepass not found");
  }

  public securityCheckIn(id: string, returnRemarks?: string): GatePass {
    const compId = this.getActiveCompanyId();
    const list = this.getGatePasses();
    const target = list.find((gp) => gp.id === id);
    if (target) {
      target.status = "RETURNED";
      target.actualReturnDate = new Date().toISOString();
      if (returnRemarks) target.remarks = returnRemarks;
      apiClient.put(`/features/gate-passes/${id}`, target).catch(() => {});
      return target;
    }
    throw new Error("Gatepass not found");
  }

  // --- Visitor Passes ---
  public getVisitorPasses(): VisitorPass[] {
    const compId = this.getActiveCompanyId();
    return this._visitorPassesCache[compId] || [];
  }

  public getVisitors(): VisitorPass[] {
    return this.getVisitorPasses();
  }

  public preRegisterVisitor(
    dto: Omit<VisitorPass, "id" | "badgeNumber" | "qrPayload" | "createdAt" | "status">
  ): VisitorPass {
    const compId = this.getActiveCompanyId();
    const list = this.getVisitorPasses();
    const badgeNum = `V-2026-${(list.length + 101).toString().padStart(4, "0")}`;
    const newVisitor: VisitorPass = {
      ...dto,
      id: "vis-" + Date.now(),
      badgeNumber: badgeNum,
      status: "PRE_REGISTERED",
      qrPayload: `VISITOR:${badgeNum}:${dto.visitorName}:${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    if (!this._visitorPassesCache[compId]) this._visitorPassesCache[compId] = [];
    this._visitorPassesCache[compId].unshift(newVisitor);

    return newVisitor;
  }

  public registerVisitor(
    dto: Omit<VisitorPass, "id" | "badgeNumber" | "qrPayload" | "createdAt" | "status">
  ): VisitorPass {
    return this.preRegisterVisitor(dto);
  }

  public checkInVisitor(id: string, badgeRfidTag?: string): VisitorPass {
    const compId = this.getActiveCompanyId();
    const list = this.getVisitorPasses();
    const target = list.find((v) => v.id === id);
    if (target) {
      target.status = "CHECKED_IN";
      target.checkedInAt = new Date().toISOString();
      target.actualCheckIn = target.checkedInAt;
      if (badgeRfidTag) target.badgeRfidTag = badgeRfidTag;
      return target;
    }
    throw new Error("Visitor not found");
  }

  public checkOutVisitor(id: string): VisitorPass {
    const compId = this.getActiveCompanyId();
    const list = this.getVisitorPasses();
    const target = list.find((v) => v.id === id);
    if (target) {
      target.status = "CHECKED_OUT";
      target.checkedOutAt = new Date().toISOString();
      target.actualCheckOut = target.checkedOutAt;
      return target;
    }
    throw new Error("Visitor not found");
  }

  public getContractorBadges(): ContractorBadge[] {
    return [];
  }

  public getContractors(): ContractorBadge[] {
    return this.getContractorBadges();
  }

  public getTurnstileZones(): TurnstileZone[] {
    return DEFAULT_TURNSTILE_ZONES;
  }

  public getBlacklistedCards(): BlacklistedCard[] {
    const compId = this.getActiveCompanyId();
    return this._blacklistedCache[compId] || [];
  }

  public activateKillSwitch(
    cardRfid: string,
    holderName: string,
    holderType: "EMPLOYEE" | "VISITOR" | "CONTRACTOR",
    reason: "REPORTED_LOST" | "EMPLOYEE_TERMINATED" | "SECURITY_BREACH_SUSPECT" | "DAMAGED",
    blacklistedBy: string
  ): BlacklistedCard {
    const compId = this.getActiveCompanyId();
    const newCard: BlacklistedCard = {
      id: "blk-" + Date.now(),
      cardRfid,
      holderName,
      holderType,
      reason,
      blacklistedAt: new Date().toISOString(),
      blacklistedBy,
      killSwitchActive: true,
    };
    if (!this._blacklistedCache[compId]) this._blacklistedCache[compId] = [];
    this._blacklistedCache[compId].unshift(newCard);
    return newCard;
  }

  public reinstateCard(id: string): void {
    const compId = this.getActiveCompanyId();
    if (this._blacklistedCache[compId]) {
      this._blacklistedCache[compId] = this._blacklistedCache[compId].filter((b) => b.id !== id);
    }
  }

  public toggleCardKillSwitch(id: string, active: boolean, _adminName = "System Admin"): BlacklistedCard {
    const compId = this.getActiveCompanyId();
    const list = this.getBlacklistedCards();
    const target = list.find((b) => b.id === id);
    if (target) {
      target.killSwitchActive = active;
      return target;
    }
    throw new Error("Card not found");
  }
}

export const gatePassService = new GatePassService();
