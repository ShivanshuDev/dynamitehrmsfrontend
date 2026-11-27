export type TransferRequestStatus =
  | "pending"         // Awaiting target branch review and acceptance
  | "transferred"     // Accepted & executed by target branch or super admin
  | "on_hold"         // Placed on hold by target branch
  | "denied"          // Rejected by target branch
  | "need_more_info"  // Target branch asked for more details/handover docs
  | "cancelled";

export interface TransferInfoHistoryItem {
  id: string;
  requestedAt: string;
  requestedByName: string;
  requestedByRole: string;
  question: string;
  response?: string;
  respondedByName?: string;
  respondedAt?: string;
}

export interface BranchTransferRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  employeeAvatar?: string;
  employeeDesignation: string;
  currentDepartment: string;
  companyId: string;

  // Origin (Branch A - Requester)
  fromBranchId: string;
  fromBranchCompanyId: string;
  fromBranchName: string;
  requestedByUserId: string;
  requestedByName: string;
  requestedByRole: string;
  requestedAt: string;

  // Target (Branch B - Approver)
  toBranchId: string;
  toBranchCompanyId: string;
  toBranchName: string;
  proposedDepartment?: string;
  proposedManagerName?: string;

  // Transfer specifics
  effectiveDate: string;
  reason: string;
  notes?: string;

  // Review & Acceptance
  status: TransferRequestStatus;
  reviewRemarks?: string;
  reviewedByUserId?: string;
  reviewedByName?: string;
  reviewedByRole?: string;
  reviewedAt?: string;

  // Interactive Information Clarifications
  infoHistory?: TransferInfoHistoryItem[];

  createdAt: string;
  updatedAt: string;
}

export interface CreateTransferRequestDTO {
  employeeId: string;
  targetBranchId: string;
  targetBranchCompanyId: string;
  targetBranchName: string;
  effectiveDate: string;
  reason: string;
  notes?: string;
  newDepartment?: string;
  newManagerName?: string;
}

export interface ReviewTransferDTO {
  status: "transferred" | "on_hold" | "denied" | "need_more_info" | "cancelled";
  remarks: string;
  newDepartment?: string;
  newManagerName?: string;
}

export interface ProvideInfoDTO {
  response: string;
}
