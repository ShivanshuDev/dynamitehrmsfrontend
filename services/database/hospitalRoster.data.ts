import { Employee } from "@/types/employee";
import { Department } from "@/types/department";

export const HOSPITAL_DEPARTMENTS: Department[] = [
  {
    id: "dept-hosp-emb",
    name: "Executive Medical Board & Clinical Governance",
    code: "EMB",
    headId: "emp-hosp-1001",
    headName: "Dr. Devendra Singhania, MD, FRCS",
    headDesignation: "Chief Medical Director & CEO",
    headAvatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80",
    hrPartnerId: "emp-hosp-1006",
    hrPartnerName: "Dr. Priyanka Sengupta",
    hrPartnerEmail: "hr.lead@dynamitehospital.com",
    employeeCount: 5,
    annualBudget: 35000000,
    location: "Administrative Block, 5th Floor",
    description: "C-suite executive clinical governance, NABH accreditation board, and medical council statutory oversight.",
    createdAt: "2023-01-01",
    companyId: "comp-hospital-01",
  },
  {
    id: "dept-hosp-cad",
    name: "Clinical Administration",
    code: "CAD",
    headId: "emp-hosp-1002",
    headName: "Dr. Rajeshwar Rao, MS",
    headDesignation: "Medical Superintendent",
    headAvatar: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=150&auto=format&fit=crop&q=80",
    hrPartnerId: "emp-hosp-1007",
    hrPartnerName: "Dr. Manish Kothari",
    hrPartnerEmail: "hr.doctors@dynamitehospital.com",
    employeeCount: 12,
    annualBudget: 22000000,
    location: "Administrative Block, 4th Floor",
    description: "Doctor credentialing, clinical audits, ethical reviews, and medico-legal coordination.",
    createdAt: "2023-01-01",
    companyId: "comp-hospital-01",
  },
  {
    id: "dept-hosp-hops",
    name: "Hospital Operations & Facilities",
    code: "HOPS",
    headId: "emp-hosp-1003",
    headName: "Col. Sanjeev Khanna",
    headDesignation: "Hospital Administrator & COO",
    headAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    hrPartnerId: "emp-hosp-1010",
    hrPartnerName: "Dinesh Tiwari",
    hrPartnerEmail: "hr.support@dynamitehospital.com",
    employeeCount: 45,
    annualBudget: 28000000,
    location: "Basement Level 1 & Facilities Wing",
    description: "Central oxygen manifold, CSSD, biomedical waste management, and building engineering.",
    createdAt: "2023-01-01",
    companyId: "comp-hospital-01",
  },
  {
    id: "dept-hosp-surg",
    name: "Surgery & Anesthesia",
    code: "SURG",
    headId: "emp-hosp-1004",
    headName: "Dr. Alok Verma, MCh",
    headDesignation: "Chief of Surgery & OT Director",
    headAvatar: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&auto=format&fit=crop&q=80",
    hrPartnerId: "emp-hosp-1009",
    hrPartnerName: "Rajeev Nair",
    hrPartnerEmail: "hr.paramedical@dynamitehospital.com",
    employeeCount: 52,
    annualBudget: 48000000,
    location: "OT Complex, 3rd Floor Wing A",
    description: "8 Modular Operation Theaters, Laparoscopic, General, Cardio-thoracic & Orthopedic surgical suites.",
    createdAt: "2023-01-01",
    companyId: "comp-hospital-01",
  },
  {
    id: "dept-hosp-nurs",
    name: "Nursing Administration",
    code: "NURS",
    headId: "emp-hosp-1005",
    headName: "Sister Mary Varghese, MSc",
    headDesignation: "Director of Nursing Administration",
    headAvatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80",
    hrPartnerId: "emp-hosp-1008",
    hrPartnerName: "Sunita Menon",
    hrPartnerEmail: "hr.nursing@dynamitehospital.com",
    employeeCount: 130,
    annualBudget: 42000000,
    location: "Nursing Central Station, 2nd Floor",
    description: "24/7 Ward allocation, shift rota governance, patient care standards, and infection surveillance.",
    createdAt: "2023-01-01",
    companyId: "comp-hospital-01",
  },
  {
    id: "dept-hosp-emcc",
    name: "Emergency & Critical Care",
    code: "EMCC",
    headId: "emp-hosp-1016",
    headName: "Dr. Arvind Swaminathan, MD",
    headDesignation: "Chief Emergency Medical Officer",
    headAvatar: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=150&auto=format&fit=crop&q=80",
    hrPartnerId: "emp-hosp-1015",
    hrPartnerName: "Harish Venkat",
    hrPartnerEmail: "hr.nightops@dynamitehospital.com",
    employeeCount: 88,
    annualBudget: 38000000,
    location: "Ground Floor Trauma Wing & Ambulance Bay",
    description: "Level-1 24/7 Trauma casualty, resuscitation bays, cardiac arrest code-blue response.",
    createdAt: "2023-01-01",
    companyId: "comp-hospital-01",
  },
  {
    id: "dept-hosp-icu",
    name: "Intensive Care Unit (ICU)",
    code: "ICU",
    headId: "emp-hosp-1033",
    headName: "Dr. Rohan Nambiar, MD, FCCM",
    headDesignation: "Lead Critical Care Intensivist",
    headAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    hrPartnerId: "emp-hosp-1008",
    hrPartnerName: "Sunita Menon",
    hrPartnerEmail: "hr.nursing@dynamitehospital.com",
    employeeCount: 45,
    annualBudget: 32000000,
    location: "3rd Floor Critical Care Wing",
    description: "Multi-disciplinary 45-bed ICU, CCU, and step-down high-dependency units (HDU).",
    createdAt: "2023-01-01",
    companyId: "comp-hospital-01",
  },
  {
    id: "dept-hosp-card",
    name: "Cardiology & Diagnostics",
    code: "CARD",
    headId: "emp-hosp-1023",
    headName: "Dr. Ananya Deshmukh, MD",
    headDesignation: "Senior Consultant Cardiologist",
    headAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    hrPartnerId: "emp-hosp-1006",
    hrPartnerName: "Dr. Priyanka Sengupta",
    hrPartnerEmail: "hr.lead@dynamitehospital.com",
    employeeCount: 22,
    annualBudget: 29000000,
    location: "2nd Floor Cath Lab Complex",
    description: "Interventional cardiac catheterization, echocardiography, TMT, and electrophysiology.",
    createdAt: "2023-01-01",
    companyId: "comp-hospital-01",
  },
  {
    id: "dept-hosp-phar",
    name: "Pharmacy & Dispensing",
    code: "PHAR",
    headId: "emp-hosp-1019",
    headName: "Gopal Krishna Murthy",
    headDesignation: "Chief Hospital Pharmacist & Narcotics In-Charge",
    headAvatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
    hrPartnerId: "emp-hosp-1012",
    hrPartnerName: "Siddharth Basu",
    hrPartnerEmail: "hr.compliance@dynamitehospital.com",
    employeeCount: 18,
    annualBudget: 19000000,
    location: "Ground Floor Main Concourse & IPD Vault",
    description: "24/7 Inpatient drug dispensing, Schedule-X narcotics vault, and chemotherapy preparation.",
    createdAt: "2023-01-01",
    companyId: "comp-hospital-01",
  },
  {
    id: "dept-hosp-mrd",
    name: "Medical Records & Billing",
    code: "MRD",
    headId: "emp-hosp-1323",
    headName: "Kavita Rathi",
    headDesignation: "Senior TPA & Cashless Billing Lead",
    headAvatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    hrPartnerId: "emp-hosp-1011",
    hrPartnerName: "Anjali Saxena",
    hrPartnerEmail: "hr.payroll@dynamitehospital.com",
    employeeCount: 35,
    annualBudget: 14000000,
    location: "1st Floor Billing Concourse",
    description: "Cashless insurance pre-authorization, discharge summary coding (ICD-10), and hospital billing.",
    createdAt: "2023-01-01",
    companyId: "comp-hospital-01",
  },
  {
    id: "dept-hosp-bmed",
    name: "Biomedical Engineering",
    code: "BMED",
    headId: "emp-hosp-1358",
    headName: "Anil Deshmukh",
    headDesignation: "Chief Biomedical Engineer",
    headAvatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    hrPartnerId: "emp-hosp-1009",
    hrPartnerName: "Rajeev Nair",
    hrPartnerEmail: "hr.paramedical@dynamitehospital.com",
    employeeCount: 15,
    annualBudget: 24000000,
    location: "Technical Bay Level 1",
    description: "Ventilator calibration, dialysis maintenance, AERB radiation checks, and biomedical safety.",
    createdAt: "2023-01-01",
    companyId: "comp-hospital-01",
  },
  {
    id: "dept-hosp-path",
    name: "Pathology & Blood Bank",
    code: "PATH",
    headId: "emp-hosp-1017",
    headName: "Dr. Meenakshi Sundaram",
    headDesignation: "Blood Bank Medical Officer & Chief Pathologist",
    headAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    hrPartnerId: "emp-hosp-1007",
    hrPartnerName: "Dr. Manish Kothari",
    hrPartnerEmail: "hr.doctors@dynamitehospital.com",
    employeeCount: 20,
    annualBudget: 21000000,
    location: "1st Floor Central Diagnostic Wing",
    description: "NMC licensed blood component separation, automated hematology, biochemistry, and microbiology.",
    createdAt: "2023-01-01",
    companyId: "comp-hospital-01",
  },
];

