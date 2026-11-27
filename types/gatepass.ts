export type GatePassType =
  | "material_returnable"
  | "material_non_returnable"
  | "personal_exit"
  | "contractor_dispatch";

export type GatePassStatus =
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "CHECKED_OUT"
  | "RETURNED"
  | "OVERDUE"
  | "REJECTED";

export interface GatePassItem {
  id: string;
  itemName: string;
  quantity: number;
  unit: string;
  serialNumber?: string;
  assetTag?: string;
  remarks?: string;
}

export interface GatePass {
  id: string;
  passNumber: string;
  type: GatePassType;
  status: GatePassStatus;
  requesterId: string;
  requesterName: string;
  requesterDept: string;
  requesterEmail?: string;
  destination: string;
  carrierType: "hand_carry" | "company_vehicle" | "courier_logistics" | "personal_vehicle";
  vehicleNumber?: string;
  driverName?: string;
  driverPhone?: string;
  items: GatePassItem[];
  purpose: string;
  expectedReturnDate?: string;
  actualReturnDate?: string;
  approverName?: string;
  approvedAt?: string;
  securityGuardName?: string;
  checkedOutAt?: string;
  checkedInAt?: string;
  qrPayload: string;
  createdAt: string;
  remarks?: string;
}

export type VisitorPurpose =
  | "client_meeting"
  | "interview"
  | "vendor_delivery"
  | "board_vip"
  | "auditor"
  | "maintenance";

export type VisitorStatus =
  | "PRE_REGISTERED"
  | "CHECKED_IN"
  | "CHECKED_OUT"
  | "EXPIRED";

export interface VisitorPass {
  id: string;
  badgeNumber: string;
  visitorName: string;
  visitorEmail?: string;
  visitorPhone: string;
  visitorCompany: string;
  visitorPhoto?: string;
  hostEmployeeId: string;
  hostEmployeeName: string;
  hostDepartment: string;
  purpose: VisitorPurpose;
  idProofType: "AADHAAR" | "PASSPORT" | "DRIVING_LICENSE" | "CORPORATE_ID";
  idProofNumber: string;
  ndaAccepted: boolean;
  passType: "GUEST_PASS" | "VIP_ACCESS" | "INTERVIEWEE" | "VENDOR_DAY_PASS";
  assignedZone: string;
  wifiToken?: string;
  qrPayload?: string;
  validFrom: string;
  validUntil: string;
  status: VisitorStatus;
  checkedInAt?: string;
  checkedOutAt?: string;
  actualCheckIn?: string;
  actualCheckOut?: string;
  badgeRfidTag?: string;
  badgeColor?: string;
  createdAt?: string;
}

export interface ContractorBadge {
  id: string;
  badgeNumber: string;
  name: string;
  contractorFirm: string;
  trade: string;
  photo?: string;
  validFrom: string;
  validUntil: string;
  safetyBriefingCompleted: boolean;
  supervisorName: string;
  supervisorPhone: string;
  status: "ACTIVE" | "EXPIRED" | "BLACKLISTED";
  rfidTag: string;
}

export interface TurnstileZone {
  id: string;
  zoneName: string;
  code: string;
  securityLevel: "Level 1 - Public" | "Level 2 - Staff Only" | "Level 3 - Restricted Tech" | "Level 4 - High Security";
  readersOnline: number;
  activeCardHolders: number;
  description: string;
}

export interface BlacklistedCard {
  id: string;
  cardRfid: string;
  holderName: string;
  holderType: "EMPLOYEE" | "VISITOR" | "CONTRACTOR";
  reason: "REPORTED_LOST" | "EMPLOYEE_TERMINATED" | "SECURITY_BREACH_SUSPECT" | "DAMAGED";
  blacklistedAt: string;
  blacklistedBy: string;
  killSwitchActive: boolean;
}
