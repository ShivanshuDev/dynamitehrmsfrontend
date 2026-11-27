"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  User,
  Briefcase,
  MapPin,
  CreditCard,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Loader2,
  Camera,
  Upload,
  X,
  Sparkles,
  Calculator,
  RefreshCw,
  FileCheck2,
  UserCheck,
  Building2,
  ShieldCheck,
  Globe,
  Lock,
  Shield,
} from "lucide-react";
import { employeeService } from "@/services/employee.service";
import { departmentService } from "@/services/department.service";
import { offerService } from "@/services/offer.service";
import { recruitmentService } from "@/services/recruitment.service";
import { companyService } from "@/services/company.service";
import {
  getAllSectors,
  getCategoriesForSector,
  getSectorPostGroups,
  getSectorDepartmentPresets,
  normalizeSectorId,
} from "@/data/businessSectors";
import { Employee, EmploymentType, EmployeeStatus } from "@/types/employee";
import { Department } from "@/types/department";
import { CompanyBranch } from "@/types/company";
import { SetEmployeePasswordModal } from "@/components/employee/modals/SetEmployeePasswordModal";
import { UserAvatar } from "@/components/common/UserAvatar";
import { formatCurrency } from "@/lib/utils";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";

const GENDER_OPTIONS: SelectOption[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other / Non-binary" },
];

const BLOOD_GROUP_OPTIONS: SelectOption[] = [
  { value: "O+", label: "O+ (Universal Donor)", badge: "O+", badgeColor: "rose" },
  { value: "O-", label: "O-", badge: "O-", badgeColor: "rose" },
  { value: "A+", label: "A+", badge: "A+", badgeColor: "rose" },
  { value: "A-", label: "A-", badge: "A-", badgeColor: "rose" },
  { value: "B+", label: "B+", badge: "B+", badgeColor: "rose" },
  { value: "B-", label: "B-", badge: "B-", badgeColor: "rose" },
  { value: "AB+", label: "AB+ (Universal Recipient)", badge: "AB+", badgeColor: "rose" },
  { value: "AB-", label: "AB-", badge: "AB-", badgeColor: "rose" },
];

const EMPLOYMENT_TYPE_OPTIONS: SelectOption[] = [
  { value: "full_time", label: "Full-time Permanent", badge: "Permanent", badgeColor: "emerald" },
  { value: "part_time", label: "Part-time", badge: "Part-Time", badgeColor: "blue" },
  { value: "contract", label: "Fixed-term Contract", badge: "Contract", badgeColor: "amber" },
  { value: "intern", label: "Internship", badge: "Intern", badgeColor: "purple" },
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: "pending_password", label: "Password Pending (Awaiting HR Activation)", colorDot: "#8b5cf6", badge: "Pending", badgeColor: "purple" },
  { value: "active", label: "Active", colorDot: "#10b981", badge: "Active", badgeColor: "emerald" },
  { value: "onhold", label: "On Hold", colorDot: "#f59e0b", badge: "Hold", badgeColor: "amber" },
  { value: "on_leave", label: "On Leave", colorDot: "#3b82f6", badge: "Leave", badgeColor: "blue" },
  { value: "disabled", label: "Disabled", colorDot: "#64748b", badge: "Disabled", badgeColor: "slate" },
  { value: "resigned", label: "Resigned", colorDot: "#f43f5e", badge: "Resigned", badgeColor: "rose" },
  { value: "fired", label: "Fired", colorDot: "#dc2626", badge: "Terminated", badgeColor: "rose" },
];

const ROLE_OPTIONS: SelectOption[] = [
  { value: "employee", label: "Employee", description: "Self-Service: My Attendance & Leaves", badge: "Employee", badgeColor: "slate" },
  { value: "department_head", label: "Department Head", description: "Team View & Leave Approvals", badge: "Dept Head", badgeColor: "blue" },
  { value: "manager", label: "Branch Manager", description: "Branch Team Oversight & Department Approvals", badge: "Manager", badgeColor: "emerald" },
  { value: "hr_manager", label: "HR Manager", description: "Branch Employee Management, Payroll, Leaves", badge: "HR Manager", badgeColor: "purple" },
  { value: "admin", label: "Branch Administrator", description: "Full Branch Administration & Local Operations", badge: "Admin", badgeColor: "amber" },
  { value: "super_admin", label: "Super Admin (Corporate HQ)", description: "Root Access to All Branches & Global Settings", badge: "Super Admin", badgeColor: "rose" },
];

export const STANDARD_POST_GROUPS = getSectorPostGroups("it");

export const PRESET_AVATARS = [
  {
    label: "Executive Female",
    url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop&crop=face",
  },
  {
    label: "Executive Male",
    url: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop&crop=face",
  },
  {
    label: "Engineer Female",
    url: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop&crop=face",
  },
  {
    label: "Engineer Male",
    url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop&crop=face",
  },
];

const EmployeeSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Valid corporate email is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  gender: z.enum(["male", "female", "other"]),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  bloodGroup: z.string().min(1, "Blood group is required"),
  department: z.string().min(1, "Select a department"),
  designation: z.string().min(2, "Designation is required"),
  employmentType: z.enum(["full_time", "part_time", "contract", "intern"]),
  status: z.enum([
    "active",
    "disabled",
    "onhold",
    "fired",
    "resigned",
    "on_leave",
    "inactive",
    "terminated",
    "pending_password",
  ]),
  role: z.enum(["super_admin", "admin", "hr_manager", "department_head", "manager", "employee"]),
  branchId: z.string().min(1, "Allocated company branch is required"),
  branchCompanyId: z.string().optional(),
  branchName: z.string().optional(),
  accessScope: z.enum(["all_branches", "assigned_branch_only"]).optional(),
  userAccessEnabled: z.boolean().optional(),
  dateOfJoining: z.string().min(1, "Date of joining is required"),
  salary: z.number().min(100000, "Salary must be at least ₹100,000"),
  street: z.string().min(3, "Street address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  postalCode: z.string().min(4, "Postal code is required"),
  country: z.string(),
  emergencyName: z.string().min(2, "Contact name is required"),
  emergencyRelationship: z.string().min(2, "Relationship is required"),
  emergencyPhone: z.string().min(10, "Valid contact phone is required"),
  avatar: z.string().optional(),
  businessSector: z.string().optional(),
  businessCategory: z.string().optional(),
});

type EmployeeFormData = z.infer<typeof EmployeeSchema>;

interface EmployeeFormProps {
  initialData?: Partial<Employee>;
  isEditing?: boolean;
}