const HOSPITAL_AVATARS = [
  "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
];

const DOCTOR_SPECIALTIES = [
  { name: "Cardiology", designation: "Consultant Cardiologist", dept: "Cardiology & Diagnostics" },
  { name: "Neurology", designation: "Consultant Neurologist", dept: "Surgery & Anesthesia" },
  { name: "Medical Oncology", designation: "Consultant Medical Oncologist", dept: "Clinical Administration" },
  { name: "Orthopedics", designation: "Consultant Orthopedic Surgeon", dept: "Surgery & Anesthesia" },
  { name: "Nephrology", designation: "Consultant Nephrologist", dept: "Clinical Administration" },
  { name: "Gastroenterology", designation: "Consultant Gastroenterologist", dept: "Surgery & Anesthesia" },
  { name: "Pulmonology", designation: "Consultant Pulmonologist", dept: "Emergency & Critical Care" },
  { name: "Pediatrics", designation: "Consultant Pediatrician", dept: "Clinical Administration" },
  { name: "Obstetrics & Gynecology", designation: "Consultant Obstetrician", dept: "Surgery & Anesthesia" },
  { name: "Endocrinology", designation: "Consultant Endocrinologist", dept: "Clinical Administration" },
];

/**
 * Generates the complete 437 personnel roster for Dynamite Metropolitan Super-Specialty Hospital
 */
