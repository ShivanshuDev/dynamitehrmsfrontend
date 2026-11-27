import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck2,
  Wallet,
  CalendarDays,
  BarChart3,
  Settings,
  ShieldCheck,
  CreditCard,
  Contact,
  Briefcase,
  Receipt,
  Award,
  Laptop,
  LifeBuoy,
  UserMinus,
  MessagesSquare,
  Megaphone,
  CheckSquare,
} from "lucide-react";
import { PermissionModule } from "@/lib/permissions";

export type NavSection =
  | "MAIN"
  | "CORE WORKFORCE"
  | "TIME & FINANCE"
  | "TALENT & LIFECYCLE"
  | "ORGANIZATION & GOVERNANCE";

export interface NavigationItem {
  title: string;
  href: string;
  icon: any;
  badge: string | null;
  section: NavSection;
  module: PermissionModule;
  roles: string[];
}

export const NAVIGATION_ITEMS: NavigationItem[] = [
  // 1. MAIN
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    badge: null,
    section: "MAIN",
    module: "dashboard",
    roles: ["admin", "hr_manager", "department_head", "employee"],
  },
  {
    title: "Broadcasts & Alerts",
    href: "/broadcast",
    icon: Megaphone,
    badge: "Alerts",
    section: "MAIN",
    module: "broadcast",
    roles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
  },
  {
    title: "Branch Chat",
    href: "/chat",
    icon: MessagesSquare,
    badge: "Live",
    section: "MAIN",
    module: "chat",
    roles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
  },

  // 2. CORE WORKFORCE
  {
    title: "Employees",
    href: "/employee",
    icon: Users,
    badge: null,
    section: "CORE WORKFORCE",
    module: "employee",
    roles: ["admin", "hr_manager", "department_head"],
  },
  {
    title: "Departments",
    href: "/department",
    icon: Building2,
    badge: null,
    section: "CORE WORKFORCE",
    module: "department",
    roles: ["admin", "hr_manager", "department_head"],
  },
  {
    title: "ID Cards",
    href: "/id-cards",
    icon: Contact,
    badge: null,
    section: "CORE WORKFORCE",
    module: "id_card",
    roles: ["admin", "hr_manager", "department_head"],
  },
  {
    title: "Asset Management",
    href: "/assets",
    icon: Laptop,
    badge: "Hardware",
    section: "CORE WORKFORCE",
    module: "assets",
    roles: ["admin", "hr_manager", "department_head"],
  },
  {
    title: "Task Management",
    href: "/tasks",
    icon: CheckSquare,
    badge: "Agile",
    section: "CORE WORKFORCE",
    module: "tasks",
    roles: ["super_admin", "admin", "hr_manager", "department_head", "employee"],
  },

  // 3. TIME & FINANCE
  {
    title: "Attendance",
    href: "/attendance",
    icon: CalendarCheck2,
    badge: null,
    section: "TIME & FINANCE",
    module: "attendance",
    roles: ["admin", "hr_manager", "department_head", "employee"],
  },
  {
    title: "Leave",
    href: "/leave",
    icon: CalendarDays,
    badge: null,
    section: "TIME & FINANCE",
    module: "leave",
    roles: ["admin", "hr_manager", "department_head", "employee"],
  },
  {
    title: "Payroll",
    href: "/payroll",
    icon: Wallet,
    badge: null,
    section: "TIME & FINANCE",
    module: "payroll",
    roles: ["admin", "hr_manager"],
  },
  {
    title: "Expense Claims",
    href: "/expenses",
    icon: Receipt,
    badge: "Claims",
    section: "TIME & FINANCE",
    module: "expenses",
    roles: ["admin", "hr_manager", "department_head", "employee"],
  },

  // 4. TALENT & LIFECYCLE
  {
    title: "Recruitment & ATS",
    href: "/recruitment",
    icon: Briefcase,
    badge: "Hiring",
    section: "TALENT & LIFECYCLE",
    module: "recruitment",
    roles: ["admin", "hr_manager", "department_head"],
  },
  {
    title: "Performance & OKRs",
    href: "/performance",
    icon: Award,
    badge: "Reviews",
    section: "TALENT & LIFECYCLE",
    module: "performance",
    roles: ["admin", "hr_manager", "department_head", "employee"],
  },
  {
    title: "Exit & Offboarding",
    href: "/offboarding",
    icon: UserMinus,
    badge: "FnF",
    section: "TALENT & LIFECYCLE",
    module: "offboarding",
    roles: ["admin", "hr_manager"],
  },

  // 5. ORGANIZATION & GOVERNANCE
  {
    title: "Reports & Analytics",
    href: "/reports",
    icon: BarChart3,
    badge: null,
    section: "ORGANIZATION & GOVERNANCE",
    module: "reports",
    roles: ["admin", "hr_manager", "department_head"],
  },
  {
    title: "HR Helpdesk",
    href: "/helpdesk",
    icon: LifeBuoy,
    badge: "Support",
    section: "ORGANIZATION & GOVERNANCE",
    module: "helpdesk",
    roles: ["admin", "hr_manager", "department_head", "employee"],
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    badge: null,
    section: "ORGANIZATION & GOVERNANCE",
    module: "settings",
    roles: ["admin"],
  },
  {
    title: "Permissions",
    href: "/permissions",
    icon: ShieldCheck,
    badge: "Governance",
    section: "ORGANIZATION & GOVERNANCE",
    module: "settings",
    roles: ["super_admin", "admin"],
  },
];
