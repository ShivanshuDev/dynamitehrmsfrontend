export type JobStatus = "active" | "draft" | "closed";
export type CandidateStage =
  | "applied"
  | "shortlisted"
  | "tech_interview"
  | "hr_round"
  | "offered"
  | "hired"
  | "rejected";

export interface JobOpening {
  id: string;
  title: string;
  department: string;
  location: string;
  type: "Full-Time" | "Part-Time" | "Contract" | "Remote";
  experience: string;
  salaryRange: string;
  openingsCount: number;
  applicantsCount: number;
  status: JobStatus;
  description: string;
  requirements: string[];
  createdAt: string;
  companyId?: string;
}

export interface Candidate {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  appliedJobId: string;
  appliedJobTitle: string;
  department: string;
  stage: CandidateStage;
  rating: number; // 1-5
  experienceYears: number;
  currentCompany?: string;
  expectedSalary?: string;
  currentSalary?: string;
  noticePeriod?: string;
  education?: string;
  skills?: string[];
  matchedSkills?: string[];
  missingSkills?: string[];
  jobMatchScore?: number; // 0-100 percentage
  isReferral?: boolean;
  referralEmployeeId?: string;
  referralEmployeeName?: string;
  referralDepartment?: string;
  referralNotes?: string;
  resumeFileName?: string;
  resumeText?: string;
  notes?: string;
  evaluations?: CandidateEvaluations;
  appliedDate: string;
  avatar?: string;
  offerDetails?: {
    ctc: number;
    basicSalary: number;
    hra: number;
    allowances: number;
    joiningDate: string;
    offerNumber: string;
  };
}

export interface CandidateEvaluations {
  communication?: number; // 1 to 5
  culturalFit?: number;   // 1 to 5
  frontend?: number;      // 1 to 5
  backend?: number;       // 1 to 5
  technologies?: number;  // 1 to 5
  experience?: number;    // 1 to 5
  problemSolving?: number;// 1 to 5
  leadership?: number;    // 1 to 5
  recommendation?: "Strong Hire" | "Hire" | "Hold / Re-evaluate" | "Do Not Hire";
  evaluatedBy?: string;
  evaluatedAt?: string;
}

export interface EvaluationCriterion {
  key: keyof Omit<CandidateEvaluations, "recommendation" | "evaluatedBy" | "evaluatedAt">;
  label: string;
  category: "Technical" | "Cultural" | "General";
  description: string;
  levels: [string, string, string, string, string];
}

export const EVALUATION_LEVEL_LABELS = [
  "1 - Novice",
  "2 - Developing",
  "3 - Proficient",
  "4 - Advanced",
  "5 - Expert",
] as const;

export const DEFAULT_EVALUATION_CRITERIA: EvaluationCriterion[] = [
  {
    key: "communication",
    label: "Communication",
    category: "General",
    description: "Verbal clarity, concise articulation, active listening & stakeholder interaction",
    levels: ["1 - Unclear / Hesitant", "2 - Basic / Needs Prompting", "3 - Clear & Professional", "4 - Highly Articulate", "5 - Exceptional Presenter"],
  },
  {
    key: "culturalFit",
    label: "Cultural Fit",
    category: "Cultural",
    description: "Company values alignment, work ethic, humility, positivity & adaptable mindset",
    levels: ["1 - Misaligned Values", "2 - Passive / Neutral", "3 - Good Team Player", "4 - Strong Value Contributor", "5 - Culture Champion"],
  },
  {
    key: "frontend",
    label: "Frontend",
    category: "Technical",
    description: "UI/UX implementation, React 19, Next.js, state management, CSS/Tailwind & web vitals",
    levels: ["1 - Novice / Static HTML", "2 - Basic React / Layouts", "3 - Proficient (Modern Next.js)", "4 - Advanced (Perf & State)", "5 - Frontend Architect"],
  },
  {
    key: "backend",
    label: "Backend",
    category: "Technical",
    description: "API architecture, Node.js/Python, database schema design, caching & microservices",
    levels: ["1 - Minimal Server Knowledge", "2 - Basic CRUD APIs", "3 - Competent Microservices", "4 - Scalable System Architect", "5 - Distributed Systems Guru"],
  },
  {
    key: "technologies",
    label: "Technologies",
    category: "Technical",
    description: "Modern tech stack, Git workflows, Docker/Kubernetes, Cloud (AWS/GCP) & CI/CD automation",
    levels: ["1 - Limited Tool Knowledge", "2 - Basic Git & CLI", "3 - Skilled in Modern Stack", "4 - Cloud & DevOps Fluent", "5 - Tech Thought Leader"],
  },
  {
    key: "experience",
    label: "Experience",
    category: "General",
    description: "Relevant industry depth, production crisis handling, complexity & hands-on track record",
    levels: ["1 - < 1 Year / Gap", "2 - 1-2 Years (Junior)", "3 - 3-5 Years (Mid-level)", "4 - 5-8 Years (Senior)", "5 - 8+ Years (Principal/Staff)"],
  },
  {
    key: "problemSolving",
    label: "Problem Solving",
    category: "Technical",
    description: "Algorithmic thinking, debugging complex bugs, root cause analysis & structured logic",
    levels: ["1 - Struggles with Logic", "2 - Needs Heavy Guidance", "3 - Sound Problem Solver", "4 - Sharp Analytical Mind", "5 - Algorithmic Master"],
  },
  {
    key: "leadership",
    label: "Leadership",
    category: "Cultural",
    description: "Ownership of delivery, peer mentorship, cross-functional initiative & team leadership",
    levels: ["1 - Passive Execution", "2 - Follows Directives", "3 - Autonomous & Dependable", "4 - Mentors Others & Leads", "5 - Visionary Tech Leader"],
  },
];

export interface InterviewSchedule {
  id: string;
  candidateId: string;
  candidateName: string;
  jobTitle: string;
  department: string;
  roundName: "Technical Deep-Dive" | "System Architecture" | "HR Culture & Values" | "Executive Final";
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // e.g. "02:30 PM"
  durationMinutes: number;
  interviewerName: string;
  interviewerEmail: string;
  meetingLink: string;
  status: "scheduled" | "completed" | "cancelled";
  notes?: string;
  scorecardSubmitted?: boolean;
}

export interface EmployeeReferral {
  id: string;
  referrerId: string;
  referrerName: string;
  referrerDepartment: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  targetJobId: string;
  targetJobTitle: string;
  relationship: "Former Colleague" | "University Alumni" | "Direct Network" | "Other";
  referralNotes: string;
  stage: CandidateStage;
  bonusAmount: number;
  bonusStatus: "eligible_on_90d" | "paid" | "declined" | "pending";
  createdAt: string;
  referringEmployeeId?: string;
  referringEmployeeName?: string;
  notes?: string;
  status?: string;
  submittedDate?: string;
}

export interface SourcedTalent {
  id: string;
  name: string;
  currentTitle: string;
  currentCompany: string;
  location: string;
  experienceYears: number;
  skills: string[];
  sourcedChannel: "LinkedIn Recruiter" | "GitHub Talent" | "IIM/IIT Alumni" | "Direct Outreach";
  profileUrl?: string;
  potentialMatchJobId: string;
  matchScore: number;
  status: "sourced" | "contacted" | "in_conversation" | "fast_tracked";
  addedDate: string;
}
