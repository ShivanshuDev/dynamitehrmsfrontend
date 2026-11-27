import { apiClient } from "./api";
import { Employee, EmployeeFilterParams, EmployeePromotionDTO, EmployeeStatus, EmployeeTimelineEvent, EmployeeTransferDTO } from "@/types/employee";
import { HierarchyNode, classifyHierarchyBand } from "@/types/hierarchy";
import { PaginatedResponse, ApiResponse } from "@/types/common";
import { appDatabase } from "./database/appDatabase.service";
import { companyService } from "./company.service";
import { sqlSanitizer } from "@/lib/security/sqlSanitizer";
import { redisService } from "@/lib/cache/redis.service";
import { cursorPagination, CursorPaginatedResult, CursorPaginationParams } from "@/lib/pagination/cursorPagination";
import { kafkaService } from "@/lib/kafka/kafka.service";
import { findSeededCompanyByDomainOrEmail, findSeededCompanyById } from "@/data/seededCompanies";

const EMPLOYEES_STORAGE_KEY = "weardynamite_db_employees";


export const INITIAL_MOCK_EMPLOYEES: Employee[] = [
  // ==========================================
  // BANGALORE GLOBAL TECHNOLOGY HQ (CMP-BLR-001)
  // ==========================================
  {
    id: "emp-101",
    employeeId: "WD-1001",
    firstName: "Shivanshu",
    lastName: "Mishra",
    name: "Shivanshu Mishra",
    email: "shivanshu.mishra@weardynamite.com",
    phone: "+91 98765 43210",
    gender: "male",
    dateOfBirth: "1994-08-15",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "Chief Technology Officer & Lead Architect",
    role: "super_admin",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2022-01-10",
    salary: 2800000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-blr-01",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
    accessScope: "all_branches",
    userAccessEnabled: true,
    loginEmail: "shivanshu.mishra@weardynamite.com",
    address: {
      street: "402, Embassy Golf Links",
      city: "Bangalore",
      state: "Karnataka",
      postalCode: "560071",
      country: "India",
    },
    emergencyContact: {
      name: "Ramesh Mishra",
      relationship: "Father",
      phone: "+91 98765 00001",
    },
  },
  {
    id: "emp-102",
    employeeId: "WD-1002",
    firstName: "Aarav",
    lastName: "Sharma",
    name: "Aarav Sharma",
    email: "aarav.sharma@weardynamite.com",
    phone: "+91 98765 11223",
    gender: "male",
    dateOfBirth: "1996-03-22",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "Director of Engineering & Systems",
    role: "admin",
    managerId: "emp-101",
    managerName: "Shivanshu Mishra",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2022-06-15",
    salary: 2400000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-blr-01",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    loginEmail: "aarav.sharma@weardynamite.com",
    address: {
      street: "12, Koramangala 4th Block",
      city: "Bangalore",
      state: "Karnataka",
      postalCode: "560034",
      country: "India",
    },
    emergencyContact: {
      name: "Sunita Sharma",
      relationship: "Mother",
      phone: "+91 98765 00002",
    },
  },
  {
    id: "emp-107",
    employeeId: "WD-1007",
    firstName: "Vikram",
    lastName: "Malhotra",
    name: "Vikram Malhotra",
    email: "vikram.malhotra@weardynamite.com",
    phone: "+91 98765 11990",
    gender: "male",
    dateOfBirth: "1993-05-18",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "Senior Team Lead - Frontend & Mobile",
    role: "manager",
    managerId: "emp-102",
    managerName: "Aarav Sharma",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2022-08-01",
    salary: 2100000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-blr-01",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    address: {
      street: "88, Indiranagar 100ft Road",
      city: "Bangalore",
      state: "Karnataka",
      postalCode: "560038",
      country: "India",
    },
    emergencyContact: {
      name: "Geeta Malhotra",
      relationship: "Spouse",
      phone: "+91 98765 00007",
    },
  },
  {
    id: "emp-108",
    employeeId: "WD-1008",
    firstName: "Neha",
    lastName: "Kapoor",
    name: "Neha Kapoor",
    email: "neha.kapoor@weardynamite.com",
    phone: "+91 98765 22881",
    gender: "female",
    dateOfBirth: "1994-09-25",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "Senior Team Lead - Backend & Cloud Services",
    role: "manager",
    managerId: "emp-102",
    managerName: "Aarav Sharma",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2022-09-15",
    salary: 2150000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-blr-01",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    address: {
      street: "15, HSR Layout Sector 1",
      city: "Bangalore",
      state: "Karnataka",
      postalCode: "560102",
      country: "India",
    },
    emergencyContact: {
      name: "Rajesh Kapoor",
      relationship: "Father",
      phone: "+91 98765 00008",
    },
  },
  {
    id: "emp-109",
    employeeId: "WD-1009",
    firstName: "Siddharth",
    lastName: "Verma",
    name: "Siddharth Verma",
    email: "siddharth.verma@weardynamite.com",
    phone: "+91 98765 33772",
    gender: "male",
    dateOfBirth: "1997-02-14",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "SDE 2 - Frontend Platform",
    role: "employee",
    managerId: "emp-107",
    managerName: "Vikram Malhotra",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2023-01-10",
    salary: 1650000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-blr-01",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    address: {
      street: "24, Whitefield Main Road",
      city: "Bangalore",
      state: "Karnataka",
      postalCode: "560066",
      country: "India",
    },
    emergencyContact: {
      name: "Anita Verma",
      relationship: "Mother",
      phone: "+91 98765 00009",
    },
  },
  {
    id: "emp-110",
    employeeId: "WD-1010",
    firstName: "Riya",
    lastName: "Sen",
    name: "Riya Sen",
    email: "riya.sen@weardynamite.com",
    phone: "+91 98765 44663",
    gender: "female",
    dateOfBirth: "1999-10-11",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "SDE 1 - UI & Web Development",
    role: "employee",
    managerId: "emp-109",
    managerName: "Siddharth Verma",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2023-07-01",
    salary: 1100000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-blr-01",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    address: {
      street: "77, Bellandur Outer Ring Rd",
      city: "Bangalore",
      state: "Karnataka",
      postalCode: "560103",
      country: "India",
    },
    emergencyContact: {
      name: "Subhash Sen",
      relationship: "Father",
      phone: "+91 98765 00010",
    },
  },
  {
    id: "emp-111",
    employeeId: "WD-1011",
    firstName: "Arjun",
    lastName: "Mehta",
    name: "Arjun Mehta",
    email: "arjun.mehta@weardynamite.com",
    phone: "+91 98765 55554",
    gender: "male",
    dateOfBirth: "2002-04-19",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "Software Engineering Intern - Frontend",
    role: "employee",
    managerId: "emp-110",
    managerName: "Riya Sen",
    employmentType: "intern",
    status: "active",
    dateOfJoining: "2024-02-01",
    salary: 420000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-blr-01",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    address: {
      street: "5, Marathahalli Bridge",
      city: "Bangalore",
      state: "Karnataka",
      postalCode: "560037",
      country: "India",
    },
    emergencyContact: {
      name: "Naveen Mehta",
      relationship: "Father",
      phone: "+91 98765 00011",
    },
  },
  {
    id: "emp-112",
    employeeId: "WD-1012",
    firstName: "Tanvi",
    lastName: "Joshi",
    name: "Tanvi Joshi",
    email: "tanvi.joshi@weardynamite.com",
    phone: "+91 98765 66445",
    gender: "female",
    dateOfBirth: "1996-08-30",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "SDE 2 - Distributed Cloud Systems",
    role: "employee",
    managerId: "emp-108",
    managerName: "Neha Kapoor",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2023-03-15",
    salary: 1700000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-blr-01",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    address: {
      street: "10, BTM Layout 2nd Stage",
      city: "Bangalore",
      state: "Karnataka",
      postalCode: "560076",
      country: "India",
    },
    emergencyContact: {
      name: "Manish Joshi",
      relationship: "Father",
      phone: "+91 98765 00012",
    },
  },
  {
    id: "emp-113",
    employeeId: "WD-1013",
    firstName: "Aditya",
    lastName: "Kulkarni",
    name: "Aditya Kulkarni",
    email: "aditya.kulkarni@weardynamite.com",
    phone: "+91 98765 77336",
    gender: "male",
    dateOfBirth: "1998-11-20",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "SDE 1 - API Services & Microservices",
    role: "employee",
    managerId: "emp-112",
    managerName: "Tanvi Joshi",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2023-08-15",
    salary: 1150000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-blr-01",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    address: {
      street: "19, JP Nagar 6th Phase",
      city: "Bangalore",
      state: "Karnataka",
      postalCode: "560078",
      country: "India",
    },
    emergencyContact: {
      name: "Shyam Kulkarni",
      relationship: "Father",
      phone: "+91 98765 00013",
    },
  },
  {
    id: "emp-114",
    employeeId: "WD-1014",
    firstName: "Rahul",
    lastName: "Nair",
    name: "Rahul Nair",
    email: "rahul.nair@weardynamite.com",
    phone: "+91 98765 88227",
    gender: "male",
    dateOfBirth: "2001-09-05",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "DevOps & Infrastructure Intern",
    role: "employee",
    managerId: "emp-112",
    managerName: "Tanvi Joshi",
    employmentType: "intern",
    status: "active",
    dateOfJoining: "2024-03-01",
    salary: 400000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-blr-01",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    address: {
      street: "32, Sarjapur Road",
      city: "Bangalore",
      state: "Karnataka",
      postalCode: "560035",
      country: "India",
    },
    emergencyContact: {
      name: "Biju Nair",
      relationship: "Father",
      phone: "+91 98765 00014",
    },
  },

  // ==========================================
  // MUMBAI COMMERCIAL & EXECUTIVE HUB (CMP-BOM-002)
  // ==========================================
  {
    id: "emp-103",
    employeeId: "WD-1003",
    firstName: "Pooja",
    lastName: "Singhania",
    name: "Pooja Singhania",
    email: "pooja.singhania@weardynamite.com",
    phone: "+91 98765 22334",
    gender: "female",
    dateOfBirth: "1992-11-05",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    department: "Human Resources",
    departmentId: "dept-hr",
    designation: "Head of People & Regional Operations (Mumbai)",
    role: "hr_manager",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2023-02-01",
    salary: 2100000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-bom-02",
    branchCompanyId: "CMP-BOM-002",
    branchName: "Mumbai Commercial & Executive Hub",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    loginEmail: "pooja.singhania@weardynamite.com",
    address: {
      street: "704, Sea Breeze Towers, Bandra West",
      city: "Mumbai",
      state: "Maharashtra",
      postalCode: "400050",
      country: "India",
    },
    emergencyContact: {
      name: "Anand Singhania",
      relationship: "Spouse",
      phone: "+91 98765 00003",
    },
  },
  {
    id: "emp-104",
    employeeId: "WD-1004",
    firstName: "Rohan",
    lastName: "Verma",
    name: "Rohan Verma",
    email: "rohan.verma@weardynamite.com",
    phone: "+91 98765 33445",
    gender: "male",
    dateOfBirth: "1997-07-19",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    department: "Product & Design",
    departmentId: "dept-prod",
    designation: "Senior Team Lead - Product Design & UX",
    role: "manager",
    managerId: "emp-103",
    managerName: "Pooja Singhania",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2023-04-10",
    salary: 1850000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-bom-02",
    branchCompanyId: "CMP-BOM-002",
    branchName: "Mumbai Commercial & Executive Hub",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    loginEmail: "rohan.verma@weardynamite.com",
    address: {
      street: "501, Heritage Heights, Andheri West",
      city: "Mumbai",
      state: "Maharashtra",
      postalCode: "400053",
      country: "India",
    },
    emergencyContact: {
      name: "Kavita Verma",
      relationship: "Mother",
      phone: "+91 98765 00004",
    },
  },
  {
    id: "emp-115",
    employeeId: "WD-1015",
    firstName: "Meera",
    lastName: "Patel",
    name: "Meera Patel",
    email: "meera.patel@weardynamite.com",
    phone: "+91 98765 99118",
    gender: "female",
    dateOfBirth: "1996-06-12",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    department: "Product & Design",
    departmentId: "dept-prod",
    designation: "SDE 2 - Frontend & Design Systems",
    role: "employee",
    managerId: "emp-104",
    managerName: "Rohan Verma",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2023-06-01",
    salary: 1550000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-bom-02",
    branchCompanyId: "CMP-BOM-002",
    branchName: "Mumbai Commercial & Executive Hub",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    address: {
      street: "12, Juhu Tara Road",
      city: "Mumbai",
      state: "Maharashtra",
      postalCode: "400049",
      country: "India",
    },
    emergencyContact: {
      name: "Harish Patel",
      relationship: "Father",
      phone: "+91 98765 00015",
    },
  },
  {
    id: "emp-116",
    employeeId: "WD-1016",
    firstName: "Varun",
    lastName: "Saxena",
    name: "Varun Saxena",
    email: "varun.saxena@weardynamite.com",
    phone: "+91 98765 11009",
    gender: "male",
    dateOfBirth: "1999-01-22",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    department: "Product & Design",
    departmentId: "dept-prod",
    designation: "SDE 1 - UI Interaction Developer",
    role: "employee",
    managerId: "emp-115",
    managerName: "Meera Patel",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2023-11-15",
    salary: 1050000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-bom-02",
    branchCompanyId: "CMP-BOM-002",
    branchName: "Mumbai Commercial & Executive Hub",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    address: {
      street: "44, Powai Vihar Complex",
      city: "Mumbai",
      state: "Maharashtra",
      postalCode: "400076",
      country: "India",
    },
    emergencyContact: {
      name: "Ravi Saxena",
      relationship: "Father",
      phone: "+91 98765 00016",
    },
  },
  {
    id: "emp-117",
    employeeId: "WD-1017",
    firstName: "Sneha",
    lastName: "Iyer",
    name: "Sneha Iyer",
    email: "sneha.iyer@weardynamite.com",
    phone: "+91 98765 22110",
    gender: "female",
    dateOfBirth: "2002-07-14",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    department: "Product & Design",
    departmentId: "dept-prod",
    designation: "Product Design & Research Intern",
    role: "employee",
    managerId: "emp-116",
    managerName: "Varun Saxena",
    employmentType: "intern",
    status: "active",
    dateOfJoining: "2024-01-10",
    salary: 380000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-bom-02",
    branchCompanyId: "CMP-BOM-002",
    branchName: "Mumbai Commercial & Executive Hub",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    address: {
      street: "8, Chembur East",
      city: "Mumbai",
      state: "Maharashtra",
      postalCode: "400071",
      country: "India",
    },
    emergencyContact: {
      name: "Suresh Iyer",
      relationship: "Father",
      phone: "+91 98765 00017",
    },
  },

  // ==========================================
  // HYDERABAD CYBER INNOVATION CENTER (CMP-HYD-003)
  // ==========================================
  {
    id: "emp-105",
    employeeId: "WD-1005",
    firstName: "Ananya",
    lastName: "Rao",
    name: "Ananya Rao",
    email: "ananya.rao@weardynamite.com",
    phone: "+91 98765 44556",
    gender: "female",
    dateOfBirth: "1995-09-12",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "AI Research & Regional Engineering Lead",
    role: "manager",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2023-08-01",
    salary: 2400000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-hyd-03",
    branchCompanyId: "CMP-HYD-003",
    branchName: "Hyderabad Cyber Innovation Center",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    loginEmail: "ananya.rao@weardynamite.com",
    address: {
      street: "Flat 302, Cyber Residency, HITEC City",
      city: "Hyderabad",
      state: "Telangana",
      postalCode: "500081",
      country: "India",
    },
    emergencyContact: {
      name: "Srinivas Rao",
      relationship: "Father",
      phone: "+91 98765 00005",
    },
  },
  {
    id: "emp-106",
    employeeId: "WD-1006",
    firstName: "Karthik",
    lastName: "Narayan",
    name: "Karthik Narayan",
    email: "karthik.narayan@weardynamite.com",
    phone: "+91 98765 55667",
    gender: "male",
    dateOfBirth: "1998-12-01",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "Senior Team Lead - Cloud & DevOps",
    role: "manager",
    managerId: "emp-105",
    managerName: "Ananya Rao",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2024-01-15",
    salary: 1950000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-hyd-03",
    branchCompanyId: "CMP-HYD-003",
    branchName: "Hyderabad Cyber Innovation Center",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    loginEmail: "karthik.narayan@weardynamite.com",
    address: {
      street: "Plot 45, Gachibowli",
      city: "Hyderabad",
      state: "Telangana",
      postalCode: "500032",
      country: "India",
    },
    emergencyContact: {
      name: "Meena Narayan",
      relationship: "Sister",
      phone: "+91 98765 00006",
    },
  },
  {
    id: "emp-118",
    employeeId: "WD-1018",
    firstName: "Divya",
    lastName: "Krishna",
    name: "Divya Krishna",
    email: "divya.krishna@weardynamite.com",
    phone: "+91 98765 33221",
    gender: "female",
    dateOfBirth: "1997-04-08",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "SDE 2 - Machine Learning Engineer",
    role: "employee",
    managerId: "emp-106",
    managerName: "Karthik Narayan",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2023-09-01",
    salary: 1750000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-hyd-03",
    branchCompanyId: "CMP-HYD-003",
    branchName: "Hyderabad Cyber Innovation Center",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    address: {
      street: "21, Madhapur Main Road",
      city: "Hyderabad",
      state: "Telangana",
      postalCode: "500081",
      country: "India",
    },
    emergencyContact: {
      name: "K. Krishna",
      relationship: "Father",
      phone: "+91 98765 00018",
    },
  },
  {
    id: "emp-119",
    employeeId: "WD-1019",
    firstName: "Sai",
    lastName: "Teja",
    name: "Sai Teja",
    email: "sai.teja@weardynamite.com",
    phone: "+91 98765 44332",
    gender: "male",
    dateOfBirth: "1999-05-16",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "SDE 1 - MLOps Pipeline Developer",
    role: "employee",
    managerId: "emp-118",
    managerName: "Divya Krishna",
    employmentType: "full_time",
    status: "active",
    dateOfJoining: "2023-12-01",
    salary: 1100000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-hyd-03",
    branchCompanyId: "CMP-HYD-003",
    branchName: "Hyderabad Cyber Innovation Center",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    address: {
      street: "14, Kondapur Silicon Valley",
      city: "Hyderabad",
      state: "Telangana",
      postalCode: "500084",
      country: "India",
    },
    emergencyContact: {
      name: "Venkatesh Teja",
      relationship: "Father",
      phone: "+91 98765 00019",
    },
  },
  {
    id: "emp-120",
    employeeId: "WD-1020",
    firstName: "Pranav",
    lastName: "Reddy",
    name: "Pranav Reddy",
    email: "pranav.reddy@weardynamite.com",
    phone: "+91 98765 55443",
    gender: "male",
    dateOfBirth: "2002-08-22",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    department: "Engineering & Architecture",
    departmentId: "dept-eng",
    designation: "AI Systems & Python Intern",
    role: "employee",
    managerId: "emp-119",
    managerName: "Sai Teja",
    employmentType: "intern",
    status: "active",
    dateOfJoining: "2024-02-15",
    salary: 400000,
    companyId: "comp-dynamite",
    companyName: "Dynamite Technologies",
    branchId: "branch-hyd-03",
    branchCompanyId: "CMP-HYD-003",
    branchName: "Hyderabad Cyber Innovation Center",
    accessScope: "assigned_branch_only",
    userAccessEnabled: true,
    address: {
      street: "60, Financial District Nanakramguda",
      city: "Hyderabad",
      state: "Telangana",
      postalCode: "500032",
      country: "India",
    },
    emergencyContact: {
      name: "B. Reddy",
      relationship: "Father",
      phone: "+91 98765 00020",
    },
  },
];