export default function EmployeeForm({ initialData, isEditing = false }: EmployeeFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Helper to read query parameter from searchParams or fallback to window.location.search
  const getInitialParam = (key: string): string => {
    if (searchParams?.get?.(key)) return searchParams.get(key) || "";
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      return sp.get(key) || "";
    }
    return "";
  };

  const offerId = getInitialParam("offerId");
  const candidateId = getInitialParam("candidateId");
  const queryName = getInitialParam("name");
  const queryEmail = getInitialParam("email");
  const queryPhone = getInitialParam("phone");
  const queryDept = getInitialParam("department");
  const queryDesignation = getInitialParam("designation");
  const querySalary = getInitialParam("salary");

  const isFemaleGuess = /ananya|meera|pooja|priya|sneha/i.test(queryName || "");

  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [branches, setBranches] = useState<CompanyBranch[]>([]);
  const [activeSectorInfo, setActiveSectorInfo] = useState(() => companyService.getActiveBusinessSector());

  useEffect(() => {
    const handleSectorUpdate = () => {
      setActiveSectorInfo(companyService.getActiveBusinessSector());
    };
    window.addEventListener("sectorChange", handleSectorUpdate);
    return () => window.removeEventListener("sectorChange", handleSectorUpdate);
  }, []);

  const [isCustomPost, setIsCustomPost] = useState(() => {
    if (queryDesignation) {
      const allStandardPosts = getSectorPostGroups(companyService.getActiveBusinessSector().sector).flatMap((g) => g.posts);
      return !allStandardPosts.includes(queryDesignation);
    }
    return false;
  });
  const [createdEmployeeForPassword, setCreatedEmployeeForPassword] = useState<any>(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [prefilledOffer, setPrefilledOffer] = useState<any>(null);
  const [prefilledCandidate, setPrefilledCandidate] = useState<any>(null);

  // Avatar state
  const [avatar, setAvatar] = useState<string>(() => {
    if (initialData?.avatar) return initialData.avatar;
    if (isFemaleGuess) return PRESET_AVATARS[2].url;
    return "";
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form management
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    getValues,
    watch,
    trigger,
    formState: { errors },
  } = useForm<EmployeeFormData>({
    resolver: zodResolver(EmployeeSchema),
    defaultValues: {
      firstName: initialData?.firstName || (queryName ? queryName.trim().split(" ")[0] : ""),
      lastName: initialData?.lastName || (queryName ? (queryName.trim().split(" ").slice(1).join(" ") || "Employee") : ""),
      email: initialData?.email || queryEmail || "",
      phone: initialData?.phone || queryPhone || "",
      gender: (initialData?.gender as any) || (isFemaleGuess ? "female" : "male"),
      dateOfBirth: initialData?.dateOfBirth
        ? typeof initialData.dateOfBirth === "number"
          ? new Date(initialData.dateOfBirth).toISOString().split("T")[0]
          : String(initialData.dateOfBirth)
        : "1997-04-18",
      bloodGroup: (initialData as any)?.bloodGroup || "O+",
      department: initialData?.department || queryDept || "Engineering & Tech",
      designation: initialData?.designation || queryDesignation || "",
      employmentType: initialData?.employmentType || "full_time",
      status: initialData?.status || (isEditing ? "active" : "active"),
      role: (["super_admin", "admin", "hr_manager", "department_head", "manager", "employee"].includes(initialData?.role as string)
        ? initialData?.role
        : "employee") as any,
      branchId: initialData?.branchId || branches[0]?.id || "main-branch",
      branchCompanyId: initialData?.branchCompanyId || branches[0]?.branchCompanyId || "HQ-01",
      branchName: initialData?.branchName || branches[0]?.name || "Corporate Headquarters",
      accessScope: (initialData?.accessScope || (initialData?.role === "super_admin" ? "all_branches" : "assigned_branch_only")) as any,
      userAccessEnabled: initialData?.userAccessEnabled ?? true,
      dateOfJoining: initialData?.dateOfJoining
        ? typeof initialData.dateOfJoining === "number"
          ? new Date(initialData.dateOfJoining).toISOString().split("T")[0]
          : String(initialData.dateOfJoining)
        : new Date().toISOString().split("T")[0],
      salary: initialData?.salary || (querySalary ? parseInt(querySalary.replace(/[^0-9]/g, ""), 10) || 3100000 : 1400000),
      street: initialData?.address?.street || "Tech Park Boulevard, Indiranagar",
      city: initialData?.address?.city || "Bangalore",
      state: initialData?.address?.state || "Karnataka",
      postalCode: initialData?.address?.postalCode || "560001",
      country: initialData?.address?.country || "India",
      emergencyName: initialData?.emergencyContact?.name || "Family Contact",
      emergencyRelationship: initialData?.emergencyContact?.relationship || "Family",
      emergencyPhone: initialData?.emergencyContact?.phone || queryPhone || "+91 94480 22334",
      avatar: initialData?.avatar || (isFemaleGuess ? PRESET_AVATARS[2].url : ""),
      businessSector: initialData?.businessSector || activeSectorInfo.sector || "5. Information Technology (IT)",
      businessCategory: initialData?.businessCategory || activeSectorInfo.category || "Software Development",
    },
  });

  // Watch salary for CTC breakdown
  const watchedSalary = watch("salary") || 1400000;
  const watchedSector = watch("businessSector") || activeSectorInfo.sector || "5. Information Technology (IT)";
  const watchedCategory = watch("businessCategory") || activeSectorInfo.category || "Software Development";
  const postGroups = getSectorPostGroups(watchedSector);
  const availableCategories = getCategoriesForSector(watchedSector);

  // Granular Financial States (Annual numbers)
  const [basicSalary, setBasicSalary] = useState(
    (initialData as any)?.basicSalary || Math.round(watchedSalary * 0.5)
  );
  const [hra, setHra] = useState(
    (initialData as any)?.hra || Math.round(watchedSalary * 0.25)
  );
  const [allowances, setAllowances] = useState(
    (initialData as any)?.allowances || Math.round(watchedSalary * 0.25)
  );
  const [pfDeduction, setPfDeduction] = useState(
    (initialData as any)?.pfDeduction || Math.round((watchedSalary * 0.5 * 0.12) / 12)
  );
  const [taxDeduction, setTaxDeduction] = useState(
    (initialData as any)?.taxDeduction || Math.round((watchedSalary * 0.05) / 12)
  );
  const [isManualCompensation, setIsManualCompensation] = useState(false);

  // Load departments and branches
  useEffect(() => {
    departmentService.getDepartments().then(setDepartments).catch(() => {});
    const storedBranches = companyService.getStoredBranches();
    if (storedBranches && storedBranches.length > 0) {
      setBranches(storedBranches);
      if (!initialData?.branchId) {
        const hq = storedBranches.find((b) => b.isHeadquarters) || storedBranches[0];
        setValue("branchId", hq.id);
        setValue("branchCompanyId", hq.branchCompanyId);
        setValue("branchName", hq.name);
      }
    }
  }, [initialData, setValue]);

  // Pre-fill from offerId if passed in query string
  useEffect(() => {
    if (offerId && !initialData) {
      offerService
        .getOfferById(offerId)
        .then((off) => {
          if (off) {
            setPrefilledOffer(off);
            const nameParts = (off.candidateName || "").trim().split(" ");
            const fName = nameParts[0] || "";
            const lName = nameParts.slice(1).join(" ") || "Employee";
            const ctc = off.ctc || 1400000;

            if (off.avatar) {
              setAvatar(off.avatar);
            }
            if (off.basicSalary) setBasicSalary(off.basicSalary);
            if (off.hra) setHra(off.hra);
            if (off.allowances) setAllowances(off.allowances);
            if (off.pfDeduction) setPfDeduction(off.pfDeduction);
            if (off.taxDeduction) setTaxDeduction(off.taxDeduction);

            reset({
              ...getValues(),
              firstName: fName,
              lastName: lName,
              email: off.candidateEmail || "",
              phone: off.candidatePhone || "",
              designation: off.designation || "",
              department: off.departmentName || "Engineering & Tech",
              employmentType: (off.employmentType as any) || "full_time",
              salary: ctc,
              dateOfJoining: off.joiningDate || new Date().toISOString().split("T")[0],
              avatar: off.avatar || "",
            });

            setValue("firstName", fName, { shouldValidate: true, shouldDirty: true });
            setValue("lastName", lName, { shouldValidate: true, shouldDirty: true });
            setValue("email", off.candidateEmail || "", { shouldValidate: true, shouldDirty: true });
            setValue("phone", off.candidatePhone || "", { shouldValidate: true, shouldDirty: true });
            setValue("designation", off.designation || "", { shouldValidate: true, shouldDirty: true });
            setValue("department", off.departmentName || "Engineering & Tech", { shouldValidate: true, shouldDirty: true });
            setValue("salary", ctc, { shouldValidate: true, shouldDirty: true });

            toast.success(`Pre-filled candidate details from Offer Letter ${off.offerNumber}!`);
          }
        })
        .catch(() => {});
    }
  }, [offerId, setValue, reset, getValues, initialData]);

  // Pre-fill from candidate query parameters (e.g. from Recruitment "Onboard Employee" action)
  useEffect(() => {
    if (!offerId && !initialData && (candidateId || queryName || queryEmail || queryPhone || queryDept || queryDesignation || querySalary)) {
      const allCandidates = recruitmentService.getCandidates();
      const cand = allCandidates.find(
        (c) =>
          (candidateId && c.id === candidateId) ||
          (queryEmail && c.email?.toLowerCase() === queryEmail.toLowerCase()) ||
          (queryName && c.name?.toLowerCase() === queryName.toLowerCase())
      );

      const candidateName = cand?.name || queryName || "";
      const nameParts = candidateName.trim().split(" ");
      const fName = nameParts[0] || "";
      const lName = nameParts.slice(1).join(" ") || "Employee";
      const email = cand?.email || queryEmail || "";
      const phone = cand?.phone || queryPhone || "";
      const dept = cand?.department || queryDept || "Engineering & Tech";
      const desig = cand?.appliedJobTitle || queryDesignation || "";
      const rawSalary = cand?.expectedSalary || cand?.currentSalary || querySalary || "3100000";
      const numSalary = parseInt(String(rawSalary).replace(/[^0-9]/g, ""), 10) || 3100000;
      const isFemale = /ananya|meera|pooja|priya|sneha/i.test(candidateName);
      const gender = isFemale ? "female" : "male";
      const defaultAvatar = cand?.avatar || (isFemale ? PRESET_AVATARS[2].url : PRESET_AVATARS[3].url);

      const emergencyContactName = cand?.isReferral && cand.referralEmployeeName
        ? cand.referralEmployeeName
        : "Family Contact";
      const emergencyRel = cand?.isReferral ? "Referral / Colleague" : "Family";
      const emergencyPh = cand?.phone || queryPhone || "+91 94480 22334";

      const todayStr = new Date().toISOString().split("T")[0];

      setAvatar(defaultAvatar);
      setPrefilledCandidate(cand || {
        name: candidateName,
        appliedJobTitle: desig,
        department: dept,
        expectedSalary: `₹${numSalary.toLocaleString("en-IN")}`,
      });

      const allStandardPosts = STANDARD_POST_GROUPS.flatMap((g) => g.posts);
      if (desig && !allStandardPosts.includes(desig)) {
        setIsCustomPost(true);
      }

      applyStandardFormula(numSalary);

      // Perform complete form reset and populate all fields
      reset({
        ...getValues(),
        firstName: fName,
        lastName: lName,
        email,
        phone,
        gender: gender as any,
        dateOfBirth: "1997-04-18",
        bloodGroup: "O+",
        department: dept,
        designation: desig,
        employmentType: "full_time",
        status: "active",
        role: "employee",
        dateOfJoining: todayStr,
        salary: numSalary,
        street: "Tech Park Boulevard, Indiranagar",
        city: "Bangalore",
        state: "Karnataka",
        postalCode: "560001",
        country: "India",
        emergencyName: emergencyContactName,
        emergencyRelationship: emergencyRel,
        emergencyPhone: emergencyPh,
        avatar: defaultAvatar,
      });

      setValue("firstName", fName, { shouldValidate: true, shouldDirty: true });
      setValue("lastName", lName, { shouldValidate: true, shouldDirty: true });
      setValue("email", email, { shouldValidate: true, shouldDirty: true });
      setValue("phone", phone, { shouldValidate: true, shouldDirty: true });
      setValue("gender", gender as any, { shouldValidate: true, shouldDirty: true });
      setValue("department", dept, { shouldValidate: true, shouldDirty: true });
      setValue("designation", desig, { shouldValidate: true, shouldDirty: true });
      setValue("salary", numSalary, { shouldValidate: true, shouldDirty: true });
      setValue("dateOfJoining", todayStr, { shouldValidate: true, shouldDirty: true });
      setValue("emergencyName", emergencyContactName, { shouldValidate: true, shouldDirty: true });
      setValue("emergencyRelationship", emergencyRel, { shouldValidate: true, shouldDirty: true });
      setValue("emergencyPhone", emergencyPh, { shouldValidate: true, shouldDirty: true });
      setValue("avatar", defaultAvatar, { shouldValidate: true, shouldDirty: true });

      toast.success(`Pre-filled candidate onboarding details for ${candidateName}!`);
    }
  }, [candidateId, queryName, queryEmail, queryPhone, queryDept, queryDesignation, querySalary, initialData, offerId, setValue, reset, getValues]);

  // Recalculate standard breakdown
  const applyStandardFormula = (ctc: number) => {
    const basic = Math.round(ctc * 0.5);
    const hraVal = Math.round(basic * 0.5);
    const allowVal = Math.round(ctc - basic - hraVal);
    const pfVal = Math.round((basic / 12) * 0.12);
    const taxVal = Math.round((ctc * 0.05) / 12);
    setBasicSalary(basic);
    setHra(hraVal);
    setAllowances(allowVal);
    setPfDeduction(pfVal);
    setTaxDeduction(taxVal);
    setIsManualCompensation(false);
  };

  const handleSalaryChange = (newCtc: number) => {
    setValue("salary", newCtc);
    if (!isManualCompensation) {
      applyStandardFormula(newCtc);
    }
  };

  // Image Upload handler
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size must be under 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setAvatar(base64);
      setValue("avatar", base64);
      toast.success("Profile photo uploaded!");
    };
    reader.readAsDataURL(file);
  };

  const handleSelectPresetAvatar = (url: string) => {
    setAvatar(url);
    setValue("avatar", url);
    toast.success("Selected avatar preset");
  };

  const handleClearAvatar = () => {
    setAvatar("");
    setValue("avatar", "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Step Navigation
  const nextStep = async () => {
    let fieldsToValidate: (keyof EmployeeFormData)[] = [];
    if (currentStep === 1) {
      fieldsToValidate = ["firstName", "lastName", "email", "phone", "dateOfBirth"];
    } else if (currentStep === 2) {
      fieldsToValidate = ["department", "designation", "dateOfJoining", "role", "branchId"];
    } else if (currentStep === 3) {
      fieldsToValidate = ["street", "city", "state", "postalCode"];
    }

    const isValid = await trigger(fieldsToValidate);
    if (isValid) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
    }
  };

  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  const handlePostSelect = (selectedPost: string) => {
    if (selectedPost === "CUSTOM") {
      setIsCustomPost(true);
      setValue("designation", "");
      return;
    }
    setIsCustomPost(false);
    setValue("designation", selectedPost);

    const p = selectedPost.toLowerCase();
    if (
      p.includes("ceo") ||
      p.includes("cto") ||
      p.includes("coo") ||
      p.includes("director") ||
      p.includes("board")
    ) {
      setValue("role", "super_admin");
      setValue("accessScope", "all_branches");
    } else if (p.includes("hr")) {
      setValue("role", "hr_manager");
      setValue("accessScope", "assigned_branch_only");
    } else if (p.includes("manager")) {
      setValue("role", "manager");
      setValue("accessScope", "assigned_branch_only");
    } else {
      setValue("role", "employee");
      setValue("accessScope", "assigned_branch_only");
    }
  };

  // Calculations for KPI Cards & Tables
  const monthlyGross = Math.round(watchedSalary / 12);
  const monthlyBasic = Math.round(basicSalary / 12);
  const monthlyHra = Math.round(hra / 12);
  const monthlyAllowances = Math.round(allowances / 12);
  const monthlyPt = 200;
  const monthlyInsurance = 1500;
  const totalMonthlyDeductions = pfDeduction + monthlyPt + taxDeduction + monthlyInsurance;
  const monthlyNetTakeHome = monthlyGross - totalMonthlyDeductions;

  const onSubmit = async (data: EmployeeFormData) => {
    setSubmitting(true);
    try {
      const selectedDeptObj = departments.find(
        (d) => d.name === data.department || d.id === data.department
      );
      const deptId = selectedDeptObj?.id || "dept-eng";
      const ctcValue = Number(data.salary || 1400000);

      const allocatedBranch = branches.find((b) => b.id === data.branchId);

      const payload: any = {
        firstName: data.firstName,
        lastName: data.lastName,
        name: `${data.firstName} ${data.lastName}`,
        email: data.email,
        phone: data.phone,
        gender: data.gender,
        dateOfBirth: String(data.dateOfBirth),
        bloodGroup: data.bloodGroup || "O+",
        department: data.department,
        departmentId: deptId,
        designation: data.designation,
        employmentType: data.employmentType as EmploymentType,
        status: data.status as EmployeeStatus,
        role: data.role,
        branchId: data.branchId,
        branchCompanyId: data.branchCompanyId || allocatedBranch?.branchCompanyId || branches[0]?.branchCompanyId || "HQ-01",
        branchName: data.branchName || allocatedBranch?.name || branches[0]?.name || "Corporate Headquarters",
        accessScope: data.role === "super_admin" ? "all_branches" : (data.accessScope || "assigned_branch_only"),
        userAccessEnabled: data.userAccessEnabled ?? true,
        loginEmail: data.email,
        dateOfJoining: String(data.dateOfJoining),
        avatar: avatar || data.avatar || "",
        businessSector: data.businessSector || watchedSector,
        businessCategory: data.businessCategory || watchedCategory,
        sectorKey: normalizeSectorId(data.businessSector || watchedSector),
        salary: ctcValue,
        ctc: ctcValue,
        basicSalary,
        hra,
        allowances,
        pfDeduction,
        taxDeduction,
        address: {
          street: data.street,
          city: data.city,
          state: data.state,
          postalCode: data.postalCode,
          country: data.country,
        },
        emergencyContact: {
          name: data.emergencyName,
          relationship: data.emergencyRelationship,
          phone: data.emergencyPhone,
        },
      };

      if (isEditing && initialData?.id) {
        await employeeService.updateEmployee(initialData.id, payload);
        toast.success("Employee profile updated successfully!");
        router.push(`/employee/${initialData.id}`);
      } else {
        const created = await employeeService.createEmployee(payload);

        // If converted from an offer letter, mark offer as onboarded
        if (offerId) {
          try {
            await offerService.updateOfferStatus(offerId, "onboarded");
          } catch {}
        }

        // If converted from recruitment pipeline, mark candidate as hired
        if (prefilledCandidate?.id) {
          try {
            recruitmentService.updateCandidateStage(prefilledCandidate.id, "hired");
          } catch {}
        }

        toast.success("New employee onboarded successfully!");
        setCreatedEmployeeForPassword({
          id: created.id,
          employeeId: created.employeeId || "NEW",
          name: `${data.firstName} ${data.lastName}`,
          email: data.email,
          designation: data.designation,
          department: data.department,
        });
        setIsPasswordModalOpen(true);
      }
    } catch (err: any) {
      console.error("Employee submission error:", err);
      const firstError = err?.response?.data?.errors?.[0];
      const errMsg = firstError
        ? `${firstError.field ? `${firstError.field}: ` : ""}${firstError.message}`
        : err?.response?.data?.message || err?.message || "Failed to save employee profile";
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const steps = [
    { id: 1, title: "Personal & Photo", icon: User },
    { id: 2, title: "Employment & Post", icon: Briefcase },
    { id: 3, title: "Address & Emergency", icon: MapPin },
    { id: 4, title: "Annual CTC Breakdown", icon: CreditCard },
  ];

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
      {/* Banner if converting from Offer Letter */}
      {prefilledOffer && (
        <div className="mb-6 flex items-center justify-between rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/30">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md">
              <FileCheck2 size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-indigo-950 dark:text-indigo-200">
                Converting from Offer Letter: {prefilledOffer.offerNumber}
              </p>
              <p className="text-[11px] text-indigo-700 dark:text-indigo-400">
                Candidate: {prefilledOffer.candidateName} • Offered CTC: {formatCurrency(prefilledOffer.ctc)}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-indigo-200/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300">
            Pre-Onboarding Auto-fill
          </span>
        </div>
      )}

      {/* Banner if converting from Recruitment Pipeline */}
      {prefilledCandidate && !prefilledOffer && (
        <div className="mb-6 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md">
              <UserCheck size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-950 dark:text-emerald-200">
                Converting from Recruitment Pipeline: Hired Candidate ({prefilledCandidate.name})
              </p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                Role: {prefilledCandidate.appliedJobTitle || watch("designation")} • Dept: {prefilledCandidate.department || watch("department")} • Offered CTC: {formatCurrency(watch("salary") || 3100000)}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-200/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
            Recruitment Auto-Fill Active
          </span>
        </div>
      )}

      {/* Progress Steps Header */}
      <div className="mb-8 border-b border-slate-100 pb-6 dark:border-slate-800">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {steps.map((s) => {
            const Icon = s.icon;
            const isCompleted = currentStep > s.id;
            const isCurrent = currentStep === s.id;
            return (
              <div
                key={s.id}
                className={`flex items-center gap-3 rounded-2xl border p-3 transition-all ${
                  isCurrent
                    ? "border-indigo-600 bg-indigo-50/50 text-indigo-600 dark:border-indigo-500 dark:bg-indigo-950/30 dark:text-indigo-400"
                    : isCompleted
                    ? "border-emerald-200 bg-emerald-50/30 text-emerald-600 dark:border-emerald-950/50 dark:bg-emerald-950/20 dark:text-emerald-400"
                    : "border-slate-100 text-slate-400 dark:border-slate-800 dark:text-slate-500"
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                    isCurrent
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : isCompleted
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {isCompleted ? <CheckCircle2 size={16} /> : s.id}
                </div>
                <div className="overflow-hidden">
                  <span className="block truncate text-xs font-bold text-slate-900 dark:text-white">
                    {s.title}
                  </span>
                  <span className="text-[10px] text-slate-400">Step {s.id} of 4</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Step 1: Personal Info & Avatar Upload */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Personal Information & Employee Photo
              </h3>
              <p className="text-xs text-slate-400">
                Upload formal corporate headshot and fill basic legal credentials
              </p>
            </div>

            {/* Photo / Avatar Upload Section */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 dark:border-slate-800 dark:bg-slate-800/40">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Employee Profile Photo / Avatar
              </label>
              <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-center">
                {/* Photo Preview Container */}
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-indigo-500/40 bg-white shadow-md dark:border-indigo-500/30 dark:bg-slate-800">
                  {avatar ? (
                    <UserAvatar
                      name={`${watch("firstName") || ""} ${watch("lastName") || ""}`.trim() || initialData?.name || "Employee"}
                      src={avatar}
                      size="2xl"
                      className="h-full w-full rounded-2xl"
                    />
                  ) : watch("firstName") ? (
                    <UserAvatar
                      name={`${watch("firstName") || ""} ${watch("lastName") || ""}`.trim()}
                      size="2xl"
                      className="h-full w-full rounded-2xl"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-tr from-slate-100 to-indigo-50 text-slate-400 dark:from-slate-800 dark:to-slate-700 dark:text-slate-300">
                      <Camera size={26} className="text-indigo-500" />
                      <span className="mt-1 text-[9px] font-bold uppercase">No Photo</span>
                    </div>
                  )}

                  {avatar && (
                    <button
                      type="button"
                      onClick={handleClearAvatar}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white shadow hover:bg-rose-700"
                      title="Remove Photo"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>

                {/* Upload & Presets Actions */}
                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                      id="avatar-file-input"
                    />
                    <label
                      htmlFor="avatar-file-input"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700 active:scale-95"
                    >
                      <Upload size={14} />
                      <span>{avatar ? "Change Photo" : "Upload Headshot"}</span>
                    </label>

                    {avatar && (
                      <button
                        type="button"
                        onClick={handleClearAvatar}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        Reset to Initials
                      </button>
                    )}
                    <span className="text-[11px] text-slate-400">
                      Supports JPG, PNG, WebP (Max 5MB)
                    </span>
                  </div>

                  {/* Preset Quick-Pick Chips */}
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Or select corporate photo preset:
                    </span>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {PRESET_AVATARS.map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectPresetAvatar(p.url)}
                          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                          <img
                            src={p.url}
                            alt={p.label}
                            className="h-5 w-5 rounded-full object-cover"
                          />
                          <span className="text-[11px]">{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  First Name *
                </label>
                <input
                  {...register("firstName")}
                  value={watch("firstName") ?? ""}
                  onChange={(e) => setValue("firstName", e.target.value, { shouldValidate: true, shouldDirty: true })}
                  placeholder="e.g. Rahul"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
                {errors.firstName && <p className="mt-1 text-xs text-rose-500">{errors.firstName.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Last Name *
                </label>
                <input
                  {...register("lastName")}
                  value={watch("lastName") ?? ""}
                  onChange={(e) => setValue("lastName", e.target.value, { shouldValidate: true, shouldDirty: true })}
                  placeholder="e.g. Verma"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
                {errors.lastName && <p className="mt-1 text-xs text-rose-500">{errors.lastName.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Work Email *
                </label>
                <input
                  {...register("email")}
                  type="email"
                  value={watch("email") ?? ""}
                  onChange={(e) => setValue("email", e.target.value, { shouldValidate: true, shouldDirty: true })}
                  placeholder="rahul.verma@weardynamite.com"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
                {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Phone Number *
                </label>
                <input
                  {...register("phone")}
                  value={watch("phone") ?? ""}
                  onChange={(e) => setValue("phone", e.target.value, { shouldValidate: true, shouldDirty: true })}
                  placeholder="+91 98765 43210"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
                {errors.phone && <p className="mt-1 text-xs text-rose-500">{errors.phone.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Gender *
                </label>
                <CustomSelect
                  value={watch("gender") ?? "male"}
                  onChange={(val) => setValue("gender", val as any, { shouldValidate: true, shouldDirty: true })}
                  options={GENDER_OPTIONS}
                  placeholder="Select gender..."
                  size="md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Date of Birth *
                </label>
                <input
                  {...register("dateOfBirth")}
                  type="date"
                  value={watch("dateOfBirth") ?? ""}
                  onChange={(e) => setValue("dateOfBirth", e.target.value, { shouldValidate: true, shouldDirty: true })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
                {errors.dateOfBirth && <p className="mt-1 text-xs text-rose-500">{errors.dateOfBirth.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Blood Group (For ID Card) *
                </label>
                <CustomSelect
                  value={watch("bloodGroup") ?? "O+"}
                  onChange={(val) => setValue("bloodGroup", val as any, { shouldValidate: true, shouldDirty: true })}
                  options={BLOOD_GROUP_OPTIONS}
                  placeholder="Select blood group..."
                  size="md"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Employment Info */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Employment & Designation Details
            </h3>

            {/* Company Operating Sector & Industry Category */}
            <div className="rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/60 via-purple-50/40 to-white p-4 dark:border-indigo-900/40 dark:from-indigo-950/30 dark:via-purple-950/20 dark:to-slate-900">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-white text-[11px] font-bold">
                    <Building2 size={13} />
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      Company Operating Industry & Category
                    </h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      Standardized to the company entity profile and branch configuration
                    </p>
                  </div>
                </div>
                <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[10px] font-extrabold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                  Registered Entity
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Operating Industry
                  </label>
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-100/70 px-3.5 py-2.5 text-xs font-semibold text-slate-800 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200">
                    <span>{watchedSector}</span>
                    <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      Assigned
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                    Industry Sub-Category *
                  </label>
                  <CustomSelect
                    value={watchedCategory}
                    onChange={(val) => setValue("businessCategory", val, { shouldValidate: true, shouldDirty: true })}
                    options={availableCategories.map((c) => ({
                      value: c,
                      label: c,
                    }))}
                    searchable={true}
                    placeholder="Select industry category..."
                    size="md"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Department *
                </label>
                <CustomSelect
                  value={watch("department") ?? ""}
                  onChange={(val) => setValue("department", val, { shouldValidate: true, shouldDirty: true })}
                  options={departments.map((dept) => ({ value: dept.name, label: dept.name }))}
                  placeholder="Select department..."
                  size="md"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Post / Position *
                    </label>
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300">
                      {watchedSector.replace(/^\d+\.\s*/, '')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomPost(!isCustomPost);
                      if (!isCustomPost) setValue("designation", "");
                    }}
                    className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                  >
                    {isCustomPost ? "← Select Standard Post" : "+ Custom Post"}
                  </button>
                </div>

                {!isCustomPost ? (
                  <CustomSelect
                    value={watch("designation") || ""}
                    onChange={(val) => {
                      if (val === "CUSTOM") {
                        setIsCustomPost(true);
                        setValue("designation", "");
                      } else {
                        handlePostSelect(val);
                      }
                    }}
                    options={[
                      ...postGroups.flatMap((grp) =>
                        grp.posts.map((p) => ({
                          value: p,
                          label: p,
                          badge: grp.group,
                          badgeColor: "indigo" as const,
                        }))
                      ),
                      { value: "CUSTOM", label: "+ Enter Custom Post / Position", badge: "Custom", badgeColor: "amber" },
                    ]}
                    searchable={true}
                    placeholder={`Choose ${watchedCategory || "Industry"} Post...`}
                    size="md"
                  />
                ) : (
                  <input
                    {...register("designation")}
                    value={watch("designation") ?? ""}
                    onChange={(e) => setValue("designation", e.target.value, { shouldValidate: true, shouldDirty: true })}
                    placeholder="e.g. Principal Systems Architect"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                  />
                )}
                {errors.designation && <p className="mt-1 text-xs text-rose-500">{errors.designation.message}</p>}
                <p className="mt-1 text-[10px] text-slate-400">
                  Selecting a post automatically configures recommended role-based permissions
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Contract Type *
                </label>
                <CustomSelect
                  value={watch("employmentType") ?? "full_time"}
                  onChange={(val) => setValue("employmentType", val as any, { shouldValidate: true, shouldDirty: true })}
                  options={EMPLOYMENT_TYPE_OPTIONS}
                  placeholder="Select contract type..."
                  size="md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Employment Status *
                </label>
                <CustomSelect
                  value={watch("status") ?? "active"}
                  onChange={(val) => setValue("status", val as any, { shouldValidate: true, shouldDirty: true })}
                  options={STATUS_OPTIONS}
                  placeholder="Select status..."
                  size="md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Date of Joining *
                </label>
                <input
                  {...register("dateOfJoining")}
                  type="date"
                  value={watch("dateOfJoining") ?? ""}
                  onChange={(e) => setValue("dateOfJoining", e.target.value, { shouldValidate: true, shouldDirty: true })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              </div>

              {/* Allocated Company Branch */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  Allocated Company Branch & Location *
                </label>
                <CustomSelect
                  value={watch("branchId") || (branches[0]?.id ?? "main-branch")}
                  onChange={(val) => {
                    setValue("branchId", val, { shouldValidate: true, shouldDirty: true });
                    const match = branches.find((b) => b.id === val);
                    if (match) {
                      setValue("branchCompanyId", match.branchCompanyId, { shouldDirty: true });
                      setValue("branchName", match.name, { shouldDirty: true });
                    }
                  }}
                  options={
                    branches.length > 0
                      ? branches.map((b) => ({
                          value: b.id,
                          label: `${b.name} (${b.branchCompanyId})`,
                          description: `${b.city}, ${b.state} • ${b.isHeadquarters ? "Corporate Headquarters" : (b.branchType || b.type || "branch").toUpperCase()}`,
                          badge: b.isHeadquarters ? "HQ" : b.branchCompanyId,
                          badgeColor: b.isHeadquarters ? ("rose" as const) : ("indigo" as const),
                        }))
                      : [
                          {
                            value: "main-branch",
                            label: "Corporate Headquarters (HQ-01)",
                            badge: "HQ",
                            badgeColor: "rose" as const,
                          },
                        ]
                  }
                  placeholder="Select operating branch..."
                  size="md"
                />
                {errors.branchId && <p className="mt-1 text-xs text-rose-500">{errors.branchId.message}</p>}
                <p className="mt-1 text-[10px] text-slate-400">
                  Employee records and departmental allocation will be bound to this specific branch
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1">
                  System Role & Feature Access *
                </label>
                <CustomSelect
                  value={watch("role") ?? "employee"}
                  onChange={(val) => {
                    setValue("role", val as any, { shouldValidate: true, shouldDirty: true });
                    if (val === "super_admin") {
                      setValue("accessScope", "all_branches", { shouldDirty: true });
                    } else {
                      setValue("accessScope", "assigned_branch_only", { shouldDirty: true });
                    }
                  }}
                  options={ROLE_OPTIONS}
                  placeholder="Select system role..."
                  size="md"
                />
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Access permissions and data visibility are determined exclusively by this assigned role
                </p>
              </div>

              {/* Enterprise Access & Data Boundary Card */}
              <div className="sm:col-span-2 rounded-2xl border border-indigo-100 dark:border-indigo-900/40 bg-gradient-to-br from-indigo-50/50 via-white to-slate-50/80 dark:from-indigo-950/20 dark:via-slate-900 dark:to-slate-900/60 p-4 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-indigo-600/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        Enterprise Branch & RBAC Data Isolation
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                          Security Policy
                        </span>
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Defines multi-location visibility boundaries and corporate portal authentication for this employee
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {watch("role") === "super_admin" ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60">
                        <Globe className="h-3.5 w-3.5" /> Global Access Scope (All Branches)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60">
                        <Lock className="h-3.5 w-3.5" /> Branch-Scoped Isolation
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="rounded-xl bg-white/80 dark:bg-slate-800/60 p-3 border border-slate-200/60 dark:border-slate-700/60">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                      Assigned Branch Company ID
                    </span>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-indigo-500" />
                      <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {watch("branchCompanyId") || "HQ-01"}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-600 dark:text-slate-300 block mt-1 truncate">
                      {watch("branchName") || "Corporate Headquarters"}
                    </span>
                  </div>

                  <div className="rounded-xl bg-white/80 dark:bg-slate-800/60 p-3 border border-slate-200/60 dark:border-slate-700/60">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                      Visibility & Reporting Policy
                    </span>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                      {watch("role") === "super_admin"
                        ? "Global executive view: unrestricted cross-branch analytics & records"
                        : `Strictly isolated: only staff and data in ${watch("branchName") || "this branch"} are accessible`}
                    </p>
                  </div>

                  <div className="rounded-xl bg-white/80 dark:bg-slate-800/60 p-3 border border-slate-200/60 dark:border-slate-700/60">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                      Portal Login & Access State
                    </span>
                    <label className="flex items-center gap-2 cursor-pointer mt-1">
                      <input
                        type="checkbox"
                        checked={watch("userAccessEnabled") ?? true}
                        onChange={(e) => setValue("userAccessEnabled", e.target.checked, { shouldDirty: true })}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900"
                      />
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Active User Login
                      </span>
                    </label>
                    <span className="text-[10px] text-slate-400 block mt-1 truncate">
                      Login: {watch("email") || "corporate email"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Address & Emergency */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Residential Address
              </h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Street Address *
                  </label>
                  <input
                    {...register("street")}
                    value={watch("street") ?? ""}
                    onChange={(e) => setValue("street", e.target.value, { shouldValidate: true, shouldDirty: true })}
                    placeholder="42 High Street, Sector 4"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                  />
                  {errors.street && <p className="mt-1 text-xs text-rose-500">{errors.street.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    City *
                  </label>
                  <input
                    {...register("city")}
                    value={watch("city") ?? ""}
                    onChange={(e) => setValue("city", e.target.value, { shouldValidate: true, shouldDirty: true })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    State *
                  </label>
                  <input
                    {...register("state")}
                    value={watch("state") ?? ""}
                    onChange={(e) => setValue("state", e.target.value, { shouldValidate: true, shouldDirty: true })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Postal Code *
                  </label>
                  <input
                    {...register("postalCode")}
                    value={watch("postalCode") ?? ""}
                    onChange={(e) => setValue("postalCode", e.target.value, { shouldValidate: true, shouldDirty: true })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Country *
                  </label>
                  <input
                    {...register("country")}
                    value={watch("country") ?? ""}
                    onChange={(e) => setValue("country", e.target.value, { shouldValidate: true, shouldDirty: true })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Emergency Contact
              </h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Contact Name *
                  </label>
                  <input
                    {...register("emergencyName")}
                    value={watch("emergencyName") ?? ""}
                    onChange={(e) => setValue("emergencyName", e.target.value, { shouldValidate: true, shouldDirty: true })}
                    placeholder="e.g. Anjali Verma"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                  />
                  {errors.emergencyName && <p className="mt-1 text-xs text-rose-500">{errors.emergencyName.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Relationship *
                  </label>
                  <input
                    {...register("emergencyRelationship")}
                    value={watch("emergencyRelationship") ?? ""}
                    onChange={(e) => setValue("emergencyRelationship", e.target.value, { shouldValidate: true, shouldDirty: true })}
                    placeholder="e.g. Spouse / Parent"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Emergency Phone *
                  </label>
                  <input
                    {...register("emergencyPhone")}
                    value={watch("emergencyPhone") ?? ""}
                    onChange={(e) => setValue("emergencyPhone", e.target.value, { shouldValidate: true, shouldDirty: true })}
                    placeholder="+91 99000 11223"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Comprehensive Annual CTC Breakdown */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Annual Fixed CTC & Monthly Compensation Breakdown
                </h3>
                <p className="text-xs text-slate-400">
                  Itemized corporate earnings and statutory deductions with mathematical precision
                </p>
              </div>

              <button
                type="button"
                onClick={() => applyStandardFormula(watchedSalary)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/60 px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-300"
              >
                <RefreshCw size={13} />
                <span>Auto-Balance 50-25-25 Formula</span>
              </button>
            </div>

            {/* Main Annual CTC Input & Quick Pickers */}
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 dark:border-indigo-900/60 dark:bg-indigo-950/20">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="w-full sm:w-1/2">
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-indigo-900 dark:text-indigo-300">
                    Annual Fixed CTC (INR) *
                  </label>
                  <div className="relative mt-1.5">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-500">
                      ₹
                    </span>
                    <input
                      type="number"
                      step="50000"
                      value={watchedSalary}
                      onChange={(e) => handleSalaryChange(Number(e.target.value) || 0)}
                      className="w-full rounded-xl border border-indigo-300 bg-white py-2.5 pl-8 pr-4 text-base font-black text-indigo-700 shadow-sm outline-none focus:border-indigo-600 dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300"
                    />
                  </div>
                  {errors.salary && <p className="mt-1 text-xs text-rose-500">{errors.salary.message}</p>}
                </div>

                <div className="w-full sm:w-1/2">
                  <span className="block text-[11px] font-bold text-slate-600 dark:text-slate-400">
                    Standard Corporate CTC Presets:
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {[600000, 1000000, 1200000, 1400000, 1800000, 2400000, 3600000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleSalaryChange(preset)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          watchedSalary === preset
                            ? "bg-indigo-600 text-white shadow"
                            : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        ₹{(preset / 100000).toFixed(0)} LPA
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 4 Live Metric KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Gross Annual CTC
                </span>
                <p className="mt-1 text-lg font-black text-indigo-600 dark:text-indigo-400">
                  {formatCurrency(watchedSalary)}
                </p>
                <span className="text-[10px] text-slate-400">100% Fixed Base</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Monthly Gross Pay
                </span>
                <p className="mt-1 text-lg font-black text-slate-900 dark:text-white">
                  {formatCurrency(monthlyGross)}
                </p>
                <span className="text-[10px] text-slate-400">CTC ÷ 12 months</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Monthly Deductions
                </span>
                <p className="mt-1 text-lg font-black text-rose-600 dark:text-rose-400">
                  {formatCurrency(totalMonthlyDeductions)}
                </p>
                <span className="text-[10px] text-slate-400">PF + PT + TDS + Health</span>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-sm dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  Estimated Net In-Hand
                </span>
                <p className="mt-1 text-lg font-black text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(monthlyNetTakeHome)}
                </p>
                <span className="text-[10px] text-emerald-700 dark:text-emerald-400">
                  Monthly Take-Home
                </span>
              </div>
            </div>

            {/* Itemized Structure Panels */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Earnings Breakdown */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
                    1. Earnings Structure (Annual & Monthly)
                  </h4>
                  <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                    Sum: {formatCurrency(basicSalary + hra + allowances)} / yr
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {/* Basic Salary */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-bold text-slate-700 dark:text-slate-300">
                        Basic Salary (50% of CTC)
                      </label>
                      <span className="font-semibold text-slate-500">
                        Monthly: {formatCurrency(monthlyBasic)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">₹</span>
                      <input
                        type="number"
                        value={basicSalary}
                        onChange={(e) => {
                          setBasicSalary(Number(e.target.value) || 0);
                          setIsManualCompensation(true);
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* House Rent Allowance (HRA) */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-bold text-slate-700 dark:text-slate-300">
                        House Rent Allowance (HRA - 25% of CTC)
                      </label>
                      <span className="font-semibold text-slate-500">
                        Monthly: {formatCurrency(monthlyHra)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">₹</span>
                      <input
                        type="number"
                        value={hra}
                        onChange={(e) => {
                          setHra(Number(e.target.value) || 0);
                          setIsManualCompensation(true);
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Special Allowance */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-bold text-slate-700 dark:text-slate-300">
                        Special & Flexible Allowance
                      </label>
                      <span className="font-semibold text-slate-500">
                        Monthly: {formatCurrency(monthlyAllowances)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">₹</span>
                      <input
                        type="number"
                        value={allowances}
                        onChange={(e) => {
                          setAllowances(Number(e.target.value) || 0);
                          setIsManualCompensation(true);
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/60">
                  <span className="font-bold text-slate-600 dark:text-slate-400">Total Monthly Earnings</span>
                  <span className="font-black text-indigo-600 dark:text-indigo-400">
                    {formatCurrency(monthlyBasic + monthlyHra + monthlyAllowances)}
                  </span>
                </div>
              </div>

              {/* Deductions Breakdown */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
                    2. Monthly Statutory Deductions
                  </h4>
                  <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    Total: {formatCurrency(totalMonthlyDeductions)} / mo
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {/* Provident Fund */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-bold text-slate-700 dark:text-slate-300">
                        Employee Provident Fund (PF)
                      </label>
                      <span className="text-[11px] text-slate-400">12% of Basic</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">₹</span>
                      <input
                        type="number"
                        value={pfDeduction}
                        onChange={(e) => setPfDeduction(Number(e.target.value) || 0)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Professional Tax */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-bold text-slate-700 dark:text-slate-300">
                        Professional Tax (PT)
                      </label>
                      <span className="text-[11px] text-slate-400">State Statutory</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">₹</span>
                      <input
                        type="number"
                        disabled
                        value={monthlyPt}
                        className="w-full rounded-xl border border-slate-200 bg-slate-100/70 px-3 py-2 text-xs font-bold text-slate-500 outline-none dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-400"
                      />
                    </div>
                  </div>

                  {/* Income Tax / TDS */}
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-bold text-slate-700 dark:text-slate-300">
                        Estimated Income Tax (TDS)
                      </label>
                      <span className="text-[11px] text-slate-400">Standard slab</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">₹</span>
                      <input
                        type="number"
                        value={taxDeduction}
                        onChange={(e) => setTaxDeduction(Number(e.target.value) || 0)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-bold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/60">
                  <span className="font-bold text-slate-600 dark:text-slate-400">Total Statutory Deductions</span>
                  <span className="font-black text-rose-600 dark:text-rose-400">
                    {formatCurrency(totalMonthlyDeductions)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5 dark:border-slate-800">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={prevStep}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <ChevronLeft size={16} />
              <span>Previous Step</span>
            </button>
          ) : (
            <div />
          )}

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-700 active:scale-95"
            >
              <span>Continue</span>
              <ChevronRight size={16} />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-600/30 transition hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Submitting Record...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  <span>{isEditing ? "Save Profile Changes" : "Confirm & Onboard"}</span>
                </>
              )}
            </button>
          )}
        </div>
      </form>

      {/* HR Initial Password Provisioning Modal */}
      {createdEmployeeForPassword && (
        <SetEmployeePasswordModal
          isOpen={isPasswordModalOpen}
          onClose={() => {
            setIsPasswordModalOpen(false);
            router.push(`/employee/${createdEmployeeForPassword.id}`);
          }}
          employee={createdEmployeeForPassword}
          onSuccess={() => {
            setTimeout(() => {
              setIsPasswordModalOpen(false);
              router.push(`/employee/${createdEmployeeForPassword.id}`);
            }, 2000);
          }}
        />
      )}
    </div>
  );
}
