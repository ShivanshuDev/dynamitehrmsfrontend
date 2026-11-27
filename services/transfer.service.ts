import { apiClient } from "./api";
import {
  BranchTransferRequest,
  CreateTransferRequestDTO,
  ReviewTransferDTO,
  TransferRequestStatus,
  TransferInfoHistoryItem,
} from "@/types/transfer";
import { RoleAccessUser, isSelfTransfer } from "@/lib/permissions";
import { employeeService } from "./employee.service";
import { companyService } from "./company.service";

class TransferService {
  private _transfersCache: Record<string, BranchTransferRequest[]> = {};
  private _loadingCompanies: Set<string> = new Set();

  private getActiveCompanyId(): string {
    if (typeof window === "undefined") return "comp-it-01";
    try {
      const comp = companyService.getCurrentCompanySync();
      return comp?.id || "comp-it-01";
    } catch {
      return "comp-it-01";
    }
  }

  public async fetchTransfers(companyId?: string): Promise<BranchTransferRequest[]> {
    const compId = companyId || this.getActiveCompanyId();
    try {
      const res = await apiClient.get(`/features/transfers`, {
        params: { companyId: compId },
      });
      const data = res.data?.data || [];
      this._transfersCache[compId] = data;
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("hrms_transfers_updated", { detail: { companyId: compId } }));
      }
      return data;
    } catch (err) {
      console.error("Failed to fetch transfers from database:", err);
      return this._transfersCache[compId] || [];
    }
  }

  public getStoredRequests(): BranchTransferRequest[] {
    const compId = this.getActiveCompanyId();
    if (!this._transfersCache[compId] && !this._loadingCompanies.has(compId)) {
      this._loadingCompanies.add(compId);
      this.fetchTransfers(compId).finally(() => {
        this._loadingCompanies.delete(compId);
      });
    }
    return this._transfersCache[compId] || [];
  }

  public async getTransferRequests(params: {
    branchId?: string;
    branchCompanyId?: string;
    isGlobal?: boolean;
    status?: string;
    type?: "all" | "incoming" | "outgoing";
    search?: string;
  }): Promise<{ data: BranchTransferRequest[]; total: number; pendingCount: number }> {
    const compId = this.getActiveCompanyId();
    let requests = await this.fetchTransfers(compId);

    if (!params.isGlobal && (params.branchId || params.branchCompanyId)) {
      requests = requests.filter((r) => {
        const matchesIncoming =
          (params.branchId && r.toBranchId === params.branchId) ||
          (params.branchCompanyId && r.toBranchCompanyId === params.branchCompanyId);
        const matchesOutgoing =
          (params.branchId && r.fromBranchId === params.branchId) ||
          (params.branchCompanyId && r.fromBranchCompanyId === params.branchCompanyId);

        if (params.type === "incoming") return matchesIncoming;
        if (params.type === "outgoing") return matchesOutgoing;
        return matchesIncoming || matchesOutgoing;
      });
    } else {
      if (params.type === "incoming" && params.branchId) {
        requests = requests.filter((r) => r.toBranchId === params.branchId);
      } else if (params.type === "outgoing" && params.branchId) {
        requests = requests.filter((r) => r.fromBranchId === params.branchId);
      }
    }

    if (params.status && params.status !== "all") {
      requests = requests.filter((r) => r.status === params.status);
    }

    if (params.search && params.search.trim()) {
      const q = params.search.toLowerCase().trim();
      requests = requests.filter(
        (r) =>
          r.employeeName.toLowerCase().includes(q) ||
          r.employeeCode.toLowerCase().includes(q) ||
          r.fromBranchName.toLowerCase().includes(q) ||
          r.toBranchName.toLowerCase().includes(q) ||
          r.fromBranchCompanyId.toLowerCase().includes(q) ||
          r.toBranchCompanyId.toLowerCase().includes(q) ||
          r.reason.toLowerCase().includes(q)
      );
    }

    const pendingCount = requests.filter((r) => r.status === "pending").length;

    return {
      data: requests,
      total: requests.length,
      pendingCount,
    };
  }

  public getActiveTransferByEmployeeId(employeeId: string): BranchTransferRequest | null {
    const requests = this.getStoredRequests();
    return (
      requests.find(
        (r) =>
          r.employeeId === employeeId &&
          (r.status === "pending" || r.status === "on_hold" || r.status === "need_more_info")
      ) || null
    );
  }

  public async createTransferRequest(
    dto: CreateTransferRequestDTO,
    user: RoleAccessUser
  ): Promise<BranchTransferRequest> {
    const employees = employeeService.getStoredEmployees();
    const employee = employees.find((e) => e.id === dto.employeeId);
    if (!employee) throw new Error("Employee record not found");

    if (isSelfTransfer(user, employee)) {
      throw new Error(
        "Self-transfer requests are prohibited by company policy. Transfer requests can only be initiated by your Branch Administrator or Super Admin."
      );
    }

    const active = this.getActiveTransferByEmployeeId(dto.employeeId);
    if (active) {
      throw new Error(
        `An active transfer request (${active.status.replace("_", " ")}) to ${active.toBranchName} is already open for this employee.`
      );
    }

    const branches = companyService.getStoredBranches();
    const fromBranch = branches.find((b) => b.id === employee.branchId) || {
      id: employee.branchId || "br-blr-hq",
      branchCompanyId: employee.branchCompanyId || "CMP-BLR-001",
      name: employee.branchName || "Main Campus HQ",
    };

    const toBranch = branches.find((b) => b.id === dto.targetBranchId) || {
      id: dto.targetBranchId,
      branchCompanyId: dto.targetBranchCompanyId,
      name: dto.targetBranchName,
    };

    if (fromBranch.id === toBranch.id || fromBranch.branchCompanyId === toBranch.branchCompanyId) {
      throw new Error("Destination branch cannot be the employee's current operating branch.");
    }

    const compId = this.getActiveCompanyId();
    const newRequest: BranchTransferRequest = {
      id: "tr-" + Date.now(),
      employeeId: employee.id,
      employeeName: employee.name,
      employeeCode: employee.employeeId,
      employeeAvatar: employee.avatar,
      employeeDesignation: employee.designation,
      currentDepartment: employee.department,
      companyId: compId,

      fromBranchId: fromBranch.id,
      fromBranchCompanyId: fromBranch.branchCompanyId,
      fromBranchName: fromBranch.name || (fromBranch as any).branchName || "Origin Branch",
      requestedByUserId: user.id || "admin-user",
      requestedByName: user.name || "System Admin",
      requestedByRole: user.role || "admin",
      requestedAt: new Date().toISOString(),

      toBranchId: toBranch.id,
      toBranchCompanyId: toBranch.branchCompanyId,
      toBranchName: toBranch.name || (toBranch as any).branchName || dto.targetBranchName,
      proposedDepartment: dto.newDepartment || employee.department,
      proposedManagerName: dto.newManagerName || employee.managerName,

      effectiveDate: dto.effectiveDate,
      reason: dto.reason,
      notes: dto.notes,

      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (!this._transfersCache[compId]) this._transfersCache[compId] = [];
    this._transfersCache[compId].unshift(newRequest);

    apiClient
      .post(`/features/branch-transfers`, { ...newRequest, companyId: compId })
      .catch((err) => console.error("Error creating branch transfer in database:", err));

    return newRequest;
  }

  public async reviewTransferRequest(
    requestId: string,
    review: ReviewTransferDTO,
    user: RoleAccessUser
  ): Promise<BranchTransferRequest> {
    const compId = this.getActiveCompanyId();
    const requests = this.getStoredRequests();
    const index = requests.findIndex((r) => r.id === requestId);
    if (index === -1) throw new Error("Transfer request not found");

    const req = requests[index];
    const infoHistory = req.infoHistory || [];
    if (review.status === "need_more_info") {
      infoHistory.push({
        id: "inf-" + Date.now(),
        requestedAt: new Date().toISOString(),
        requestedByName: user.name || "Branch Reviewer",
        requestedByRole: user.role || "admin",
        question: review.remarks,
      });
    }

    const updatedRequest: BranchTransferRequest = {
      ...req,
      status: review.status,
      reviewRemarks: review.remarks,
      reviewedByUserId: user.id || "reviewer",
      reviewedByName: user.name || "Reviewer",
      reviewedByRole: user.role || "admin",
      reviewedAt: new Date().toISOString(),
      infoHistory,
      updatedAt: new Date().toISOString(),
    };

    if (review.status === "transferred") {
      try {
        await employeeService.updateEmployee(req.employeeId, {
          branchId: req.toBranchId,
          branchCompanyId: req.toBranchCompanyId,
          branchName: req.toBranchName,
          department: req.proposedDepartment,
          workLocation: req.toBranchName,
        } as any);
      } catch (err) {
        console.warn("Could not relocate employee in employee service:", err);
      }
    }

    requests[index] = updatedRequest;
    this._transfersCache[compId] = [...requests];

    apiClient
      .put(`/features/branch-transfers/${requestId}`, updatedRequest)
      .catch((err) => console.error("Error updating transfer request in database:", err));

    return updatedRequest;
  }

  public async cancelTransferRequest(requestId: string, user: RoleAccessUser): Promise<BranchTransferRequest> {
    return this.reviewTransferRequest(
      requestId,
      {
        status: "cancelled",
        remarks: "Cancelled by requesting branch authority / super administrator.",
      },
      user
    );
  }

  public async submitMoreInfo(
    requestId: string,
    response: string,
    user: RoleAccessUser
  ): Promise<BranchTransferRequest> {
    const compId = this.getActiveCompanyId();
    const requests = this.getStoredRequests();
    const index = requests.findIndex((r) => r.id === requestId);
    if (index === -1) throw new Error("Transfer request not found");

    const req = requests[index];
    const infoHistory = req.infoHistory || [];
    if (infoHistory.length > 0) {
      infoHistory[infoHistory.length - 1].response = response;
      infoHistory[infoHistory.length - 1].respondedAt = new Date().toISOString();
      infoHistory[infoHistory.length - 1].respondedByName = user.name || "Branch Representative";
    }

    const updatedRequest: BranchTransferRequest = {
      ...req,
      status: "pending",
      notes: (req.notes ? req.notes + "\n\n" : "") + `[Additional Info by ${user.name}]: ${response}`,
      infoHistory,
      updatedAt: new Date().toISOString(),
    };

    requests[index] = updatedRequest;
    this._transfersCache[compId] = [...requests];

    apiClient
      .put(`/features/branch-transfers/${requestId}`, updatedRequest)
      .catch((err) => console.error("Error updating transfer in database:", err));

    return updatedRequest;
  }

  public async provideAdditionalInfo(
    requestId: string,
    response: string,
    user: RoleAccessUser
  ): Promise<BranchTransferRequest> {
    return this.submitMoreInfo(requestId, response, user);
  }
}

export const transferService = new TransferService();
