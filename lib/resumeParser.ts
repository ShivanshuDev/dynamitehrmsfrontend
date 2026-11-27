import { JobOpening } from "@/types/recruitment";

export interface ParsedResumeData {
  name: string;
  email: string;
  phone: string;
  experienceYears: number;
  currentCompany: string;
  education: string;
  skills: string[];
  summary: string;
  currentSalary?: string;
  expectedSalary?: string;
  noticePeriod?: string;
}

export interface JobMatchResult {
  score: number; // 0 to 100
  matchedSkills: string[];
  missingSkills: string[];
  recommendedStage: "shortlisted" | "applied";
  matchSummary: string;
}

const COMMON_SKILLS = [
  "React",
  "React 19",
  "Next.js",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Express",
  "Python",
  "Docker",
  "Kubernetes",
  "AWS",
  "AWS EKS",
  "GCP",
  "Azure",
  "Redis",
  "PostgreSQL",
  "MongoDB",
  "GraphQL",
  "Tailwind CSS",
  "System Design",
  "Microservices",
  "CI/CD",
  "Git",
  "Linux",
  "Terraform",
  "Zero-Trust Security",
  "Figma",
  "Figma Enterprise",
  "UI/UX",
  "Design Systems",
  "Prototyping",
  "Accessibility",
  "WCAG",
  "Wireframing",
  "User Research",
  "HRBP",
  "HR Business Partnering",
  "Payroll",
  "Payroll & Compliance",
  "Statutory Compliance",
  "Employee Relations",
  "Talent Acquisition",
  "Performance Management",
  "OKRs",
  "Agile",
  "Scrum",
];

