export type OfferStatus = "draft" | "sent" | "accepted" | "declined" | "onboarded";

export interface OfferLetterItem {
  id: string;
  _id?: string;
  offerNumber: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  designation: string;
  departmentId: string;
  departmentName: string;
  employmentType: "full_time" | "part_time" | "contract" | "intern";
  ctc: number;
  basicSalary: number;
  hra: number;
  allowances: number;
  pfDeduction: number;
  taxDeduction: number;
  joiningDate: string;
  validUntil: string;
  status: OfferStatus;
  companyId: string;
  companyName: string;
  notes?: string;
  avatar?: string;
  reportingManager?: string;
  officeAddress?: string;
  workLocation?: string;
  probationPeriodMonths?: number;
  noticePeriodDays?: number;
  rolesResponsibilities?: string[];
  companyLogo?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  emergencyContact?: {
    name?: string;
    relationship?: string;
    phone?: string;
  };
  createdAt?: number;
  updatedAt?: number;
}

export interface CreateOfferPayload {
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  designation: string;
  departmentId: string;
  departmentName: string;
  employmentType: string;
  ctc: number;
  basicSalary: number;
  hra: number;
  allowances: number;
  pfDeduction: number;
  taxDeduction: number;
  joiningDate: string;
  validUntil: string;
  status?: OfferStatus;
  notes?: string;
  avatar?: string;
  reportingManager?: string;
  officeAddress?: string;
  workLocation?: string;
  probationPeriodMonths?: number;
  noticePeriodDays?: number;
  rolesResponsibilities?: string[];
  companyLogo?: string;
  street?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  emergencyName?: string;
  emergencyRelationship?: string;
  emergencyPhone?: string;
}