export function generateHospitalRoster(): Employee[] {
  const employees: Employee[] = [];
  const compId = "comp-hospital-01";
  const compName = "Dynamite Metropolitan Super-Specialty Hospital";
  const branchId = "branch-hosp-01";
  const branchCompId = "CMP-HOSP-001";
  const branchName = "Metropolitan Super-Specialty Hospital & Trauma Center";

  const addEmp = (
    emp: Omit<
      Employee,
      "companyId" | "companyName" | "branchId" | "branchCompanyId" | "branchName" | "address" | "emergencyContact"
    > & {
      address?: Employee["address"];
      emergencyContact?: Employee["emergencyContact"];
    }
  ) => {
    employees.push({
      emergencyContact: {
        name: "Hospital Emergency Desk",
        relationship: "Employer",
        phone: "+91 11 4988 7799",
      },
      ...emp,
      companyId: compId,
      companyName: compName,
      branchId,
      branchCompanyId: branchCompId,
      branchName,
      businessSector: "Healthcare & Life Sciences",
      userAccessEnabled: true,
      address: emp.address || {
        street: "Plot 42, Health City Expressway",
        city: "New Delhi",
        state: "Delhi",
        postalCode: "110001",
        country: "India",
      },
    });
  };

  // 1. Super Admin (1)
  addEmp({
    id: "emp-hosp-1001",
    employeeId: "HOSP-1001",
    firstName: "Devendra",
    lastName: "Singhania",
    name: "Dr. Devendra Singhania, MD, FRCS",
    email: "superadmin@dynamitehospital.com",
    loginEmail: "superadmin@dynamitehospital.com",
    phone: "+91 11 4988 7001",
    gender: "male",
    dateOfBirth: "1972-04-12",
    avatar: HOSPITAL_AVATARS[0],
    department: "Executive Medical Board & Clinical Governance",
    departmentId: "dept-hosp-emb",
    designation: "Chief Medical Director & CEO",
    role: "super_admin",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2018-01-10",
    salary: 4500000,
    accessScope: "all_branches",
  });

  // 2. Admins (4)
  const adminData = [
    { id: "emp-hosp-1002", code: "HOSP-1002", fn: "Rajeshwar", ln: "Rao", name: "Dr. Rajeshwar Rao, MS", email: "admin.medsupt@dynamitehospital.com", desig: "Medical Superintendent", dept: "Clinical Administration", deptId: "dept-hosp-cad" },
    { id: "emp-hosp-1003", code: "HOSP-1003", fn: "Sanjeev", ln: "Khanna", name: "Col. Sanjeev Khanna", email: "admin.ops@dynamitehospital.com", desig: "Hospital Administrator & COO", dept: "Hospital Operations & Facilities", deptId: "dept-hosp-hops" },
    { id: "emp-hosp-1004", code: "HOSP-1004", fn: "Alok", ln: "Verma", name: "Dr. Alok Verma, MCh", email: "admin.surgery@dynamitehospital.com", desig: "Chief of Surgery & OT Director", dept: "Surgery & Anesthesia", deptId: "dept-hosp-surg" },
    { id: "emp-hosp-1005", code: "HOSP-1005", fn: "Mary", ln: "Varghese", name: "Sister Mary Varghese, MSc", email: "admin.nursing@dynamitehospital.com", desig: "Director of Nursing Administration", dept: "Nursing Administration", deptId: "dept-hosp-nurs" },
  ];
  adminData.forEach((a, i) => {
    addEmp({
      id: a.id,
      employeeId: a.code,
      firstName: a.fn,
      lastName: a.ln,
      name: a.name,
      email: a.email,
      loginEmail: a.email,
      phone: `+91 11 4988 700${i + 2}`,
      gender: i === 3 ? "female" : "male",
      dateOfBirth: "1978-08-15",
      avatar: HOSPITAL_AVATARS[(i + 1) % HOSPITAL_AVATARS.length],
      department: a.dept,
      departmentId: a.deptId,
      designation: a.desig,
      role: "admin",
      managerId: "emp-hosp-1001",
      managerName: "Dr. Devendra Singhania",
      employmentType: "full_time",
      status: "active",
      dateOfJoining: "2019-03-15",
      salary: 3200000,
      accessScope: "assigned_branch_only",
    });
  });

  // 3. HR Personnel (10)
  const hrList = [
    { email: "hr.lead@dynamitehospital.com", name: "Dr. Priyanka Sengupta", desig: "Head of Medical Staffing HR" },
    { email: "hr.doctors@dynamitehospital.com", name: "Dr. Manish Kothari", desig: "Consultant Credentialing & Medical Council License HR" },
    { email: "hr.nursing@dynamitehospital.com", name: "Sunita Menon", desig: "24/7 Nursing Shift Rota & Ward Allocation HR" },
    { email: "hr.paramedical@dynamitehospital.com", name: "Rajeev Nair", desig: "Paramedical & OT Technicians Staffing Officer" },
    { email: "hr.support@dynamitehospital.com", name: "Dinesh Tiwari", desig: "Ward Boys & Support Services HR Officer" },
    { email: "hr.payroll@dynamitehospital.com", name: "Anjali Saxena", desig: "Clinical Payroll & 194J Doctor Payout Specialist" },
    { email: "hr.compliance@dynamitehospital.com", name: "Siddharth Basu", desig: "NABH, AERB & Statutory Hospital Compliance Auditor" },
    { email: "hr.trainees@dynamitehospital.com", name: "Kritika Sharma", desig: "Medical Interns & Nursing Trainees HR Coordinator" },
    { email: "hr.health@dynamitehospital.com", name: "Dr. Varun Grover", desig: "Staff Immunization & Bio-Hazard Safety HR Officer" },
    { email: "hr.nightops@dynamitehospital.com", name: "Harish Venkat", desig: "Night Shift & Emergency Recall Rota Coordinator" },
  ];
  hrList.forEach((hr, i) => {
    const id = `emp-hosp-${1006 + i}`;
    addEmp({
      id,
      employeeId: `HOSP-${1006 + i}`,
      firstName: hr.name.split(" ")[0].replace("Dr.", "").trim(),
      lastName: hr.name.split(" ").slice(-1)[0],
      name: hr.name,
      email: hr.email,
      loginEmail: hr.email,
      phone: `+91 11 4988 71${i.toString().padStart(2, "0")}`,
      gender: i % 2 === 0 ? "female" : "male",
      dateOfBirth: "1985-05-20",
      avatar: HOSPITAL_AVATARS[(i + 4) % HOSPITAL_AVATARS.length],
      department: "Clinical Administration",
      departmentId: "dept-hosp-cad",
      designation: hr.desig,
      role: "hr_manager",
      managerId: "emp-hosp-1002",
      managerName: "Dr. Rajeshwar Rao",
      employmentType: "full_time",
      status: "active",
      dateOfJoining: "2020-04-01",
      salary: 1600000,
      accessScope: "assigned_branch_only",
    });
  });

  // 4. Chief Medical Officers (7)
  const cmoList = [
    { email: "cmo.emergency@dynamitehospital.com", name: "Dr. Arvind Swaminathan, MD", desig: "Chief Emergency Medical Officer", dept: "Emergency & Critical Care", deptId: "dept-hosp-emcc" },
    { email: "cmo.bloodbank@dynamitehospital.com", name: "Dr. Meenakshi Sundaram", desig: "Blood Bank Medical Officer", dept: "Pathology & Blood Bank", deptId: "dept-hosp-path" },
    { email: "cmo.infection@dynamitehospital.com", name: "Dr. Suniti Banerjee", desig: "Hospital Infection Control Officer (HICO)", dept: "Clinical Administration", deptId: "dept-hosp-cad" },
    { email: "cmo.pharmacy@dynamitehospital.com", name: "Gopal Krishna Murthy", desig: "Chief Hospital Pharmacist & Narcotics In-Charge", dept: "Pharmacy & Dispensing", deptId: "dept-hosp-phar" },
    { email: "cmo.quality@dynamitehospital.com", name: "Dr. Pradeep Joshi", desig: "Clinical Audit & Quality Assurance Head", dept: "Clinical Administration", deptId: "dept-hosp-cad" },
    { email: "cmo.medicolegal@dynamitehospital.com", name: "Dr. R. K. Mathur", desig: "Medico-Legal & Forensic Officer", dept: "Clinical Administration", deptId: "dept-hosp-cad" },
    { email: "cmo.radiationsafety@dynamitehospital.com", name: "Dr. Shalabh Gupta", desig: "Radiation Safety Officer (AERB)", dept: "Clinical Administration", deptId: "dept-hosp-cad" },
  ];
  cmoList.forEach((c, i) => {
    const id = `emp-hosp-${1016 + i}`;
    addEmp({
      id,
      employeeId: `HOSP-${1016 + i}`,
      firstName: c.name.split(" ")[0].replace("Dr.", "").trim(),
      lastName: c.name.split(" ").slice(-1)[0],
      name: c.name,
      email: c.email,
      loginEmail: c.email,
      phone: `+91 11 4988 72${i.toString().padStart(2, "0")}`,
      gender: i === 1 || i === 2 ? "female" : "male",
      dateOfBirth: "1976-11-14",
      avatar: HOSPITAL_AVATARS[(i + 3) % HOSPITAL_AVATARS.length],
      department: c.dept,
      departmentId: c.deptId,
      designation: c.desig,
      role: "department_head",
      managerId: "emp-hosp-1002",
      managerName: "Dr. Rajeshwar Rao",
      employmentType: "full_time",
      status: "active",
      dateOfJoining: "2019-06-01",
      salary: 2600000,
      accessScope: "assigned_branch_only",
    });
  });

  // 5. Doctors & Specialists (60) - ID 1023 to 1082
  for (let i = 1; i <= 60; i++) {
    const idNum = 1022 + i;
    const spec = DOCTOR_SPECIALTIES[(i - 1) % DOCTOR_SPECIALTIES.length];
    let desig = spec.designation;
    let dept = spec.dept;
    let email = `doctor${i}@dynamitehospital.com`;
    let docName = `Dr. Specialist ${i} (${spec.name})`;

    if (i <= 10) {
      email = `doctor.lead${i}@dynamitehospital.com`;
      desig = `Senior Consultant ${spec.name}`;
      docName = i === 1 ? "Dr. Ananya Deshmukh, MD" : `Dr. Lead Consultant ${i} (${spec.name})`;
    } else if (i <= 20) {
      const sNum = i - 10;
      email = `surgeon${sNum}@dynamitehospital.com`;
      desig = `Senior Consultant Surgeon (OT ${sNum})`;
      dept = "Surgery & Anesthesia";
      docName = sNum === 1 ? "Dr. Shalini Mehta, MS, MCh" : `Dr. Surgeon Specialist ${sNum}`;
    } else if (i <= 30) {
      const icuNum = i - 20;
      email = `intensivist${icuNum}@dynamitehospital.com`;
      desig = "Critical Care Intensivist (ICU)";
      dept = "Intensive Care Unit (ICU)";
      docName = icuNum === 1 ? "Dr. Rohan Nambiar, MD, FCCM" : `Dr. Intensivist ${icuNum}`;
    } else if (i <= 45) {
      const rmoNum = i - 30;
      email = `rmo${rmoNum}@dynamitehospital.com`;
      desig = "Resident Medical Officer (RMO)";
      dept = "Emergency & Critical Care";
      docName = rmoNum === 1 ? "Dr. Karan Saxena, MBBS" : `Dr. Resident Officer ${rmoNum}`;
    } else if (i <= 53) {
      const erNum = i - 45;
      email = `emergency.doc${erNum}@dynamitehospital.com`;
      desig = "Emergency Medicine Physician";
      dept = "Emergency & Critical Care";
      docName = `Dr. Emergency Physician ${erNum}`;
    } else if (i <= 57) {
      const rNum = i - 53;
      email = `radiologist${rNum}@dynamitehospital.com`;
      desig = "Consultant Radiologist";
      dept = "Clinical Administration";
      docName = `Dr. Radiologist ${rNum}`;
    } else {
      const pNum = i - 57;
      email = `pathologist${pNum}@dynamitehospital.com`;
      desig = "Consultant Pathologist";
      dept = "Pathology & Blood Bank";
      docName = `Dr. Pathologist ${pNum}`;
    }

    addEmp({
      id: `emp-hosp-${idNum}`,
      employeeId: `HOSP-${idNum}`,
      firstName: docName.split(" ")[1] || "Doctor",
      lastName: docName.split(" ").slice(-1)[0] || `${i}`,
      name: docName,
      email,
      loginEmail: email,
      phone: `+91 11 4988 ${7300 + i}`,
      gender: i % 2 === 0 ? "female" : "male",
      dateOfBirth: "1982-07-10",
      avatar: HOSPITAL_AVATARS[i % HOSPITAL_AVATARS.length],
      department: dept,
      departmentId: "dept-hosp-surg",
      designation: desig,
      role: "employee",
      managerId: "emp-hosp-1002",
      managerName: "Dr. Rajeshwar Rao",
      employmentType: "full_time",
      status: "active",
      dateOfJoining: "2021-01-15",
      salary: 2200000,
      accessScope: "assigned_branch_only",
    });
  }

  // 6. Nursing Cadre (120) - ID 1083 to 1202
  for (let i = 1; i <= 120; i++) {
    const idNum = 1082 + i;
    let email = `nurse${i}@dynamitehospital.com`;
    let desig = "Staff Nurse (Inpatient Wards)";
    let dept = "Nursing Administration";
    let nurseName = `Sister Nurse Staff ${i}`;

    if (i <= 10) {
      email = `nurse.sup${i}@dynamitehospital.com`;
      desig = "Nursing Floor Supervisor";
      nurseName = `Sister Supervisor ${i}`;
    } else if (i <= 40) {
      const otNum = i - 10;
      email = `nurse.ot${otNum}@dynamitehospital.com`;
      desig = "Senior OT Scrub Nurse";
      dept = "Surgery & Anesthesia";
      nurseName = otNum === 1 ? "Sister Deepa Nair, BSc" : `Sister OT Nurse ${otNum}`;
    } else if (i <= 75) {
      const icuNum = i - 40;
      email = `nurse.icu${icuNum}@dynamitehospital.com`;
      desig = "ICU Critical Care Nurse";
      dept = "Intensive Care Unit (ICU)";
      nurseName = icuNum === 1 ? "Sister Anju Kurian, GNM" : `Sister ICU Nurse ${icuNum}`;
    } else if (i <= 110) {
      const wNum = i - 75;
      email = `nurse.ward${wNum}@dynamitehospital.com`;
      desig = "Inpatient Ward Staff Nurse";
      nurseName = `Sister Ward Nurse ${wNum}`;
    } else {
      const erNum = i - 110;
      email = `nurse.er${erNum}@dynamitehospital.com`;
      desig = "Emergency Triage Nurse";
      dept = "Emergency & Critical Care";
      nurseName = `Sister Triage Nurse ${erNum}`;
    }

    addEmp({
      id: `emp-hosp-${idNum}`,
      employeeId: `HOSP-${idNum}`,
      firstName: nurseName.split(" ")[1] || "Nurse",
      lastName: nurseName.split(" ").slice(-1)[0] || `${i}`,
      name: nurseName,
      email,
      loginEmail: email,
      phone: `+91 11 4988 ${8000 + i}`,
      gender: "female",
      dateOfBirth: "1992-03-18",
      avatar: HOSPITAL_AVATARS[i % HOSPITAL_AVATARS.length],
      department: dept,
      departmentId: "dept-hosp-nurs",
      designation: desig,
      role: "employee",
      managerId: "emp-hosp-1005",
      managerName: "Sister Mary Varghese",
      employmentType: "full_time",
      status: "active",
      dateOfJoining: "2021-08-10",
      salary: 680000,
      accessScope: "assigned_branch_only",
    });
  }

  // 7. Ward Boys & Patient Attendants (120) - ID 1203 to 1322
  for (let i = 1; i <= 120; i++) {
    const idNum = 1202 + i;
    let email = `wardboy${i}@dynamitehospital.com`;
    let desig = "Patient Ward Attendant";
    let dept = "Hospital Operations & Facilities";
    let wbName = `Ward Attendant ${i}`;

    if (i <= 30) {
      email = `wardboy.er${i}@dynamitehospital.com`;
      desig = "Emergency Trauma & Stretcher Attendant";
      dept = "Emergency & Critical Care";
      wbName = i === 1 ? "Rameshwar Yadav" : `Trauma Attendant ${i}`;
    } else if (i <= 55) {
      const otNum = i - 30;
      email = `wardboy.ot${otNum}@dynamitehospital.com`;
      desig = "OT Patient Shifting Attendant";
      dept = "Surgery & Anesthesia";
      wbName = `OT Attendant ${otNum}`;
    } else if (i <= 90) {
      const wNum = i - 55;
      email = `wardboy.ward${wNum}@dynamitehospital.com`;
      desig = "In-Patient Floor Attendant";
      wbName = `Floor Attendant ${wNum}`;
    } else if (i <= 105) {
      const dNum = i - 90;
      email = `wardboy.diag${dNum}@dynamitehospital.com`;
      desig = "Diagnostic Escort (CT / MRI / X-Ray)";
      wbName = `Diagnostic Escort ${dNum}`;
    } else {
      const bmwNum = i - 105;
      email = `wardboy.bmw${bmwNum}@dynamitehospital.com`;
      desig = "Bio-Medical Waste & Morgue Handler";
      wbName = `BMW Handler ${bmwNum}`;
    }

    addEmp({
      id: `emp-hosp-${idNum}`,
      employeeId: `HOSP-${idNum}`,
      firstName: wbName.split(" ")[0] || "Attendant",
      lastName: wbName.split(" ").slice(-1)[0] || `${i}`,
      name: wbName,
      email,
      loginEmail: email,
      phone: `+91 11 4988 ${6000 + i}`,
      gender: "male",
      dateOfBirth: "1995-10-05",
      avatar: HOSPITAL_AVATARS[i % HOSPITAL_AVATARS.length],
      department: dept,
      departmentId: "dept-hosp-hops",
      designation: desig,
      role: "employee",
      managerId: "emp-hosp-1003",
      managerName: "Col. Sanjeev Khanna",
      employmentType: "full_time",
      status: "active",
      dateOfJoining: "2022-02-14",
      salary: 340000,
      accessScope: "assigned_branch_only",
    });
  }

  // 8. Hospital Non-Clinical Staff (100) - ID 1323 to 1422
  for (let i = 1; i <= 100; i++) {
    const idNum = 1322 + i;
    let email = `staff${i}@dynamitehospital.com`;
    let desig = "Hospital Operations Staff";
    let dept = "Medical Records & Billing";
    let staffName = `Hospital Staff ${i}`;

    if (i <= 20) {
      email = `staff.billing${i}@dynamitehospital.com`;
      desig = "Senior TPA & Cashless Billing Officer";
      staffName = i === 1 ? "Kavita Rathi" : `Billing Executive ${i}`;
    } else if (i <= 35) {
      const aNum = i - 20;
      email = `staff.admissions${aNum}@dynamitehospital.com`;
      desig = "IPD / OPD Admissions Coordinator";
      staffName = aNum === 1 ? "Nikhil Sharma" : `Admissions Officer ${aNum}`;
    } else if (i <= 50) {
      const mNum = i - 35;
      email = `staff.mrd${mNum}@dynamitehospital.com`;
      desig = "Medical Records ICD-10 Coder";
      staffName = `MRD Specialist ${mNum}`;
    } else if (i <= 65) {
      const bNum = i - 50;
      email = `staff.biomed${bNum}@dynamitehospital.com`;
      desig = "Biomedical Maintenance Technician";
      dept = "Biomedical Engineering";
      staffName = bNum === 1 ? "Anil Deshmukh" : `Biomedical Tech ${bNum}`;
    } else if (i <= 80) {
      const itNum = i - 65;
      email = `staff.it${itNum}@dynamitehospital.com`;
      desig = "Hospital HIS & EMR Systems Admin";
      dept = "Clinical Administration";
      staffName = `Hospital IT Admin ${itNum}`;
    } else {
      const gNum = i - 80;
      email = `staff.guest${gNum}@dynamitehospital.com`;
      desig = "Patient Floor Relations Executive";
      dept = "Hospital Operations & Facilities";
      staffName = `Guest Relations ${gNum}`;
    }

    addEmp({
      id: `emp-hosp-${idNum}`,
      employeeId: `HOSP-${idNum}`,
      firstName: staffName.split(" ")[0] || "Staff",
      lastName: staffName.split(" ").slice(-1)[0] || `${i}`,
      name: staffName,
      email,
      loginEmail: email,
      phone: `+91 11 4988 ${5000 + i}`,
      gender: i % 2 === 0 ? "female" : "male",
      dateOfBirth: "1994-06-25",
      avatar: HOSPITAL_AVATARS[i % HOSPITAL_AVATARS.length],
      department: dept,
      departmentId: "dept-hosp-mrd",
      designation: desig,
      role: "employee",
      managerId: "emp-hosp-1003",
      managerName: "Col. Sanjeev Khanna",
      employmentType: "full_time",
      status: "active",
      dateOfJoining: "2022-05-18",
      salary: 580000,
      accessScope: "assigned_branch_only",
    });
  }

  // 9. Hospital Stock Keepers (15) - ID 1423 to 1437
  const stockCategories = [
    { prefix: "stock.pharma", desig: "Central Pharmacy Drug Store Keeper", dept: "Pharmacy & Dispensing", name: "Gopal Krishna Murthy" },
    { prefix: "stock.surgery", desig: "OT Implants & Consumables Store Keeper", dept: "Surgery & Anesthesia", name: "S. Ramanathan" },
    { prefix: "stock.biomed", desig: "Biomedical Equipment & Spares Store Keeper", dept: "Biomedical Engineering", name: "R. Balakrishnan" },
    { prefix: "stock.lab", desig: "Pathology Reagents & Blood Bank Store Keeper", dept: "Pathology & Blood Bank", name: "Vikram Sengupta" },
    { prefix: "stock.linen", desig: "Linen & Sterile Packs Store Keeper", dept: "Hospital Operations & Facilities", name: "Manoj Chawla" },
  ];
  let skCount = 1;
  stockCategories.forEach((sc) => {
    for (let j = 1; j <= 3; j++) {
      const idNum = 1422 + skCount;
      const email = `${sc.prefix}${j}@dynamitehospital.com`;
      const sName = j === 1 ? sc.name : `${sc.name} (Associate ${j})`;

      addEmp({
        id: `emp-hosp-${idNum}`,
        employeeId: `HOSP-${idNum}`,
        firstName: sName.split(" ")[0],
        lastName: sName.split(" ").slice(-1)[0],
        name: sName,
        email,
        loginEmail: email,
        phone: `+91 11 4988 ${9000 + skCount}`,
        gender: "male",
        dateOfBirth: "1988-12-04",
        avatar: HOSPITAL_AVATARS[skCount % HOSPITAL_AVATARS.length],
        department: sc.dept,
        departmentId: "dept-hosp-phar",
        designation: sc.desig,
        role: "employee",
        managerId: "emp-hosp-1003",
        managerName: "Col. Sanjeev Khanna",
        employmentType: "full_time",
        status: "active",
        dateOfJoining: "2020-11-01",
        salary: 520000,
        accessScope: "assigned_branch_only",
      });
      skCount++;
    }
  });

  return employees;
}
