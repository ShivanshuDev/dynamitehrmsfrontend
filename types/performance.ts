export type OkrScope = "company" | "department" | "individual";
export type OkrStatus = "on_track" | "at_risk" | "behind" | "completed";
export type AppraisalStatus = "submitted" | "manager_review" | "completed";

export interface OkrObjective {
  id: string;
  title: string;
  description: string;
  scope: OkrScope;
  department?: string;
  ownerName: string;
  progress: number; // 0-100%
  keyResultsCount: number;
  dueDate: string;
  status: OkrStatus;
  quarter: string;
}

export interface AppraisalReview {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeAvatar?: string;
  department: string;
  cycleName: string;
  selfRating: number; // 1-5
  managerRating: number; // 1-5
  status: AppraisalStatus;
  strengths: string;
  growthAreas: string;
  feedback: string;
  recommendedIncrementPercent?: number;
  promotionNominated: boolean;
  reviewedAt: string;
}