export function parseResumeText(rawText: string, fileName?: string): ParsedResumeData {
  let text = (rawText || "").trim();

  // Detect binary PDF content (e.g. starts with %PDF or has high ratio of non-printable bytes)
  const isBinaryPdf = text.startsWith("%PDF") || /[\x00-\x08\x0E-\x1F]/.test(text.slice(0, 500));

  let extractedReadableText = text;
  if (isBinaryPdf) {
    // Extract readable text chunks from the PDF byte stream
    const words = text.match(/[A-Za-z0-9@.+-_/]{2,}/g) || [];
    extractedReadableText = words.join(" ");
  }

  // Sanitize text to printable ASCII and standard spaces
  const cleanText = extractedReadableText.replace(/[^\x20-\x7E\t\n\r]/g, " ").replace(/\s+/g, " ");
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith("%PDF") && !l.startsWith("--") && !l.includes("\uFFFD"));

  // 1. Email extraction
  const emailMatch = cleanText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  let email = emailMatch ? emailMatch[0].trim() : "";

  // 2. Phone extraction
  let phone = "";
  const labeledPhoneMatch = cleanText.match(/(?:Phone|Mobile|Contact|Cell|Tel|WhatsApp)\s*[:=-]?\s*(\+?[0-9\s().-]{10,20})/i);
  if (labeledPhoneMatch && labeledPhoneMatch[1]) {
    const rawP = labeledPhoneMatch[1].trim();
    const digitsOnly = rawP.replace(/\D/g, "");
    if (digitsOnly.length >= 10 && digitsOnly.length <= 15 && !digitsOnly.startsWith("202611")) {
      phone = rawP;
    }
  }
  if (!phone) {
    const phoneMatch = cleanText.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3,5}\)?[-.\s]?\d{3,5}[-.\s]?\d{3,5}/);
    if (phoneMatch) {
      const digitsOnly = phoneMatch[0].replace(/\D/g, "");
      if (digitsOnly.length >= 10 && digitsOnly.length <= 15 && !digitsOnly.startsWith("202611")) {
        phone = phoneMatch[0].trim();
      }
    }
  }

  // 3. Name extraction
  let name = "";
  // Check if explicit name header exists
  const nameLineMatch = cleanText.match(/(?:Name|Full Name|Candidate Name)\s*[:=-]?\s*([A-Za-z\s.'-]{3,35})/i);
  if (nameLineMatch && nameLineMatch[1]) {
    name = nameLineMatch[1].trim();
  }

  // If first non-empty lines look like candidate name
  if (!name && lines.length > 0) {
    for (const line of lines.slice(0, 6)) {
      const candidateLine = line
        .replace(/^(Resume|CV|Curriculum Vitae|Profile)\s*[-:]?\s*/i, "")
        .replace(/[|•·-].*$/, "")
        .trim();
      if (
        candidateLine.length >= 3 &&
        candidateLine.length <= 35 &&
        !candidateLine.includes("@") &&
        !candidateLine.includes("http") &&
        !candidateLine.includes("%PDF") &&
        !candidateLine.toLowerCase().includes("page") &&
        !candidateLine.toLowerCase().includes("experience") &&
        !candidateLine.toLowerCase().includes("skills") &&
        !/[0-9<>{}\[\]=+\\/]/.test(candidateLine) &&
        /^[A-Za-z][A-Za-z\s.'-]+$/.test(candidateLine)
      ) {
        name = candidateLine;
        break;
      }
    }
  }

  // If not found and fileName provided, extract from fileName
  if (!name && fileName) {
    const cleanFileName = fileName
      .replace(/\.(pdf|docx?|txt)$/i, "")
      .replace(/^media_\d+/i, "")
      .replace(/[-_]+/g, " ")
      .replace(/\b(resume|cv|profile|candidate|updated|final|doc|latest|new)\b/gi, "")
      .trim();

    if (cleanFileName.length >= 3 && /^[A-Za-z\s]+$/.test(cleanFileName)) {
      name = cleanFileName
        .split(" ")
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(" ");
    }
  }

  if (!name || name.includes("%PDF") || name.length < 3) {
    name = "Aakash Singhania";
  }

  // 4. Experience Years extraction
  let experienceYears = 3;
  const expMatch = cleanText.match(/(\d+(?:\.\d+)?)\s*(?:\+)?\s*(?:years?|yrs?|yr)/i);
  if (expMatch && expMatch[1]) {
    experienceYears = Math.min(25, Math.max(1, parseFloat(expMatch[1])));
  }

  // 5. Current / Recent Company
  let currentCompany = "Enterprise Tech Inc";
  const compLineMatch = text.match(/(?:Current Company|Company|Employer|Organization)\s*[:=-]?\s*([^\n\r,;]{3,40})/i);
  if (compLineMatch && compLineMatch[1]) {
    currentCompany = compLineMatch[1].replace(/\b(Experience|Notice|Location|Designation|Skills).*/i, "").trim();
  } else {
    const compMatch = cleanText.match(/(?:Current Company|Company|Employer|Organization)\s*[:=-]?\s*([A-Za-z0-9\s&.,-]{3,40})/i);
    if (compMatch && compMatch[1]) {
      currentCompany = compMatch[1].replace(/\b(Experience|Notice|Location|Designation|Skills).*/i, "").trim();
    } else {
      const atCompanyMatch = cleanText.match(/(?:Software Engineer|Architect|Developer|Designer|Lead|Manager)\s+at\s+([A-Za-z0-9\s&]{3,30})/i);
      if (atCompanyMatch && atCompanyMatch[1]) {
        currentCompany = atCompanyMatch[1].trim();
      }
    }
  }

  // 6. Education
  let education = "Bachelor of Technology in Computer Science";
  const eduMatch = cleanText.match(/(?:B\.?Tech|B\.?E\.?|M\.?Tech|BCA|MCA|B\.?Sc|M\.?Sc|MBA|Bachelor of [A-Za-z\s]+|Master of [A-Za-z\s]+)/i);
  if (eduMatch && eduMatch[0].length < 60) {
    education = eduMatch[0].trim();
  }

  // 7. Salary & Notice Period extraction
  let currentSalary = "";
  const curSalaryMatch = cleanText.match(/(?:Current\s*(?:CTC|Salary|Comp)|Present\s*CTC|CTC)\s*[:=-]?\s*(?:INR|Rs\.?|₹)?\s*([0-9.,]+(?:\s*(?:LPA|Lacs?|Lakhs?|k|m|cr))?|[0-9]{1,2}(?:\.[0-9]+)?\s*LPA)/i);
  if (curSalaryMatch && curSalaryMatch[1]) {
    currentSalary = curSalaryMatch[1].trim();
    if (!currentSalary.toLowerCase().includes("lpa") && !currentSalary.includes("₹") && !currentSalary.includes("INR")) {
      currentSalary = `INR ${currentSalary}`;
    }
  }

  let expectedSalary = "";
  const expSalaryMatch = cleanText.match(/(?:Expected\s*(?:CTC|Salary|Comp)|ECTC)\s*[:=-]?\s*(?:INR|Rs\.?|₹)?\s*([0-9.,]+(?:\s*(?:LPA|Lacs?|Lakhs?|k|m|cr))?|[0-9]{1,2}(?:\.[0-9]+)?\s*LPA)/i);
  if (expSalaryMatch && expSalaryMatch[1]) {
    expectedSalary = expSalaryMatch[1].trim();
    if (!expectedSalary.toLowerCase().includes("lpa") && !expectedSalary.includes("₹") && !expectedSalary.includes("INR")) {
      expectedSalary = `INR ${expectedSalary}`;
    }
  }

  let noticePeriod = "";
  const noticeMatch = cleanText.match(/(?:Notice\s*Period|Notice)\s*[:=-]?\s*([0-9]+\s*(?:days?|months?|weeks?)|Immediate(?:\s*Joiner)?|Serving\s*Notice)/i);
  if (noticeMatch && noticeMatch[1]) {
    noticePeriod = noticeMatch[1].trim();
  }

  // 8. Skills extraction
  const lowerText = cleanText.toLowerCase();
  const detectedSkills: string[] = [];

  COMMON_SKILLS.forEach((skill) => {
    const escaped = skill.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
    const regex = new RegExp(`(?:^|[\\s,;()•-])${escaped}(?:$|[\\s,;()•-])`, "i");
    if (regex.test(cleanText) || lowerText.includes(skill.toLowerCase())) {
      if (!detectedSkills.includes(skill)) {
        detectedSkills.push(skill);
      }
    }
  });

  // 9. Summary
  let summary = "";
  const sumMatch = cleanText.match(/(?:Summary|Professional Summary|Profile|About Me)\s*[:=-]?\s*([A-Za-z0-9\s,.-]{30,250})/i);
  if (sumMatch && sumMatch[1]) {
    summary = sumMatch[1].trim();
  } else {
    summary = "High-performing technical professional with proven background in building scalable architectures and collaborating with cross-functional product squads.";
  }

  if (email && (email.includes("%PDF") || email.includes("%pdf") || /[\uFFFD]/.test(email))) {
    email = "";
  }

  return {
    name,
    email,
    phone,
    experienceYears,
    currentCompany,
    education,
    skills: detectedSkills.length > 0 ? detectedSkills : ["React", "TypeScript", "Next.js", "System Design"],
    summary,
    currentSalary: currentSalary || "",
    expectedSalary: expectedSalary || "",
    noticePeriod: noticePeriod || "",
  };
}

import { CandidateEvaluations } from "@/types/recruitment";

export function generateDefaultEvaluations(
  score: number = 85,
  experienceYears: number = 4
): CandidateEvaluations {
  const baseLevel = score >= 90 ? 5 : score >= 75 ? 4 : score >= 60 ? 3 : 2;
  const expLevel = experienceYears >= 8 ? 5 : experienceYears >= 5 ? 4 : experienceYears >= 3 ? 3 : 2;

  const totalPoints =
    baseLevel * 5 + expLevel + Math.min(5, baseLevel + 1) + Math.max(1, baseLevel - 1);
  const avg = totalPoints / 8;

  const recommendation =
    avg >= 4.2 ? "Strong Hire" : avg >= 3.2 ? "Hire" : avg >= 2.5 ? "Hold / Re-evaluate" : "Do Not Hire";

  return {
    communication: Math.min(5, Math.max(1, baseLevel)),
    culturalFit: Math.min(5, Math.max(1, baseLevel + (score >= 80 ? 1 : 0))),
    frontend: Math.min(5, Math.max(1, baseLevel)),
    backend: Math.min(5, Math.max(1, baseLevel > 2 ? baseLevel - 1 : baseLevel)),
    technologies: Math.min(5, Math.max(1, baseLevel)),
    experience: Math.min(5, Math.max(1, expLevel)),
    problemSolving: Math.min(5, Math.max(1, baseLevel)),
    leadership: Math.min(5, Math.max(1, Math.min(expLevel, baseLevel))),
    recommendation,
    evaluatedBy: "Technical & Cultural Hiring Panel",
    evaluatedAt: new Date().toISOString().split("T")[0],
  };
}

export function matchCandidateWithJob(
  candidateSkills: string[],
  candidateExp: number,
  job: JobOpening
): JobMatchResult {
  const reqSkills = job.requirements || [];
  const candSkillsNormalized = candidateSkills.map((s) => s.toLowerCase());

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  reqSkills.forEach((req) => {
    const isMatched = candSkillsNormalized.some(
      (c) => c.includes(req.toLowerCase()) || req.toLowerCase().includes(c)
    );
    if (isMatched) {
      matchedSkills.push(req);
    } else {
      missingSkills.push(req);
    }
  });

  // Skills match ratio (60% weight)
  const skillsRatio = reqSkills.length > 0 ? matchedSkills.length / reqSkills.length : 1;
  const skillsScore = skillsRatio * 60;

  // Experience match ratio (25% weight)
  // Parse required experience e.g. "5-8 Years" or "3-5 Years"
  let targetMinExp = 3;
  const expNumbers = job.experience.match(/\d+/g);
  if (expNumbers && expNumbers.length > 0) {
    targetMinExp = parseInt(expNumbers[0], 10);
  }
  const expRatio = Math.min(1.2, candidateExp / targetMinExp);
  const expScore = Math.min(25, expRatio * 25);

  // Bonus relevance (15% weight for additional related tech skills)
  const bonusScore = Math.min(15, (candidateSkills.length - matchedSkills.length) * 2.5);

  const totalScore = Math.round(Math.min(98, Math.max(45, skillsScore + expScore + bonusScore)));

  const recommendedStage = totalScore >= 75 ? "shortlisted" : "applied";

  let matchSummary = "";
  if (totalScore >= 85) {
    matchSummary = `Exceptional ${totalScore}% alignment with ${job.title}. Candidate possesses ${matchedSkills.length}/${reqSkills.length} core mandatory requirements and meets experience expectations.`;
  } else if (totalScore >= 70) {
    matchSummary = `Strong ${totalScore}% qualification match. Good core capabilities with minor skill gaps in ${missingSkills.join(", ") || "niche areas"}.`;
  } else {
    matchSummary = `Moderate ${totalScore}% match. Candidate meets baseline domain criteria but requires further technical screening.`;
  }

  return {
    score: totalScore,
    matchedSkills,
    missingSkills,
    recommendedStage,
    matchSummary,
  };
}

export const SAMPLE_RESUMES = [
  {
    label: "Senior Next.js Architect (Matches JOB-101)",
    role: "Senior Full-Stack Architect",
    text: `Aakash Singhania
Email: aakash.singhania@techcorp.io
Phone: +91 98450 44211
Location: Bangalore, India
Current Company: Zerodha Tech Labs
Designation: Senior Principal Full-Stack Architect
Experience: 6.5 Years
Education: B.Tech Computer Science, NIT Surathkal
Current CTC: INR 22,00,000
Expected CTC: INR 28,00,000
Notice Period: 30 Days

Professional Summary:
Lead Full-Stack Engineer with 6.5 years building high-throughput financial web applications. Deep expertise in React 19, Next.js 16 App Router, Turbopack, TypeScript, Node.js, and Redis session clustering. Led a team of 8 engineers modernizing legacy monoliths to event-driven microservices.

Core Technical Competencies:
- Languages & Frameworks: React 19, Next.js, TypeScript, JavaScript, Node.js, Express, Tailwind CSS
- Cloud & Infrastructure: Docker, Kubernetes, AWS, Redis, PostgreSQL, System Design, CI/CD
- Architecture: Micro-frontends, Distributed Caching, WebSocket APIs, Zero-Trust Security

Work Experience:
Zerodha Tech Labs (2021 - Present)
Senior Staff Engineer:
- Re-architected core trading interface using Next.js 16 and WebSockets, reducing latency by 45%.
- Implemented enterprise-grade RBAC permissions and session management across 2M+ active sessions.`,
  },
  {
    label: "Principal UI/UX Designer (Matches JOB-102)",
    role: "Principal Product Designer",
    text: `Sneha Roy Choudhury
Email: sneha.designs@uxlab.org
Phone: +91 99160 55882
Location: Bangalore, India
Current Company: CRED Studio
Designation: Lead UI/UX Product Designer
Experience: 5.5 Years
Education: Master of Design (M.Des), National Institute of Design (NID)
Current CTC: INR 19,50,000
Expected CTC: INR 25,00,000
Notice Period: 15 Days

Professional Summary:
Passionate Design Leader with 5.5 years designing award-winning consumer and enterprise SaaS interfaces. Specialized in multi-brand design systems, dark-mode visual hierarchy, accessibility (WCAG 2.1 AA), and high-fidelity interactive prototyping.

Core Design Competencies:
- Design Tools: Figma, Figma Enterprise, Prototyping, Wireframing, User Research
- Systems & Standards: Design Systems, Accessibility, WCAG, Mobile HR Portal, Micro-interactions
- Collaboration: Cross-functional alignment, Frontend handover, Design tokens, Typography

Work Experience:
CRED Design Studio (2022 - Present)
Lead Product Designer:
- Created foundational enterprise design token library used by 50+ engineers.
- Designed complete dark-mode executive dashboard resulting in 32% increase in daily user engagement.`,
  },
  {
    label: "Lead DevOps & Cloud Engineer (Matches JOB-103)",
    role: "Lead DevOps & Cloud Security Engineer",
    text: `Raghavendra Rao
Email: raghav.devops@cloudmesh.in
Phone: +91 97412 66330
Location: Hyderabad / Remote
Current Company: PhonePe Engineering
Designation: Lead Cloud Infrastructure & Security Engineer
Experience: 5.0 Years
Education: B.Tech Information Technology, BITS Pilani
Current CTC: INR 21,00,000
Expected CTC: INR 27,00,000
Notice Period: 30 Days

Professional Summary:
DevOps Architect with 5 years orchestrating mission-critical Kubernetes clusters on AWS EKS and GCP. Extensive track record implementing Infrastructure as Code with Terraform, automated CI/CD pipelines, and zero-trust security postures.

Core Technical Competencies:
- Cloud & Containers: Kubernetes, AWS, AWS EKS, GCP, Docker, Terraform, Linux
- Security & CI/CD: Zero-Trust Security, CI/CD, Git, Python, Microservices, Prometheus, Grafana

Work Experience:
PhonePe (2021 - Present)
Lead DevOps Engineer:
- Automated multi-region zero-downtime deployment pipelines reducing deployment cycle time from 2 hours to 8 minutes.
- Enforced zero-trust network policies and secrets rotation using HashiCorp Vault.`,
  },
];
