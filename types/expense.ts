export type ExpenseCategory =
  | "Travel & Fuel"
  | "Meals & Dining"
  | "Office Supplies & Hardware"
  | "Software & Subscriptions"
  | "Training & Certifications"
  | "Medical & Wellness";

export type ExpenseStatus = "pending" | "approved" | "reimbursed" | "rejected";

export type PolicyViolationType =
  | "duplicate_invoice"
  | "exceeds_cap"
  | "missing_gst"
  | "weekend_dining";

export interface MileageDetails {
  distanceKm: number;
  ratePerKm: number;
  vehicleType: "two_wheeler" | "four_wheeler" | "electric_ev";
  fromLocation: string;
  toLocation: string;
}

export interface ExpenseClaim {
  id: string;
  claimNumber?: string;
  employeeId: string;
  employeeName: string;
  employeeAvatar?: string;
  department: string;
  category: ExpenseCategory;
  amount: number;
  currency?: "INR" | "USD" | "EUR" | "GBP" | "AED";
  exchangeRate?: number;
  amountInInr?: number;
  taxAmount?: number;
  merchantGstin?: string;
  invoiceDate: string;
  merchantName: string;
  description: string;
  receiptUrl?: string;
  isMileageClaim?: boolean;
  mileage?: MileageDetails;
  status: ExpenseStatus;
  policyFlags?: PolicyViolationType[];
  approvedBy?: string;
  approvedDate?: string;
  reimbursedDate?: string;
  rejectionReason?: string;
  payrollBatchId?: string;
  createdAt: string;
}

export interface TravelAdvance {
  id: string;
  advanceNumber: string;
  employeeId: string;
  employeeName: string;
  department: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  purpose: string;
  estimatedLodging: number;
  estimatedMeals: number;
  estimatedTransport: number;
  totalRequested: number;
  approvedAmount?: number;
  status: "pending" | "approved" | "disbursed" | "reconciled" | "rejected";
  disbursedDate?: string;
  createdAt: string;
}

export interface CorporateCardTransaction {
  id: string;
  cardLast4: string;
  cardNetwork: "VISA" | "MASTERCARD" | "AMEX";
  cardholderName: string;
  merchant: string;
  amount: number;
  currency: string;
  transactionDate: string;
  category: ExpenseCategory;
  matchStatus: "matched" | "unmatched" | "disputed";
  matchedClaimId?: string;
}

export interface ExpensePolicyRule {
  id: string;
  category: ExpenseCategory;
  dailyCap: number;
  monthlyCap: number;
  requiresReceiptOver: number;
  requiresPreApproval: boolean;
  notes: string;
}

export interface DepartmentExpenseBudget {
  departmentId: string;
  departmentName: string;
  allocatedBudget: number;
  spentAmount: number;
  pendingAmount: number;
  burnRatePercent: number;
}
