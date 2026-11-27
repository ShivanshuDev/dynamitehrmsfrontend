export interface Department {
  id: string;
  name: string;
  code: string;
  headId?: string;
  headName: string;
  headDesignation?: string;
  headAvatar?: string;
  hrPartnerId?: string;
  hrPartnerName?: string;
  hrPartnerEmail?: string;
  hrPartnerAvatar?: string;
  employeeCount: number;
  annualBudget: number;
  location: string;
  description: string;
  createdAt: string;
  colorTheme?: string;
  companyId?: string;
}

export interface CreateDepartmentDTO {
  name: string;
  code: string;
  headId?: string;
  headName: string;
  headDesignation?: string;
  hrPartnerId?: string;
  hrPartnerName?: string;
  hrPartnerEmail?: string;
  annualBudget: number;
  location: string;
  description: string;
  companyId?: string;
}