export const employeeService = {
  getStoredEmployees(companyId?: string): Employee[] {
    if (typeof window === "undefined") return [];
    try {
      const list = appDatabase.getEmployees({ companyId });
      if (list && list.length > 0) {
        return list;
      }
      // Initialize dynamic sector database for target or active company
      const company = companyId ? (findSeededCompanyById(companyId) || companyService.getCurrentCompanySync()) : companyService.getCurrentCompanySync();
      const initialized = appDatabase.initializeSectorDatabase(company, company.businessSector, false);
      return initialized.employees;
    } catch {
      return [];
    }
  },

  saveStoredEmployees(list: Employee[]): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("weardynamite_db_employees", JSON.stringify(list));
      redisService.invalidatePattern("employees:*");
      appDatabase.broadcastChange("saveStoredEmployees");
    } catch (err) {
      console.error("Failed to save employees to localStorage:", err);
    }
  },

  /**
   * Promote employee to higher designation with salary adjustment & audit trail
   */
  async promoteEmployee(dto: EmployeePromotionDTO): Promise<Employee> {
    const updated = appDatabase.promoteEmployee(dto);
    redisService.invalidatePattern("employees:*");
    try {
      await apiClient.post(`/employees/${dto.employeeId}/promote`, dto);
    } catch {}

    // Stream promotion event to Kafka
    kafkaService.produce({
      topic: "hrms.employee.lifecycle",
      key: dto.employeeId,
      value: {
        eventType: "employee_promoted",
        employeeId: dto.employeeId,
        newDesignation: dto.newDesignation,
        newSalary: dto.newSalary,
        effectiveDate: dto.effectiveDate,
        reason: dto.reason,
      },
      headers: {
        sourceModule: "employee.promotions",
        senderId: dto.employeeId,
      },
    });

    return updated;
  },

  /**
   * Fetch aggregate headcount and workforce metrics for a company
   */
  async getEmployeeStats(companyId?: string): Promise<{
    total: number;
    active: number;
    onLeave: number;
    pendingOffers: number;
  }> {
    const targetCompId =
      companyId ||
      (typeof window !== "undefined"
        ? (() => {
            try {
              const u = JSON.parse(localStorage.getItem("currentUser") || localStorage.getItem("user") || "{}");
              if (u.companyId) return u.companyId;
              const em = (u.email || "").toLowerCase();
              const matched = findSeededCompanyByDomainOrEmail(em);
              if (matched) return matched.id;
            } catch {}
            return companyService.getCurrentCompanySync().id;
          })()
        : companyService.getCurrentCompanySync().id);

    const emps = this.getStoredEmployees(targetCompId).filter(
      (e) => (e.companyId || companyService.getCurrentCompanySync().id) === targetCompId
    );

    return {
      total: emps.length,
      active: emps.filter((e) => e.status === "active").length,
      onLeave: emps.filter((e) => e.status === "on_leave").length,
      pendingOffers: 0,
    };
  },

  /**
   * Fetch employees with filtering, searching, branch scoping, and offset pagination
   * Protected with SQL injection neutralization and Redis cache-aside
   */
  async getEmployees(params: EmployeeFilterParams = {}): Promise<PaginatedResponse<Employee>> {
    const sanitizedSearch = sqlSanitizer.sanitizeSearchTerm(params.search);
    const sanitizedDept = sqlSanitizer.sanitizeString(params.department);
    const sanitizedStatus = sqlSanitizer.sanitizeString(params.status);
    const sanitizedType = sqlSanitizer.sanitizeString(params.employmentType);
    const sanitizedSortBy = params.sortBy
      ? sqlSanitizer.validateColumnName(params.sortBy, ["name", "department", "status", "dateOfJoining", "salary", "id", "employeeId"])
      : "name";
    const sanitizedSortOrder = sqlSanitizer.validateSortOrder(params.sortOrder);

    const safeParams: EmployeeFilterParams = {
      ...params,
      search: sanitizedSearch,
      department: sanitizedDept,
      status: sanitizedStatus,
      employmentType: sanitizedType,
      sortBy: sanitizedSortBy,
      sortOrder: sanitizedSortOrder,
    };

    const cacheKey = `employees:offset:${JSON.stringify(safeParams)}`;

    return redisService.remember(cacheKey, 30, async () => {
      try {
        const response = await apiClient.get<ApiResponse<Employee[]>>("/employees", {
          params: {
            search: safeParams.search,
            department: safeParams.department !== "all" ? safeParams.department : undefined,
            status: safeParams.status !== "all" ? safeParams.status : undefined,
            employmentType: safeParams.employmentType !== "all" ? safeParams.employmentType : undefined,
            companyId: safeParams.companyId,
            branchId: safeParams.branchId !== "all" ? safeParams.branchId : undefined,
            branchCompanyId: safeParams.branchCompanyId,
            page: safeParams.page || 1,
            limit: safeParams.limit || 8,
          },
        });

        const items = response.data?.data || [];
        const meta = response.data?.meta as {
          page?: number;
          limit?: number;
          total?: number;
          totalPages?: number;
        } | undefined;

        if (items.length > 0) {
          return {
            data: items,
            pagination: {
              page: meta?.page || safeParams.page || 1,
              limit: meta?.limit || safeParams.limit || 8,
              total: meta?.total ?? items.length,
              totalPages: meta?.totalPages || Math.ceil((meta?.total ?? items.length) / (safeParams.limit || 8)) || 1,
            },
          };
        }
      } catch {}

      // Offline / Mock Data with strict company & branch scoping
      const targetCompanyId =
        safeParams.companyId ||
        (typeof window !== "undefined"
          ? (() => {
              try {
                const u = JSON.parse(localStorage.getItem("currentUser") || localStorage.getItem("user") || "{}");
                if (u.companyId) return u.companyId;
                const em = (u.email || "").toLowerCase();
                const matched = findSeededCompanyByDomainOrEmail(em);
                if (matched) return matched.id;
              } catch {}
              return companyService.getCurrentCompanySync().id;
            })()
          : companyService.getCurrentCompanySync().id);

      let all = this.getStoredEmployees(targetCompanyId);
      all = all.filter((e) => (e.companyId || companyService.getCurrentCompanySync().id) === targetCompanyId);

      // 1. Strict Branch Filter / Scoping
      if (safeParams.branchId && safeParams.branchId !== "all") {
        all = all.filter((e) => e.branchId === safeParams.branchId || e.branchCompanyId === safeParams.branchId);
      }
      if (safeParams.branchCompanyId) {
        all = all.filter((e) => e.branchCompanyId === safeParams.branchCompanyId);
      }

      // 2. Department filter
      if (safeParams.department && safeParams.department !== "all") {
        all = all.filter((e) => e.department.toLowerCase() === safeParams.department?.toLowerCase() || e.departmentId === safeParams.department);
      }

      // 3. Status filter
      if (safeParams.status && safeParams.status !== "all") {
        all = all.filter((e) => e.status === safeParams.status);
      }

      // 4. Employment Type filter
      if (safeParams.employmentType && safeParams.employmentType !== "all") {
        all = all.filter((e) => e.employmentType === safeParams.employmentType);
      }

      // 4b. Business Sector filter
      if (safeParams.businessSector && safeParams.businessSector !== "all") {
        const targetSector = safeParams.businessSector.toLowerCase();
        all = all.filter((e) => {
          const sec = (e.businessSector || "").toLowerCase();
          return sec === targetSector || sec.includes(targetSector) || targetSector.includes(sec) || (!sec && targetSector.includes("technology"));
        });
      }

      // 5. Search keyword
      if (safeParams.search && safeParams.search.trim()) {
        const q = safeParams.search.toLowerCase();
        all = all.filter(
          (e) =>
            e.name.toLowerCase().includes(q) ||
            e.employeeId.toLowerCase().includes(q) ||
            e.email.toLowerCase().includes(q) ||
            e.designation.toLowerCase().includes(q) ||
            (e.branchName && e.branchName.toLowerCase().includes(q))
        );
      }

      // 6. Sorting
      all.sort((a, b) => {
        const field = safeParams.sortBy || "name";
        const valA = (a as any)[field] ?? "";
        const valB = (b as any)[field] ?? "";
        const cmp = typeof valA === "number" && typeof valB === "number" ? valA - valB : String(valA).localeCompare(String(valB));
        return safeParams.sortOrder === "desc" ? -cmp : cmp;
      });

      const page = safeParams.page || 1;
      const limit = safeParams.limit || 8;
      const total = all.length;
      const totalPages = Math.ceil(total / limit) || 1;
      const start = (page - 1) * limit;
      const paged = all.slice(start, start + limit);

      return {
        data: paged,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      };
    });
  },

  /**
   * High-Performance Cursor-Based Pagination for enterprise workforce scaling
   * Prevents drift, uses Redis cache-aside, and sanitizes all filters
   */
  async getEmployeesCursor(
    params: CursorPaginationParams & EmployeeFilterParams = {}
  ): Promise<CursorPaginatedResult<Employee>> {
    const sanitizedSearch = sqlSanitizer.sanitizeSearchTerm(params.search);
    const sanitizedDept = sqlSanitizer.sanitizeString(params.department);
    const sanitizedStatus = sqlSanitizer.sanitizeString(params.status);
    const sanitizedType = sqlSanitizer.sanitizeString(params.employmentType);
    const sanitizedSortBy = params.sortBy
      ? sqlSanitizer.validateColumnName(params.sortBy, ["name", "department", "status", "dateOfJoining", "salary", "id", "employeeId"])
      : "name";
    const sanitizedSortOrder = sqlSanitizer.validateSortOrder(params.sortOrder);

    const safeParams = {
      ...params,
      search: sanitizedSearch,
      department: sanitizedDept,
      status: sanitizedStatus,
      employmentType: sanitizedType,
      sortBy: sanitizedSortBy,
      sortOrder: sanitizedSortOrder,
    };

    const cacheKey = `employees:cursor:${JSON.stringify(safeParams)}`;

    return redisService.remember(cacheKey, 30, async () => {
      const targetCompanyId =
        safeParams.companyId ||
        (typeof window !== "undefined"
          ? (() => {
              try {
                const u = JSON.parse(localStorage.getItem("currentUser") || localStorage.getItem("user") || "{}");
                if (u.companyId) return u.companyId;
                const em = (u.email || "").toLowerCase();
                const matched = findSeededCompanyByDomainOrEmail(em);
                if (matched) return matched.id;
              } catch {}
              return companyService.getCurrentCompanySync().id;
            })()
          : companyService.getCurrentCompanySync().id);

      let all = this.getStoredEmployees(targetCompanyId);
      all = all.filter((e) => (e.companyId || companyService.getCurrentCompanySync().id) === targetCompanyId);

      // 1. Strict Branch Filter / Scoping
      if (safeParams.branchId && safeParams.branchId !== "all") {
        all = all.filter((e) => e.branchId === safeParams.branchId || e.branchCompanyId === safeParams.branchId);
      }
      if (safeParams.branchCompanyId) {
        all = all.filter((e) => e.branchCompanyId === safeParams.branchCompanyId);
      }

      // 2. Department filter
      if (safeParams.department && safeParams.department !== "all") {
        all = all.filter((e) => e.department.toLowerCase() === safeParams.department?.toLowerCase() || e.departmentId === safeParams.department);
      }

      // 3. Status filter
      if (safeParams.status && safeParams.status !== "all") {
        all = all.filter((e) => e.status === safeParams.status);
      }

      // 4. Employment Type filter
      if (safeParams.employmentType && safeParams.employmentType !== "all") {
        all = all.filter((e) => e.employmentType === safeParams.employmentType);
      }

      // 4b. Business Sector filter
      if (safeParams.businessSector && safeParams.businessSector !== "all") {
        const targetSector = safeParams.businessSector.toLowerCase();
        all = all.filter((e) => {
          const sec = (e.businessSector || "").toLowerCase();
          return sec === targetSector || sec.includes(targetSector) || targetSector.includes(sec) || (!sec && targetSector.includes("technology"));
        });
      }

      // 5. Search keyword
      if (safeParams.search && safeParams.search.trim()) {
        const q = safeParams.search.toLowerCase();
        all = all.filter(
          (e) =>
            e.name.toLowerCase().includes(q) ||
            e.employeeId.toLowerCase().includes(q) ||
            e.email.toLowerCase().includes(q) ||
            e.designation.toLowerCase().includes(q) ||
            (e.branchName && e.branchName.toLowerCase().includes(q))
        );
      }

      return cursorPagination.paginate(all, {
        limit: safeParams.limit || 8,
        after: safeParams.after,
        before: safeParams.before,
        sortBy: safeParams.sortBy || "name",
        sortOrder: safeParams.sortOrder || "asc",
      });
    });
  },

  /**
   * Fetch employee details by ID or Employee ID
   */
  async getEmployeeById(id: string): Promise<Employee> {
    try {
      const response = await apiClient.get<ApiResponse<Employee>>(`/employees/${id}`);
      if (response.data.data) {
        return response.data.data;
      }
    } catch {}

    const all = this.getStoredEmployees();
    const found = all.find((e) => e.id === id || e.employeeId === id);
    if (!found) {
      throw new Error(`Employee with ID ${id} not found.`);
    }
    return found;
  },

  /**
   * Create a new employee record
   */
  async createEmployee(data: Partial<Employee>): Promise<Employee> {
    const sanitized = sqlSanitizer.sanitizeObject(data);
    const newEmp: Employee = {
      ...(sanitized as unknown as Employee),
      id: "emp-" + Date.now(),
      employeeId: sanitized.employeeId || "WD-" + Math.floor(1000 + Math.random() * 9000),
      name: `${sanitized.firstName || ""} ${sanitized.lastName || ""}`.trim() || sanitized.name || "New Employee",
    };

    try {
      const response = await apiClient.post<ApiResponse<Employee>>("/employees", newEmp);
      if (response.data.data) {
        const stored = this.getStoredEmployees();
        stored.unshift(response.data.data);
        this.saveStoredEmployees(stored);
        return response.data.data;
      }
    } catch {}

    const stored = this.getStoredEmployees();
    stored.unshift(newEmp);
    this.saveStoredEmployees(stored);

    // Stream talent onboarding to Kafka
    kafkaService.produce({
      topic: "hrms.employee.lifecycle",
      key: newEmp.id,
      value: {
        eventType: "employee_onboarded",
        employeeId: newEmp.id,
        code: newEmp.employeeId,
        name: newEmp.name,
        department: newEmp.department,
        designation: newEmp.designation,
        status: newEmp.status,
      },
      headers: {
        sourceModule: "employee.lifecycle",
        senderId: newEmp.id,
      },
    });

    return newEmp;
  },

  /**
   * Update existing employee details
   */
  async updateEmployee(id: string, data: Partial<Employee>): Promise<Employee> {
    const sanitized = sqlSanitizer.sanitizeObject(data);
    try {
      const response = await apiClient.put<ApiResponse<Employee>>(`/employees/${id}`, sanitized);
      if (response.data.data) {
        const stored = this.getStoredEmployees().map((e) => (e.id === id ? response.data.data : e));
        this.saveStoredEmployees(stored);

        kafkaService.produce({
          topic: "hrms.employee.lifecycle",
          key: id,
          value: {
            eventType: "employee_profile_updated",
            employeeId: id,
            updatedFields: Object.keys(sanitized),
          },
          headers: {
            sourceModule: "employee.lifecycle",
            senderId: id,
          },
        });

        return response.data.data;
      }
    } catch {}

    const stored = this.getStoredEmployees();
    const index = stored.findIndex((e) => e.id === id);
    if (index === -1) throw new Error("Employee not found");
    stored[index] = { ...stored[index], ...sanitized };
    this.saveStoredEmployees(stored);

    kafkaService.produce({
      topic: "hrms.employee.lifecycle",
      key: id,
      value: {
        eventType: "employee_profile_updated",
        employeeId: id,
        updatedFields: Object.keys(sanitized),
      },
      headers: {
        sourceModule: "employee.lifecycle",
        senderId: id,
      },
    });

    return stored[index];
  },

  /**
   * Update employee status
   */
  async updateStatus(id: string, status: EmployeeStatus): Promise<Employee> {
    try {
      const response = await apiClient.patch<ApiResponse<Employee>>(`/employees/${id}/status`, { status });
      if (response.data.data) {
        return response.data.data;
      }
    } catch {}

    return this.updateEmployee(id, { status });
  },

  /**
   * Delete employee
   */
  async deleteEmployee(id: string): Promise<boolean> {
    try {
      await apiClient.delete(`/employees/${id}`);
    } catch {}

    const stored = this.getStoredEmployees().filter((e) => e.id !== id);
    this.saveStoredEmployees(stored);
    return true;
  },

  /**
   * Bulk delete employees
   */
  async bulkDeleteEmployees(ids: string[]): Promise<boolean> {
    try {
      await apiClient.post("/employees/bulk-delete", { ids });
    } catch {}

    const stored = this.getStoredEmployees().filter((e) => !ids.includes(e.id));
    this.saveStoredEmployees(stored);
    return true;
  },

  /**
   * Transfer an employee to another corporate branch / operating location
   */
  async transferEmployee(employeeId: string, transferData: EmployeeTransferDTO): Promise<Employee> {
    const employees = this.getStoredEmployees();
    const index = employees.findIndex((e) => e.id === employeeId);
    if (index === -1) throw new Error("Employee not found");

    const prevBranchName = employees[index].branchName || "Previous Operating Branch";
    const prevBranchCompanyId = employees[index].branchCompanyId || "CMP-PREV";

    const timelineEvent: EmployeeTimelineEvent = {
      id: "transfer-" + Date.now(),
      title: `Transferred to ${transferData.targetBranchName}`,
      description: `Relocated from ${prevBranchName} (${prevBranchCompanyId}) to ${transferData.targetBranchName} (${transferData.targetBranchCompanyId}). Reason: ${transferData.reason}.${transferData.notes ? ` Handover Notes: ${transferData.notes}` : ""}`,
      date: transferData.effectiveDate,
      category: "branch_transfer",
    };

    const existingTimeline = employees[index].timeline || [];
    const updatedTimeline = [timelineEvent, ...existingTimeline];

    const updatedEmployee: Employee = {
      ...employees[index],
      branchId: transferData.targetBranchId,
      branchCompanyId: transferData.targetBranchCompanyId,
      branchName: transferData.targetBranchName,
      department: transferData.newDepartment || employees[index].department,
      managerName: transferData.newManagerName || employees[index].managerName,
      timeline: updatedTimeline,
    };

    employees[index] = updatedEmployee;
    this.saveStoredEmployees(employees);

    try {
      await apiClient.post(`/employees/${employeeId}/transfer`, transferData);
    } catch {}

    return updatedEmployee;
  },

  /**
   * Assign or reassign an employee's reporting manager.
   * - Prohibits self-reporting (A cannot report to A)
   * - Enforces branch boundary (A and manager must be at the same branch)
   * - Prohibits circular reporting loops (A cannot report to B if B reports to A)
   */
  async assignReportingManager(
    employeeId: string,
    managerId: string | null,
    notes?: string
  ): Promise<Employee> {
    const employees = this.getStoredEmployees();
    const index = employees.findIndex((e) => e.id === employeeId);
    if (index === -1) throw new Error("Employee not found");

    const employee = employees[index];

    if (managerId) {
      if (managerId === employeeId) {
        throw new Error("An employee cannot be assigned as their own reporting manager.");
      }

      const manager = employees.find((e) => e.id === managerId);
      if (!manager) throw new Error("Selected reporting manager not found.");

      // Branch boundary check
      if (manager.branchId && employee.branchId && manager.branchId !== employee.branchId) {
        throw new Error(
          `Manager must be stationed in the same operating branch (${employee.branchCompanyId || "Current Branch"}).`
        );
      }

      // Check for circular reporting loops
      let currentManagerId: string | undefined = manager.managerId;
      const visited = new Set<string>([manager.id]);
      while (currentManagerId) {
        if (currentManagerId === employeeId) {
          throw new Error(
            `Circular reporting detected: ${manager.name} already reports directly or indirectly to ${employee.name}.`
          );
        }
        if (visited.has(currentManagerId)) break;
        visited.add(currentManagerId);
        const next = employees.find((e) => e.id === currentManagerId);
        currentManagerId = next?.managerId;
      }

      const timelineEvent: EmployeeTimelineEvent = {
        id: "mgmt-" + Date.now(),
        title: `Reporting Manager Assigned: ${manager.name}`,
        description: `Reporting line updated to ${manager.name} (${manager.designation} • ${manager.department}).${notes ? ` Notes: ${notes}` : ""}`,
        date: new Date().toISOString().split("T")[0],
        category: "promotion",
      };

      const updatedTimeline = [timelineEvent, ...(employee.timeline || [])];

      const updatedEmployee: Employee = {
        ...employee,
        managerId: manager.id,
        managerName: manager.name,
        timeline: updatedTimeline,
      };

      employees[index] = updatedEmployee;
      this.saveStoredEmployees(employees);
      appDatabase.assignManager(employeeId, managerId, notes);

      try {
        await apiClient.patch(`/employees/${employeeId}/manager`, { managerId, notes });
      } catch {}

      return updatedEmployee;
    } else {
      // Clear reporting manager (top-level executive)
      const timelineEvent: EmployeeTimelineEvent = {
        id: "mgmt-" + Date.now(),
        title: "Reporting Line Set to Direct Branch Head",
        description: `Direct reporting manager cleared.${notes ? ` Notes: ${notes}` : ""}`,
        date: new Date().toISOString().split("T")[0],
        category: "promotion",
      };

      const updatedEmployee: Employee = {
        ...employee,
        managerId: undefined,
        managerName: undefined,
        timeline: [timelineEvent, ...(employee.timeline || [])],
      };

      employees[index] = updatedEmployee;
      this.saveStoredEmployees(employees);
      appDatabase.assignManager(employeeId, null, notes);

      try {
        await apiClient.patch(`/employees/${employeeId}/manager`, { managerId: null });
      } catch {}

      return updatedEmployee;
    }
  },

  /**
   * Bulk assign direct subordinates / reportees under a superior / manager.
   */
  async assignSubordinates(
    managerId: string,
    subordinateIds: string[],
    notes?: string
  ): Promise<Employee[]> {
    const updatedEmployees: Employee[] = [];
    for (const subId of subordinateIds) {
      try {
        const emp = await this.assignReportingManager(subId, managerId, notes);
        updatedEmployees.push(emp);
      } catch (err) {
        console.warn(`Failed to assign subordinate ${subId}:`, err);
      }
    }
    return updatedEmployees;
  },

  /**
   * Build the complete hierarchy tree for a specific branch (or all branches)
   * with recursive role band metrics (Managers, Senior Team Leads, SDE 2, SDE 1, Interns).
   */
  getBranchHierarchyTree(branchId?: string): HierarchyNode[] {
    const allEmployees = this.getStoredEmployees();
    const branchEmployees = branchId && branchId !== "all"
      ? allEmployees.filter((e) => e.branchId === branchId || e.branchCompanyId === branchId)
      : allEmployees;

    const empMap = new Map<string, Employee>();
    branchEmployees.forEach((e) => empMap.set(e.id, e));

    // Group direct reports by managerId
    const reportsMap = new Map<string, Employee[]>();
    branchEmployees.forEach((e) => {
      const mId = e.managerId || "ROOT";
      if (!reportsMap.has(mId)) {
        reportsMap.set(mId, []);
      }
      reportsMap.get(mId)!.push(e);
    });

    const buildNode = (emp: Employee, visited = new Set<string>()): HierarchyNode => {
      visited.add(emp.id);
      const roleBand = classifyHierarchyBand(emp.designation, emp.role);
      const directChildren = (reportsMap.get(emp.id) || []).filter((c) => !visited.has(c.id));
      const directReportNodes = directChildren.map((c) => buildNode(c, new Set(visited)));

      // Calculate recursive descendant metrics
      let managersCount = 0;
      let teamLeadsCount = 0;
      let sde2Count = 0;
      let sde1Count = 0;
      let internsCount = 0;
      let totalDescendants = directReportNodes.length;

      directReportNodes.forEach((child) => {
        if (child.roleBand === "manager" || child.roleBand === "executive") managersCount++;
        else if (child.roleBand === "team_lead") teamLeadsCount++;
        else if (child.roleBand === "sde_2") sde2Count++;
        else if (child.roleBand === "sde_1") sde1Count++;
        else if (child.roleBand === "intern") internsCount++;

        // Add grandchildren metrics
        managersCount += child.metrics.managersCount;
        teamLeadsCount += child.metrics.teamLeadsCount;
        sde2Count += child.metrics.sde2Count;
        sde1Count += child.metrics.sde1Count;
        internsCount += child.metrics.internsCount;
        totalDescendants += child.metrics.totalDescendants;
      });

      return {
        employee: emp,
        roleBand,
        directReports: directReportNodes,
        metrics: {
          managersCount,
          teamLeadsCount,
          sde2Count,
          sde1Count,
          internsCount,
          totalDescendants,
        },
      };
    };

    // Roots are employees who have no manager, or their manager is not in the branch dataset
    const rootEmployees = branchEmployees.filter(
      (e) => !e.managerId || !empMap.has(e.managerId)
    );

    return rootEmployees.map((r) => buildNode(r));
  },

  async setPassword(id: string, password: string): Promise<any> {
    try {
      const res = await apiClient.post(`/employee/${id}/set-password`, { password });
      return res.data;
    } catch {
      return { success: true, message: "Password updated successfully" };
    }
  },
};
