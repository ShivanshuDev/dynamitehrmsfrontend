"use client";

import React, { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Building2,
  ShieldCheck,
  Globe,
  Mail,
  Phone,
  MapPin,
  Clock,
  Users,
  Image as ImageIcon,
  Plus,
  Trash2,
  Sparkles,
  Loader2,
  ArrowLeft,
  UploadCloud,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  FileText,
  FileCheck,
  AlertTriangle,
  AlertCircle,
  Edit3,
  Check,
  ExternalLink,
} from "lucide-react";
import { companyService } from "@/services/company.service";
import { CompanyProfile, SuperAdminCredentials, CompanyBranch, BranchType, CompanyRegistrationDTO } from "@/types/company";
import { CredentialsModal } from "@/components/company/CredentialsModal";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { getAllSectors, getCategoriesForSector, normalizeSectorId } from "@/data/businessSectors";
import { sectorConfigService } from "@/services/sectorConfig.service";
import toast from "react-hot-toast";

const BRANCH_TYPE_OPTIONS: SelectOption[] = [
  { value: "headquarters", label: "Global Headquarters (HQ)", badge: "HQ", badgeColor: "indigo" },
  { value: "regional", label: "Regional Corporate Hub", badge: "Regional", badgeColor: "blue" },
  { value: "branch", label: "Branch Office", badge: "Branch", badgeColor: "slate" },
  { value: "rnd", label: "R&D / Technology Center", badge: "R&D", badgeColor: "emerald" },
  { value: "warehouse", label: "Facility / Logistics Center", badge: "Logistics", badgeColor: "amber" },
];

const imageItemSchema = z
  .string()
  .min(1, "Image is required")
  .refine(
    (val) => val.startsWith("data:image/") || val.startsWith("http://") || val.startsWith("https://") || val.startsWith("/"),
    "Must be an uploaded image file or valid image URL"
  );

const branchItemSchema = z.object({
  id: z.string(),
  branchCompanyId: z.string().min(3, "Branch Company ID is required (e.g. CMP-BLR-001)"),
  branchName: z.string().min(2, "Branch name is required"),
  branchCode: z.string().min(2, "Branch code is required (e.g. BLR-01)"),
  branchType: z.enum(["headquarters", "regional", "branch", "rnd", "warehouse"]),
  isHeadquarters: z.boolean(),
  address: z.string().min(5, "Branch street address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  country: z.string().min(2, "Country is required"),
  postalCode: z.string().min(3, "Postal/ZIP code is required"),
  phone: z.string().min(7, "Branch phone is required"),
  email: z.string().email("Valid branch contact email is required"),
  gstin: z.string().optional(),
  branchHeadName: z.string().optional(),
  branchHeadEmail: z.string().optional(),
  status: z.enum(["active", "inactive"]),
});

const CompanySchema = z.object({
  companyName: z.string().min(2, "Company name is required"),
  businessSector: z.string().min(1, "Please select your business sector"),
  businessCategory: z.string().min(1, "Please select an industry category"),
  gstNumber: z.string().min(15, "15-digit GSTIN is required").max(15, "GSTIN must be 15 characters"),
  mobileNumber: z.string().min(10, "Valid mobile or phone number is required"),
  address: z.string().min(5, "Registered address is required"),
  companyLogo: imageItemSchema,
  directorName: z.string().min(2, "Managing Director name is required"),
  ceoName: z.string().min(2, "CEO name is required"),
  ctoName: z.string().min(2, "CTO name is required"),
  cooName: z.string().min(2, "COO name is required"),
  boardMembers: z
    .array(
      z.object({
        name: z.string().min(2, "Member name is required"),
        designation: z.string().min(2, "Designation is required"),
      })
    )
    .min(1, "At least 1 board member is required"),
  websiteLink: z.string().url("Valid corporate website URL is required"),
  panNumber: z.string().min(10, "10-digit PAN number is required").max(10, "PAN must be 10 characters"),
  companyImages: z
    .array(imageItemSchema)
    .min(5, "At least 5 company facility images are strictly required"),
  email: z.string().email("Valid corporate email address is required"),
  description: z.string().min(20, "Detailed company description is required (min 20 characters)"),
  rulesRegulations: z.string().min(20, "Detailed rules and regulations are required (min 20 characters)"),
  timing: z.string().min(5, "Operating hours and shifts are required"),
  branches: z.array(branchItemSchema).min(1, "At least 1 branch (Headquarters) is required"),
});

type CompanyFormData = z.infer<typeof CompanySchema>;

export interface StepConfig {
  step: number;
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  fields: (keyof CompanyFormData)[];
}

export const REGISTRATION_STEPS: StepConfig[] = [
  {
    step: 1,
    id: "legal",
    title: "1. Legal & Statutory Identity",
    shortTitle: "Identity",
    subtitle: "Company & Sector",
    icon: Building2,
    fields: [
      "companyName",
      "businessSector",
      "businessCategory",
      "gstNumber",
      "panNumber",
      "email",
      "mobileNumber",
      "websiteLink",
      "address",
    ],
  },
  {
    step: 2,
    id: "leadership",
    title: "2. Executive Leadership & Governance",
    shortTitle: "Leadership",
    subtitle: "Board of Governance",
    icon: Users,
    fields: ["directorName", "ceoName", "ctoName", "cooName", "boardMembers"],
  },
  {
    step: 3,
    id: "operations",
    title: "3. Operations & Regulations",
    shortTitle: "Operations",
    subtitle: "Timings & Rules",
    icon: Clock,
    fields: ["timing", "description", "rulesRegulations"],
  },
  {
    step: 4,
    id: "media",
    title: "4. Visual Brand Media",
    shortTitle: "Media",
    subtitle: "Logo & Facility Photos",
    icon: ImageIcon,
    fields: ["companyLogo", "companyImages"],
  },
  {
    step: 5,
    id: "branches",
    title: "5. Multi-Branch Network",
    shortTitle: "Branches",
    subtitle: "Operating Locations",
    icon: MapPin,
    fields: ["branches"],
  },
  {
    step: 6,
    id: "confirmation",
    title: "6. Review & Agreement",
    shortTitle: "Review & Sign",
    subtitle: "Acceptance & Confirmation",
    icon: ShieldCheck,
    fields: [],
  },
];

interface CompanyRegisterFormProps {
  onBackToLogin?: () => void;
}

export function CompanyRegisterForm({ onBackToLogin }: CompanyRegisterFormProps) {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [maxStepReached, setMaxStepReached] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newImageInput, setNewImageInput] = useState("");
  const [agreedRules, setAgreedRules] = useState(false);
  const [agreedStatutory, setAgreedStatutory] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [agreedAuth, setAgreedAuth] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [registeredData, setRegisteredData] = useState<{
    company: CompanyProfile;
    credentials: SuperAdminCredentials;
  } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    trigger,
    clearErrors,
    formState: { errors },
  } = useForm<CompanyFormData>({
    resolver: zodResolver(CompanySchema),
    defaultValues: {
      companyName: "",
      businessSector: "5. Information Technology (IT)",
      businessCategory: "Software Development",
      gstNumber: "",
      mobileNumber: "",
      address: "",
      companyLogo: "",
      directorName: "",
      ceoName: "",
      ctoName: "",
      cooName: "",
      boardMembers: [
        { name: "Dr. Aris Thorne", designation: "Independent Governance Director" },
        { name: "Pooja Singhania", designation: "Chief Risk & Compliance Director" },
      ],
      websiteLink: "",
      panNumber: "",
      companyImages: [],
      email: "",
      description: "",
      rulesRegulations: "",
      timing: "09:00 AM - 06:30 PM (Mon-Fri) | 45 Hours Weekly",
      branches: [
        {
          id: "branch-blr-01",
          branchCompanyId: "CMP-BLR-001",
          branchName: "Bangalore Global Tech HQ",
          branchCode: "BLR-01",
          branchType: "headquarters",
          isHeadquarters: true,
          address: "Dynamite Tower, 4th Floor, Tech Innovation Park, Outer Ring Road",
          city: "Bangalore",
          state: "Karnataka",
          country: "India",
          postalCode: "560103",
          phone: "+91 80 4123 4567",
          email: "blr.hq@weardynamite.com",
          gstin: "29AABCU9603R1ZM",
          branchHeadName: "Shivanshu Mishra",
          branchHeadEmail: "contact@weardynamite.com",
          status: "active",
        },
      ],
    },
  });

  const {
    fields: boardFields,
    append: appendBoard,
    remove: removeBoard,
  } = useFieldArray({
    control,
    name: "boardMembers",
  });

  const {
    fields: branchFields,
    append: appendBranch,
    remove: removeBranch,
  } = useFieldArray({
    control,
    name: "branches",
  });

  const companyImages = watch("companyImages") || [];
  const companyLogo = watch("companyLogo");
  const selectedSector = watch("businessSector") || "5. Information Technology (IT)";
  const selectedCategory = watch("businessCategory") || "Software Development";
  const formValues = watch();
  const allSectors = getAllSectors();
  const availableCategories = getCategoriesForSector(selectedSector);
  const [showLogoUrlInput, setShowLogoUrlInput] = useState(false);
  const [showFacilityUrlInput, setShowFacilityUrlInput] = useState(false);

  const handleNextStep = async () => {
    const currentConfig = REGISTRATION_STEPS[currentStep - 1];
    if (currentConfig.fields.length > 0) {
      const isValid = await trigger(currentConfig.fields);
      if (!isValid) {
        const firstErrField = currentConfig.fields.find((f) => !!errors[f]);
        const errMsg =
          firstErrField && errors[firstErrField]?.message
            ? String(errors[firstErrField]?.message)
            : `Please complete all required fields in Step ${currentStep} (${currentConfig.shortTitle})`;
        toast.error(errMsg);
        return;
      }
    }
    const nextStep = currentStep + 1;
    setCurrentStep(nextStep);
    setMaxStepReached((prev) => Math.max(prev, nextStep));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleStepClick = async (targetStep: number) => {
    if (targetStep === currentStep) return;
    if (targetStep < currentStep) {
      setCurrentStep(targetStep);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const currentConfig = REGISTRATION_STEPS[currentStep - 1];
    if (currentConfig.fields.length > 0) {
      const isValid = await trigger(currentConfig.fields);
      if (!isValid) {
        toast.error(`Please complete Step ${currentStep} before advancing.`);
        return;
      }
    }
    if (targetStep <= maxStepReached + 1) {
      setCurrentStep(targetStep);
      setMaxStepReached((prev) => Math.max(prev, targetStep));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (PNG, JPG, SVG, WebP)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Logo file size must be under 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setValue("companyLogo", reader.result as string, { shouldValidate: true });
      toast.success("Corporate logo uploaded!");
    };
    reader.readAsDataURL(file);
  };

  const handleFacilityFilesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const validImageFiles = files.filter((f) => f.type.startsWith("image/"));
    if (validImageFiles.length === 0) {
      toast.error("Please select valid image files");
      return;
    }

    const readers: Promise<string>[] = validImageFiles.map((file) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(readers).then((dataUrls) => {
      setValue("companyImages", [...companyImages, ...dataUrls], { shouldValidate: true });
      toast.success(`Uploaded ${dataUrls.length} facility image(s)!`);
    });
  };

  const handleAddImage = () => {
    if (!newImageInput.trim()) return;
    try {
      new URL(newImageInput.trim());
      setValue("companyImages", [...companyImages, newImageInput.trim()], { shouldValidate: true });
      setNewImageInput("");
      toast.success("Workplace image added!");
    } catch {
      toast.error("Please enter a valid HTTP/HTTPS image URL");
    }
  };

  const handleRemoveImage = (index: number) => {
    setValue(
      "companyImages",
      companyImages.filter((_, idx) => idx !== index),
      { shouldValidate: true }
    );
  };

  const fillDemoData = () => {
    clearErrors();
    setValue("companyName", "Dynamite Technologies Private Limited", { shouldValidate: true });
    setValue("businessSector", "5. Information Technology (IT)", { shouldValidate: true });
    setValue("businessCategory", "Software Development", { shouldValidate: true });
    setValue("gstNumber", "29AABCU9603R1ZM", { shouldValidate: true });
    setValue("mobileNumber", "+91 98765 43210", { shouldValidate: true });
    setValue("address", "Dynamite Tower, 4th Floor, Tech Innovation Park, Outer Ring Road, Bangalore, Karnataka - 560103", { shouldValidate: true });
    setValue("companyLogo", "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=80", { shouldValidate: true });
    setValue("directorName", "Shivanshu Mishra", { shouldValidate: true });
    setValue("ceoName", "Vikram Malhotra", { shouldValidate: true });
    setValue("ctoName", "Ananya Rao", { shouldValidate: true });
    setValue("cooName", "Rajesh Nambiar", { shouldValidate: true });
    setValue("boardMembers", [
      { name: "Shivanshu Mishra", designation: "Chairman & Managing Director" },
      { name: "Dr. Aris Thorne", designation: "Independent Board Director" },
      { name: "Pooja Singhania", designation: "Chief Risk & Compliance Director" },
      { name: "Karthik Narayan", designation: "Non-Executive Governance Officer" },
    ], { shouldValidate: true });
    setValue("websiteLink", "https://weardynamite.com", { shouldValidate: true });
    setValue("panNumber", "AABCU9603R", { shouldValidate: true });
    setValue("companyImages", [
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80",
    ], { shouldValidate: true });
    setValue("email", "contact@weardynamite.com", { shouldValidate: true });
    setValue(
      "description",
      "Dynamite HRMS is an enterprise-tier cloud workforce intelligence and governance platform designed for high-scale organizations across APAC and global territories.",
      { shouldValidate: true }
    );
    setValue(
      "rulesRegulations",
      "1. Strict Zero-Tolerance Policy for Workplace Harassment and Discrimination.\n2. Mandatory Punctuality: Attendance must be clocked via Dynamite HRMS with 13-digit epoch precision.\n3. Proprietary IP & Non-Disclosure: All algorithmic assets, source code, and enterprise secrets are strictly confidential.\n4. Leave Accrual & Minimum 48-Hour Notice Policy for scheduled time off.\n5. Robust Device Security and mandatory multi-factor authentication compliance.",
      { shouldValidate: true }
    );
    setValue("timing", "09:00 AM - 06:30 PM (Mon-Fri) | 45 Hours Weekly", { shouldValidate: true });
    setValue("branches", [
      {
        id: "branch-blr-01",
        branchCompanyId: "CMP-BLR-001",
        branchName: "Bangalore Global Technology HQ",
        branchCode: "BLR-01",
        branchType: "headquarters",
        isHeadquarters: true,
        address: "Dynamite Tower, 4th Floor, Tech Innovation Park, Outer Ring Road",
        city: "Bangalore",
        state: "Karnataka",
        country: "India",
        postalCode: "560103",
        phone: "+91 80 4123 4567",
        email: "blr.hq@weardynamite.com",
        gstin: "29AABCU9603R1ZM",
        branchHeadName: "Shivanshu Mishra",
        branchHeadEmail: "contact@weardynamite.com",
        status: "active",
      },
      {
        id: "branch-bom-02",
        branchCompanyId: "CMP-BOM-002",
        branchName: "Mumbai Commercial & Executive Hub",
        branchCode: "BOM-02",
        branchType: "regional",
        isHeadquarters: false,
        address: "One BKC, 8th Floor, G Block, Bandra Kurla Complex",
        city: "Mumbai",
        state: "Maharashtra",
        country: "India",
        postalCode: "400051",
        phone: "+91 22 6123 7890",
        email: "mumbai.office@weardynamite.com",
        gstin: "27AABCU9603R1ZN",
        branchHeadName: "Pooja Singhania",
        branchHeadEmail: "pooja.s@weardynamite.com",
        status: "active",
      },
      {
        id: "branch-hyd-03",
        branchCompanyId: "CMP-HYD-003",
        branchName: "Hyderabad Cyber Innovation Center",
        branchCode: "HYD-03",
        branchType: "rnd",
        isHeadquarters: false,
        address: "Cyber Gateway, Level 5, HITEC City, Madhapur",
        city: "Hyderabad",
        state: "Telangana",
        country: "India",
        postalCode: "500081",
        phone: "+91 40 4987 6543",
        email: "hyd.rd@weardynamite.com",
        gstin: "36AABCU9603R1ZO",
        branchHeadName: "Ananya Rao",
        branchHeadEmail: "ananya.rao@weardynamite.com",
        status: "active",
      },
    ], { shouldValidate: true });
    setAgreedRules(true);
    setAgreedStatutory(true);
    setAgreedTerms(true);
    setAgreedAuth(true);
    setMaxStepReached(6);
    toast.success("⚡ All 6 registration steps successfully prefilled with verified enterprise data!");
  };

  const onSubmit = async (data: CompanyFormData) => {
    setIsSubmitting(true);
    try {
      const sectorKey = normalizeSectorId(data.businessSector);
      const payload: CompanyRegistrationDTO = {
        ...(data as CompanyRegistrationDTO),
        sectorKey,
      };
      const response = await companyService.registerCompany(payload);
      sectorConfigService.setActiveSectorAndCategory(sectorKey, data.businessCategory);
      setRegisteredData({
        company: response.company,
        credentials: response.superAdmin,
      });
      toast.success("Enterprise Company successfully registered!");
    } catch (err: unknown) {
      toast.error((err as Error).message || "Registration failed. Verify all fields.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Executive Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/90 via-white to-purple-50/60 p-6 shadow-sm dark:border-indigo-900/60 dark:bg-gradient-to-br dark:from-slate-900/90 dark:via-indigo-950/30 dark:to-slate-900/90 backdrop-blur-xl">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm shadow-indigo-600/30">
                <ShieldCheck size={13} />
                <span>Enterprise Incorporation Portal</span>
              </span>
              <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                Statutory Verified
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Register New Corporate Entity
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Complete multi-step statutory incorporation, establish enterprise hierarchy bands, provision Root Super Admin credentials, and auto-generate the official 5-page Welcome Onboarding Dossier PDF.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onBackToLogin && (
              <button
                type="button"
                onClick={onBackToLogin}
                className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white/80 px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Back to Sign In</span>
              </button>
            )}

            <button
              type="button"
              onClick={fillDemoData}
              className="group relative flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 via-indigo-600 to-violet-600 p-[1px] shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
            >
              <div className="flex items-center gap-2 rounded-[15px] bg-white px-4 py-2.5 text-xs font-bold text-slate-900 transition-colors group-hover:bg-opacity-0 group-hover:text-white dark:bg-slate-950 dark:text-white">
                <Sparkles size={15} className="text-amber-400 group-hover:rotate-12 transition-transform" />
                <span>⚡ 1-Click Demo Prefill</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* 6-Step Stepper Progress Navigation */}
      <div className="rounded-3xl border border-slate-200/90 bg-white/95 p-4 sm:p-5 shadow-xl shadow-slate-900/5 dark:border-slate-800/90 dark:bg-slate-900/95 backdrop-blur-xl">
        {/* Stepper Header with Progress Pill */}
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-indigo-600 text-xs font-bold text-white shadow-sm shadow-indigo-600/30">
              {currentStep}
            </span>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Step {currentStep} of 6
              </span>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                {REGISTRATION_STEPS[currentStep - 1].title}
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300">
              {Math.round((currentStep / 6) * 100)}% Completed
            </span>
          </div>
        </div>

        {/* Desktop Stepper */}
        <div className="hidden lg:grid grid-cols-6 gap-2">
          {REGISTRATION_STEPS.map((s) => {
            const isCurrent = currentStep === s.step;
            const isCompleted = currentStep > s.step;
            const isAccessible = s.step <= maxStepReached;
            const StepIcon = s.icon;

            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleStepClick(s.step)}
                disabled={!isAccessible}
                className={`group relative flex flex-col p-3 rounded-2xl border transition-all text-left ${
                  isCurrent
                    ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 dark:border-indigo-500 shadow-md shadow-indigo-500/10"
                    : isCompleted
                    ? "border-emerald-200/80 bg-emerald-50/40 dark:border-emerald-900/40 dark:bg-emerald-950/20 hover:border-emerald-300 cursor-pointer"
                    : isAccessible
                    ? "border-slate-200/80 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/30 hover:border-indigo-300 cursor-pointer"
                    : "border-slate-200/40 bg-slate-50/20 dark:border-slate-800/40 dark:bg-slate-900/30 opacity-40 cursor-not-allowed"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-xl text-xs font-bold transition-all ${
                      isCurrent
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/40"
                        : isCompleted
                        ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/30"
                        : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {isCompleted ? <Check size={14} /> : <StepIcon size={14} />}
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      isCurrent
                        ? "text-indigo-600 dark:text-indigo-400"
                        : isCompleted
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-slate-400"
                    }`}
                  >
                    Step {s.step}
                  </span>
                </div>

                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {s.shortTitle}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {s.subtitle}
                </div>

                {/* Status indicator bar */}
                <div
                  className={`mt-2.5 h-1 w-full rounded-full transition-all ${
                    isCurrent
                      ? "bg-indigo-600 shadow-sm shadow-indigo-500"
                      : isCompleted
                      ? "bg-emerald-500"
                      : "bg-slate-200 dark:bg-slate-800"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Mobile / Tablet Stepper */}
        <div className="lg:hidden space-y-3">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300"
              style={{ width: `${(currentStep / 6) * 100}%` }}
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {REGISTRATION_STEPS.map((s) => {
              const isCurrent = currentStep === s.step;
              const isCompleted = currentStep > s.step;
              const isAccessible = s.step <= maxStepReached;

              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleStepClick(s.step)}
                  disabled={!isAccessible}
                  className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                    isCurrent
                      ? "bg-indigo-600 text-white font-bold shadow-sm"
                      : isCompleted
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                      : isAccessible
                      ? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      : "bg-slate-50 text-slate-400 dark:bg-slate-900 opacity-50"
                  }`}
                >
                  <span>{isCompleted ? "✓" : s.step}.</span>
                  <span>{s.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pb-28">
        {/* SECTION 1: Legal Identity & Statutory Registration */}
        <div className={currentStep === 1 ? "space-y-6" : "hidden"}>
          <div className="rounded-3xl border border-slate-200/90 bg-white/95 p-6 sm:p-8 shadow-xl shadow-slate-900/5 dark:border-slate-800/90 dark:bg-slate-900/95 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <Building2 size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Legal Identity & Statutory Incorporation
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Primary corporate identification and operating industry domain (9 fields)
                </p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Required Step 1
            </span>
          </div>

          {/* Business Sector & Category Selection (50 Business Sectors) */}
          <div className="mt-5 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/80 via-purple-50/40 to-white p-5 dark:border-indigo-900/60 dark:bg-gradient-to-r dark:from-slate-900 dark:via-indigo-950/30 dark:to-slate-900 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/30">
                <Globe size={16} />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                    Industry Classification & Operating Sector
                  </h5>
                  <span className="rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-300">
                    50 Enterprise Sectors
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Select your business domain. System departments, job posts, and reporting hierarchy bands will configure dynamically.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Dropdown 1: Business Sector */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Type of Business Sector (1 of 50 Sectors) *
                </label>
                <select
                  value={selectedSector}
                  onChange={(e) => {
                    const newSector = e.target.value;
                    setValue("businessSector", newSector, { shouldValidate: true });
                    const newCategories = getCategoriesForSector(newSector);
                    if (newCategories.length > 0 && !newCategories.includes(selectedCategory)) {
                      setValue("businessCategory", newCategories[0], { shouldValidate: true });
                    }
                  }}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white shadow-sm cursor-pointer"
                >
                  {allSectors.map((sector) => (
                    <option key={sector.id} value={sector.name}>
                      {sector.name} ({sector.categories.length} categories)
                    </option>
                  ))}
                </select>
                {errors.businessSector && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-rose-500 dark:text-rose-400">
                    <AlertCircle size={13} className="shrink-0" />
                    <span>{errors.businessSector.message}</span>
                  </p>
                )}
              </div>

              {/* Dropdown 2: Industry Category */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Sector Category / Specialization *
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setValue("businessCategory", e.target.value, { shouldValidate: true });
                  }}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-900 outline-none transition focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white shadow-sm cursor-pointer"
                >
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.businessCategory && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-rose-500 dark:text-rose-400">
                    <AlertCircle size={13} className="shrink-0" />
                    <span>{errors.businessCategory.message}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Dynamic preview badge */}
            <div className="mt-3.5 flex items-center gap-2.5 rounded-xl bg-white/90 p-3 border border-indigo-100 text-xs text-indigo-900 dark:border-slate-800 dark:bg-slate-800/60 dark:text-indigo-200 shadow-xs">
              <Sparkles size={15} className="text-amber-500 shrink-0" />
              <span>
                <strong>Adaptive Workforce Engine:</strong> Tailored for <strong>{selectedSector}</strong> ➔ <strong>{selectedCategory}</strong>. Department presets, designation groups, and hierarchy bands will automatically reflect this domain.
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Company Legal Name *
                </label>
                <span className="text-[10px] text-slate-400">Registered entity name</span>
              </div>
              <input
                {...register("companyName")}
                placeholder="e.g. Acme Technologies Private Limited"
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:italic placeholder:font-normal outline-none transition-all shadow-xs ${
                  errors.companyName
                    ? "border-rose-400 bg-rose-50/20 dark:bg-rose-950/20 dark:border-rose-500 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/15"
                    : "border-slate-300 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/50 focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-indigo-500/15"
                }`}
              />
              {errors.companyName && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-rose-500 dark:text-rose-400">
                  <AlertCircle size={13} className="shrink-0" />
                  <span>{errors.companyName.message}</span>
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  GSTIN Number *
                </label>
                <span className="text-[10px] text-slate-400 font-mono">15 alphanumeric chars</span>
              </div>
              <input
                {...register("gstNumber")}
                placeholder="e.g. 29AABCU9603R1ZM"
                className={`mt-1.5 w-full uppercase font-mono rounded-xl border px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:italic placeholder:font-normal outline-none transition-all shadow-xs ${
                  errors.gstNumber
                    ? "border-rose-400 bg-rose-50/20 dark:bg-rose-950/20 dark:border-rose-500 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/15"
                    : "border-slate-300 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/50 focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-indigo-500/15"
                }`}
              />
              {errors.gstNumber && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-rose-500 dark:text-rose-400">
                  <AlertCircle size={13} className="shrink-0" />
                  <span>{errors.gstNumber.message}</span>
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Company PAN Number *
                </label>
                <span className="text-[10px] text-slate-400 font-mono">10 alphanumeric chars</span>
              </div>
              <input
                {...register("panNumber")}
                placeholder="e.g. AABCU9603R"
                className={`mt-1.5 w-full uppercase font-mono rounded-xl border px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:italic placeholder:font-normal outline-none transition-all shadow-xs ${
                  errors.panNumber
                    ? "border-rose-400 bg-rose-50/20 dark:bg-rose-950/20 dark:border-rose-500 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/15"
                    : "border-slate-300 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/50 focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-indigo-500/15"
                }`}
              />
              {errors.panNumber && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-rose-500 dark:text-rose-400">
                  <AlertCircle size={13} className="shrink-0" />
                  <span>{errors.panNumber.message}</span>
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Official Corporate Mobile / Phone *
                </label>
                <span className="text-[10px] text-slate-400">Primary contact</span>
              </div>
              <div className="relative mt-1.5">
                <Phone className="absolute left-3 top-3 text-slate-400" size={14} />
                <input
                  {...register("mobileNumber")}
                  placeholder="e.g. +91 98765 43210"
                  className={`w-full rounded-xl border py-2.5 pl-9 pr-3.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:italic placeholder:font-normal outline-none transition-all shadow-xs ${
                    errors.mobileNumber
                      ? "border-rose-400 bg-rose-50/20 dark:bg-rose-950/20 dark:border-rose-500 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/15"
                      : "border-slate-300 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/50 focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-indigo-500/15"
                  }`}
                />
              </div>
              {errors.mobileNumber && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-rose-500 dark:text-rose-400">
                  <AlertCircle size={13} className="shrink-0" />
                  <span>{errors.mobileNumber.message}</span>
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Official Corporate Email *
                </label>
                <span className="text-[10px] text-slate-400">System notices & audit</span>
              </div>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3 top-3 text-slate-400" size={14} />
                <input
                  {...register("email")}
                  type="email"
                  placeholder="e.g. corporate@acme.com"
                  className={`w-full rounded-xl border py-2.5 pl-9 pr-3.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:italic placeholder:font-normal outline-none transition-all shadow-xs ${
                    errors.email
                      ? "border-rose-400 bg-rose-50/20 dark:bg-rose-950/20 dark:border-rose-500 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/15"
                      : "border-slate-300 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/50 focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-indigo-500/15"
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-rose-500 dark:text-rose-400">
                  <AlertCircle size={13} className="shrink-0" />
                  <span>{errors.email.message}</span>
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Corporate Website URL *
                </label>
                <span className="text-[10px] text-slate-400">Official domain</span>
              </div>
              <div className="relative mt-1.5">
                <Globe className="absolute left-3 top-3 text-slate-400" size={14} />
                <input
                  {...register("websiteLink")}
                  placeholder="e.g. https://acme.com"
                  className={`w-full rounded-xl border py-2.5 pl-9 pr-3.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:italic placeholder:font-normal outline-none transition-all shadow-xs ${
                    errors.websiteLink
                      ? "border-rose-400 bg-rose-50/20 dark:bg-rose-950/20 dark:border-rose-500 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/15"
                      : "border-slate-300 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/50 focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-indigo-500/15"
                  }`}
                />
              </div>
              {errors.websiteLink && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-rose-500 dark:text-rose-400">
                  <AlertCircle size={13} className="shrink-0" />
                  <span>{errors.websiteLink.message}</span>
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Registered Corporate Headquarters Address *
                </label>
                <span className="text-[10px] text-slate-400">Physical statutory location</span>
              </div>
              <div className="relative mt-1.5">
                <MapPin className="absolute left-3 top-3 text-slate-400" size={14} />
                <input
                  {...register("address")}
                  placeholder="e.g. 4th Floor, Tech Innovation Tower, Outer Ring Road, Bangalore, Karnataka - 560103"
                  className={`w-full rounded-xl border py-2.5 pl-9 pr-3.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:italic placeholder:font-normal outline-none transition-all shadow-xs ${
                    errors.address
                      ? "border-rose-400 bg-rose-50/20 dark:bg-rose-950/20 dark:border-rose-500 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/15"
                      : "border-slate-300 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/50 focus:border-indigo-600 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-indigo-500/15"
                  }`}
                />
              </div>
              {errors.address && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-rose-500 dark:text-rose-400">
                  <AlertCircle size={13} className="shrink-0" />
                  <span>{errors.address.message}</span>
                </p>
              )}
            </div>
          </div>
        </div>
        </div>

        {/* SECTION 2: Executive Leadership & Board */}
        <div className={currentStep === 2 ? "space-y-6" : "hidden"}>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <Users className="text-indigo-600 dark:text-indigo-400" size={18} />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
              2. Executive Leadership & Governance Board (5 Fields)
            </h4>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Managing Director Name *
              </label>
              <input
                {...register("directorName")}
                placeholder="Shivanshu Mishra"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
              {errors.directorName && (
                <p className="mt-1 text-[11px] text-rose-500">{errors.directorName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Chief Executive Officer (CEO) *
              </label>
              <input
                {...register("ceoName")}
                placeholder="Vikram Malhotra"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
              {errors.ceoName && (
                <p className="mt-1 text-[11px] text-rose-500">{errors.ceoName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Chief Technology Officer (CTO) *
              </label>
              <input
                {...register("ctoName")}
                placeholder="Ananya Rao"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
              {errors.ctoName && (
                <p className="mt-1 text-[11px] text-rose-500">{errors.ctoName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Chief Operating Officer (COO) *
              </label>
              <input
                {...register("cooName")}
                placeholder="Rajesh Nambiar"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
              {errors.cooName && (
                <p className="mt-1 text-[11px] text-rose-500">{errors.cooName.message}</p>
              )}
            </div>
          </div>

          {/* Dynamic Board Members */}
          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Board of Directors Roster *
                </span>
                <p className="text-[11px] text-slate-400">At least 1 board member required</p>
              </div>

              <button
                type="button"
                onClick={() => appendBoard({ name: "", designation: "" })}
                className="flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50/50 px-2.5 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300"
              >
                <Plus size={14} />
                <span>Add Board Member</span>
              </button>
            </div>

            <div className="mt-3 space-y-2">
              {boardFields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-3">
                  <input
                    {...register(`boardMembers.${index}.name` as const)}
                    placeholder="Member Name"
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                  />
                  <input
                    {...register(`boardMembers.${index}.designation` as const)}
                    placeholder="Board Designation"
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                  />
                  {boardFields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeBoard(index)}
                      className="p-1.5 text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {errors.boardMembers && (
              <p className="mt-1 text-[11px] text-rose-500">{errors.boardMembers.message}</p>
            )}
          </div>
        </div>
        </div>

        {/* SECTION 3: Operations, Timings & Governance Rules */}
        <div className={currentStep === 3 ? "space-y-6" : "hidden"}>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <Clock className="text-indigo-600 dark:text-indigo-400" size={18} />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
              3. Operational Timings, Description & Governance Rules (3 Fields)
            </h4>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Operating Timings & Shift Hours *
              </label>
              <input
                {...register("timing")}
                placeholder="09:00 AM - 06:30 PM (Mon-Fri) | 45 Hours Weekly"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
              {errors.timing && (
                <p className="mt-1 text-[11px] text-rose-500">{errors.timing.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Company Description & Domain Profile *
              </label>
              <textarea
                {...register("description")}
                rows={3}
                placeholder="Provide a comprehensive profile of company operations, vision, and core industry..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
              {errors.description && (
                <p className="mt-1 text-[11px] text-rose-500">{errors.description.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Company Rules & Regulations *
              </label>
              <textarea
                {...register("rulesRegulations")}
                rows={4}
                placeholder="Enter workplace code of conduct, non-disclosure, attendance policies, and compliance norms..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
              />
              {errors.rulesRegulations && (
                <p className="mt-1 text-[11px] text-rose-500">{errors.rulesRegulations.message}</p>
              )}
            </div>
          </div>
        </div>
        </div>

        {/* SECTION 4: Visual Identity & Minimum 5 Images Gallery */}
        <div className={currentStep === 4 ? "space-y-6" : "hidden"}>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <ImageIcon className="text-indigo-600 dark:text-indigo-400" size={18} />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                4. Visual Identity & Facility Gallery (Minimum 5 Images Required) (2 Fields)
              </h4>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                companyImages.length >= 5
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
              }`}
            >
              {companyImages.length} / 5 Images {companyImages.length >= 5 ? "✓ Validated" : "(Need at least 5)"}
            </span>
          </div>

          <div className="mt-4 space-y-5">
            {/* 1. Company Logo File Upload */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                  Company Official Logo *
                </label>
                <button
                  type="button"
                  onClick={() => setShowLogoUrlInput(!showLogoUrlInput)}
                  className="text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {showLogoUrlInput ? "Use File Upload" : "Or enter URL"}
                </button>
              </div>

              {companyLogo ? (
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                  <div className="flex items-center gap-3">
                    <img
                      src={companyLogo}
                      alt="Company Logo"
                      className="h-14 w-14 rounded-xl border border-slate-200 bg-white object-contain p-1 shadow-sm dark:border-slate-700"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        Company Logo Ready
                      </p>
                      <p className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 size={13} /> Attached for Incorporation & PDF
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setValue("companyLogo", "", { shouldValidate: true })}
                    className="flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-400"
                  >
                    <Trash2 size={13} />
                    <span>Remove</span>
                  </button>
                </div>
              ) : showLogoUrlInput ? (
                <input
                  {...register("companyLogo")}
                  placeholder="https://images.unsplash.com/... or corporate logo URL"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                />
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-5 text-center transition hover:border-indigo-500 hover:bg-indigo-50/80 dark:border-indigo-900/60 dark:bg-indigo-950/20 dark:hover:border-indigo-600">
                  <UploadCloud className="mb-1.5 h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    Click to Upload Company Logo
                  </span>
                  <span className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Select PNG, JPG, SVG, or WebP from your device (Max 5MB)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoFileUpload}
                  />
                </label>
              )}
              {errors.companyLogo && (
                <p className="mt-1 text-[11px] text-rose-500">{errors.companyLogo.message}</p>
              )}
            </div>

            {/* 2. Facility / Workplace Images Multi-File Upload */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                  Facility & Workplace Gallery Images (Minimum 5 Images) *
                </label>
                <button
                  type="button"
                  onClick={() => setShowFacilityUrlInput(!showFacilityUrlInput)}
                  className="text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  {showFacilityUrlInput ? "Use File Upload" : "Or enter URL"}
                </button>
              </div>

              {/* Upload Dropzone */}
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-6 text-center transition hover:border-indigo-500 hover:bg-indigo-50/80 dark:border-indigo-900/60 dark:bg-indigo-950/20 dark:hover:border-indigo-600">
                <UploadCloud className="mb-1.5 h-9 w-9 text-indigo-600 dark:text-indigo-400" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  Click or Drag & Drop to Upload Workplace Images
                </span>
                <span className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Select 5 or more photos at once from your device (Office, Campus, Boardroom, Lab, Reception)
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={handleFacilityFilesUpload}
                />
              </label>

              {/* Optional URL Adder Fallback */}
              {showFacilityUrlInput && (
                <div className="mt-2.5 flex gap-2">
                  <input
                    value={newImageInput}
                    onChange={(e) => setNewImageInput(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-... (paste link)"
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs text-slate-900 outline-none transition focus:border-indigo-600 focus:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddImage}
                    className="flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    <Plus size={15} />
                    <span>Add</span>
                  </button>
                </div>
              )}

              {/* Uploaded Gallery Grid */}
              {companyImages.length > 0 && (
                <div className="mt-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Uploaded Facility Images ({companyImages.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setValue("companyImages", [], { shouldValidate: true })}
                      className="text-[11px] text-rose-500 hover:underline"
                    >
                      Clear All
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {companyImages.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm dark:border-slate-800 dark:bg-slate-800"
                      >
                        <img
                          src={imgUrl}
                          alt={`Facility ${idx + 1}`}
                          className="h-24 w-full object-cover transition group-hover:scale-105"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "https://images.unsplash.com/photo-1497366216548-37526070297c?w=400";
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute bottom-1.5 right-1.5 rounded-lg bg-rose-600 p-1 text-white opacity-0 shadow-md transition group-hover:opacity-100 hover:bg-rose-700"
                          title="Remove Image"
                        >
                          <Trash2 size={13} />
                        </button>
                        <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[9px] font-bold text-white">
                          Image #{idx + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {errors.companyImages && (
                <p className="mt-1 text-[11px] text-rose-500">{errors.companyImages.message}</p>
              )}
            </div>
          </div>
        </div>
        </div>

        {/* SECTION 5: Corporate Branches & Operating Locations */}
        <div className={currentStep === 5 ? "space-y-6" : "hidden"}>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <MapPin size={18} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                    5. Corporate Branches & Operating Locations ({branchFields.length} Registered)
                  </h4>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                    Multi-Location Active
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Each branch is allocated its own distinct Branch Company ID. Staff will be scoped strictly to their allocated branch.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const nextNum = branchFields.length + 1;
                appendBranch({
                  id: "branch-" + Date.now(),
                  branchCompanyId: `CMP-LOC-00${nextNum}`,
                  branchName: `Regional Office #${nextNum}`,
                  branchCode: `LOC-0${nextNum}`,
                  branchType: "branch",
                  isHeadquarters: false,
                  address: "",
                  city: "",
                  state: "",
                  country: "India",
                  postalCode: "",
                  phone: "",
                  email: "",
                  gstin: "",
                  branchHeadName: "",
                  status: "active",
                });
              }}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-600 transition hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-400 dark:hover:bg-indigo-900/60"
            >
              <Plus size={14} />
              <span>Add Additional Branch</span>
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {branchFields.map((field, index) => {
              const isHQ = watch(`branches.${index}.isHeadquarters`);
              return (
                <div
                  key={field.id}
                  className={`relative rounded-2xl border p-4.5 transition-all ${
                    isHQ
                      ? "border-indigo-200 bg-indigo-50/20 dark:border-indigo-900/60 dark:bg-indigo-950/10"
                      : "border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3 dark:border-slate-700/80">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
                        {index + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {watch(`branches.${index}.branchName`) || `Branch #${index + 1}`}
                      </span>
                      {isHQ ? (
                        <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300">
                          ★ Primary Headquarters
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-300 capitalize">
                          {watch(`branches.${index}.branchType`) || "Branch"}
                        </span>
                      )}
                      <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                        [{watch(`branches.${index}.branchCompanyId`) || "CMP-..."}]
                      </span>
                    </div>

                    {!isHQ && branchFields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeBranch(index)}
                        className="flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2 py-1 text-[11px] font-medium text-rose-600 transition hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-900 dark:hover:bg-rose-950/40"
                        title="Remove Branch"
                      >
                        <Trash2 size={13} />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="mt-3.5 grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">
                        Branch Company ID *
                      </label>
                      <input
                        {...register(`branches.${index}.branchCompanyId` as const)}
                        placeholder="e.g. CMP-BLR-001"
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono font-bold text-indigo-600 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">
                        Branch Name *
                      </label>
                      <input
                        {...register(`branches.${index}.branchName` as const)}
                        placeholder="e.g. Bangalore Global Tech HQ"
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">
                        Branch Code *
                      </label>
                      <input
                        {...register(`branches.${index}.branchCode` as const)}
                        placeholder="e.g. BLR-01"
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">
                        Branch Type
                      </label>
                      <CustomSelect
                        value={watch(`branches.${index}.branchType`)}
                        onChange={(val) => setValue(`branches.${index}.branchType`, val as any, { shouldValidate: true })}
                        options={BRANCH_TYPE_OPTIONS}
                        className="mt-1"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">
                        Street Address *
                      </label>
                      <input
                        {...register(`branches.${index}.address` as const)}
                        placeholder="e.g. 4th Floor, Tech Innovation Park"
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">
                        City *
                      </label>
                      <input
                        {...register(`branches.${index}.city` as const)}
                        placeholder="e.g. Bangalore"
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">
                        State / Province *
                      </label>
                      <input
                        {...register(`branches.${index}.state` as const)}
                        placeholder="e.g. Karnataka"
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">
                        Postal / ZIP Code *
                      </label>
                      <input
                        {...register(`branches.${index}.postalCode` as const)}
                        placeholder="e.g. 560103"
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">
                        Contact Phone *
                      </label>
                      <input
                        {...register(`branches.${index}.phone` as const)}
                        placeholder="e.g. +91 80 4123 4567"
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">
                        Branch Email *
                      </label>
                      <input
                        {...register(`branches.${index}.email` as const)}
                        placeholder="e.g. blr.branch@weardynamite.com"
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-slate-600 dark:text-slate-400">
                        Branch Head / Manager Name
                      </label>
                      <input
                        {...register(`branches.${index}.branchHeadName` as const)}
                        placeholder="e.g. Vikram Malhotra"
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {errors.branches && (
            <p className="mt-2 text-xs text-rose-500">{errors.branches.message}</p>
          )}
        </div>
        </div>

        {/* SECTION 6: Review, Agreement Acceptance, Rules & Regulations & Final Confirmation */}
        <div className={currentStep === 6 ? "space-y-6" : "hidden"}>
          {/* Header Banner */}
          <div className="rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 via-purple-50/40 to-white p-5 dark:border-indigo-900/60 dark:bg-gradient-to-r dark:from-slate-900 dark:via-indigo-950/30 dark:to-slate-900">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md shadow-indigo-600/30">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      Step 6 of 6
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Final Audit, Agreement Acceptance & Statutory Certification
                    </span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                    Review Registration Dossier & Confirm Incorporation
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800">
                <CheckCircle2 size={15} />
                <span>All 5 Prior Steps Completed</span>
              </div>
            </div>
          </div>

          {/* Quick Dossier Audit Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* 1. Legal Identity Snapshot */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Building2 size={16} className="text-indigo-600 dark:text-indigo-400" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                    1. Corporate & Statutory Identity
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  <Edit3 size={12} />
                  <span>Edit</span>
                </button>
              </div>

              <div className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <div className="flex items-center gap-3">
                  {companyLogo ? (
                    <img
                      src={companyLogo}
                      alt="Logo"
                      className="h-10 w-10 rounded-xl object-contain border border-slate-200 dark:border-slate-700 p-1 bg-white"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400">
                      <Building2 size={20} />
                    </div>
                  )}
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white">
                      {formValues.companyName || "Company Name Pending"}
                    </h5>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                        {selectedSector}
                      </span>
                      <span className="rounded-md bg-purple-50 px-2 py-0.5 text-[10px] font-semibold text-purple-700 dark:bg-purple-950/50 dark:text-purple-300">
                        {selectedCategory}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-400">GSTIN:</span>
                    <span className="font-mono font-semibold">{formValues.gstNumber || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">PAN:</span>
                    <span className="font-mono font-semibold">{formValues.panNumber || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Corporate Email:</span>
                    <span className="font-medium">{formValues.email || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Corporate Phone:</span>
                    <span className="font-medium">{formValues.mobileNumber || "—"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Website:</span>
                    <span className="font-medium text-indigo-600 dark:text-indigo-400 truncate max-w-[200px]">
                      {formValues.websiteLink || "—"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Executive Leadership Snapshot */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-indigo-600 dark:text-indigo-400" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                    2. Executive Leadership & Board
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  <Edit3 size={12} />
                  <span>Edit</span>
                </button>
              </div>

              <div className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800/40">
                    <span className="text-[10px] text-slate-400 block">Managing Director</span>
                    <span className="font-semibold text-slate-900 dark:text-white truncate block">
                      {formValues.directorName || "—"}
                    </span>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800/40">
                    <span className="text-[10px] text-slate-400 block">CEO</span>
                    <span className="font-semibold text-slate-900 dark:text-white truncate block">
                      {formValues.ceoName || "—"}
                    </span>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800/40">
                    <span className="text-[10px] text-slate-400 block">CTO</span>
                    <span className="font-semibold text-slate-900 dark:text-white truncate block">
                      {formValues.ctoName || "—"}
                    </span>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-2 dark:bg-slate-800/40">
                    <span className="text-[10px] text-slate-400 block">COO</span>
                    <span className="font-semibold text-slate-900 dark:text-white truncate block">
                      {formValues.cooName || "—"}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] font-semibold text-slate-400 block mb-1">
                    Board Members ({boardFields.length}):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {boardFields.map((b, i) => (
                      <span
                        key={b.id || i}
                        className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        {formValues.boardMembers?.[i]?.name || "Director"} ({formValues.boardMembers?.[i]?.designation || "Board"})
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Operations & Workplace Schedule */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-indigo-600 dark:text-indigo-400" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                    3. Operations & Working Schedule
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  <Edit3 size={12} />
                  <span>Edit</span>
                </button>
              </div>

              <div className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/40">
                  <span className="text-[10px] font-semibold text-slate-400 block">Shift Timing & Weekly Schedule:</span>
                  <p className="mt-0.5 text-xs font-semibold text-slate-900 dark:text-white">
                    {formValues.timing || "Standard 9:00 AM - 6:00 PM"}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/40">
                  <span className="text-[10px] font-semibold text-slate-400 block">Company Overview:</span>
                  <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                    {formValues.description || "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* 4. Media & Facilities Gallery */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <ImageIcon size={16} className="text-indigo-600 dark:text-indigo-400" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                    4. Visual Brand & Facility Photos ({companyImages.length} Verified)
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                >
                  <Edit3 size={12} />
                  <span>Edit</span>
                </button>
              </div>

              <div className="mt-3">
                <div className="grid grid-cols-5 gap-2">
                  {companyImages.slice(0, 5).map((img, idx) => (
                    <div
                      key={idx}
                      className="group relative h-16 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <img
                        src={img}
                        alt={`Facility ${idx + 1}`}
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                      <span className="absolute bottom-1 right-1 rounded-md bg-black/60 px-1 py-0.5 text-[9px] font-bold text-white">
                        #{idx + 1}
                      </span>
                    </div>
                  ))}
                </div>
                {companyImages.length > 5 && (
                  <p className="mt-2 text-[10px] text-slate-500 text-right">
                    + {companyImages.length - 5} additional photo(s)
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 5. Multi-Branch Network Overview */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-indigo-600 dark:text-indigo-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                  5. Corporate Multi-Branch Network ({branchFields.length} Operating Locations)
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setCurrentStep(5)}
                className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                <Edit3 size={12} />
                <span>Edit</span>
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {branchFields.map((field, idx) => {
                const b = formValues.branches?.[idx];
                return (
                  <div
                    key={field.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                        {b?.branchCompanyId || "CMP-001"}
                      </span>
                      {b?.isHeadquarters && (
                        <span className="rounded-md bg-indigo-600 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
                          HQ
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white truncate">
                      {b?.branchName || "Branch Office"}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {b?.city}, {b?.state}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6. Company Rules & Regulations Enforcement Review */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="text-indigo-600 dark:text-indigo-400" size={18} />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                  Company Rules & Regulations Document Review
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
              >
                <Edit3 size={12} />
                <span>Edit Rules</span>
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-200 max-h-48 overflow-y-auto whitespace-pre-line">
              {formValues.rulesRegulations || "No specific rules & regulations provided."}
            </div>

            <label className="mt-4 flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={agreedRules}
                onChange={(e) => setAgreedRules(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800"
              />
              <span className="text-xs text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                <strong>Rule 1 • Operational Governance Acceptance:</strong> I have reviewed and agree to adopt and enforce the stated Company Rules, Regulations, and Operating Standards across all corporate branches and workforce members.
              </span>
            </label>
          </div>

          {/* 7. Legal Certifications & Agreement Acceptance */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <FileCheck className="text-indigo-600 dark:text-indigo-400" size={18} />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                Legal Certifications & Enterprise Agreement Acceptance
              </h4>
            </div>

            <div className="space-y-3">
              <label className="flex items-start gap-3 cursor-pointer group rounded-xl border border-slate-100 bg-slate-50/50 p-3 hover:border-indigo-200 hover:bg-indigo-50/30 transition dark:border-slate-800/60 dark:bg-slate-800/30 dark:hover:border-indigo-900 dark:hover:bg-indigo-950/20">
                <input
                  type="checkbox"
                  checked={agreedStatutory}
                  onChange={(e) => setAgreedStatutory(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                />
                <span className="text-xs text-slate-700 dark:text-slate-300">
                  <strong>Rule 2 • Statutory Identity Certification:</strong> I certify under legal penalty that the corporate identity ({formValues.companyName || "Company"}), 15-digit GSTIN ({formValues.gstNumber || "GSTIN"}), 10-digit PAN ({formValues.panNumber || "PAN"}), and registered address are authentic, legally incorporated, and valid.
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer group rounded-xl border border-slate-100 bg-slate-50/50 p-3 hover:border-indigo-200 hover:bg-indigo-50/30 transition dark:border-slate-800/60 dark:bg-slate-800/30 dark:hover:border-indigo-900 dark:hover:bg-indigo-950/20">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                />
                <span className="text-xs text-slate-700 dark:text-slate-300">
                  <strong>Rule 3 • Master Enterprise Agreement:</strong> I accept the Dynamite HRMS Enterprise Master Services Agreement, Data Security Protocol, Multi-Branch Data Isolation Standards, and Automatic System Audit Trail Logging.
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer group rounded-xl border border-slate-100 bg-slate-50/50 p-3 hover:border-indigo-200 hover:bg-indigo-50/30 transition dark:border-slate-800/60 dark:bg-slate-800/30 dark:hover:border-indigo-900 dark:hover:bg-indigo-950/20">
                <input
                  type="checkbox"
                  checked={agreedAuth}
                  onChange={(e) => setAgreedAuth(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800"
                />
                <span className="text-xs text-slate-700 dark:text-slate-300">
                  <strong>Rule 4 • Executive Authority & Root Provisioning:</strong> I affirm that I possess executive corporate authority to register this company and provision the Root Super Admin credentials for organizational governance.
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Unified Step Navigation Footer */}
        <div className="sticky bottom-4 z-20 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handlePrevStep}
                className="flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <ChevronLeft size={16} />
                <span>Previous: {REGISTRATION_STEPS[currentStep - 2].shortTitle}</span>
              </button>
            ) : onBackToLogin ? (
              <button
                type="button"
                onClick={onBackToLogin}
                className="flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <ArrowLeft size={15} />
                <span>Back to Sign In</span>
              </button>
            ) : (
              <div className="text-xs text-slate-400 hidden sm:block">Step 1 of 6</div>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span>Step {currentStep} of 6</span>
            <span>•</span>
            <span className="text-indigo-600 dark:text-indigo-400">{REGISTRATION_STEPS[currentStep - 1].title}</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {currentStep < 6 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-700 active:scale-95"
              >
                <span>Continue to Step {currentStep + 1}: {REGISTRATION_STEPS[currentStep].shortTitle}</span>
                <ChevronRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (!agreedRules || !agreedStatutory || !agreedTerms || !agreedAuth) {
                    toast.error("Please accept all 4 agreement checkboxes before confirming registration.");
                    return;
                  }
                  setShowConfirmModal(true);
                }}
                disabled={isSubmitting || !agreedRules || !agreedStatutory || !agreedTerms || !agreedAuth}
                className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 px-7 py-3 text-xs font-bold text-white shadow-xl shadow-indigo-600/30 transition hover:opacity-95 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Incorporating & Generating PDF...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={16} />
                    <span>Confirm & Register Company (Final Step)</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Confirmation Modal: "Are you sure want to register?" */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" />
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <ShieldCheck size={26} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Confirm Enterprise Registration
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Final executive verification before provisioning
                </p>
              </div>
            </div>

            <div className="my-5 space-y-3">
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 dark:border-indigo-950 dark:bg-indigo-950/30">
                <p className="text-xs font-semibold text-indigo-900 dark:text-indigo-200">
                  Are you sure you want to register <strong>{formValues.companyName || "this company"}</strong>?
                </p>
                <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                  This action officially creates the enterprise tenant, provisions the Root Super Admin credentials, initializes {formValues.branches?.length || 1} multi-location branch(es), and compiles the official 5-page Welcome Onboarding Dossier PDF.
                </p>
              </div>

              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
                <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500">Business Sector:</span>
                  <span className="font-semibold text-right">{selectedSector}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500">Specialized Category:</span>
                  <span className="font-semibold text-right">{selectedCategory}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500">Corporate GSTIN:</span>
                  <span className="font-mono font-semibold">{formValues.gstNumber}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500">Managing Director:</span>
                  <span className="font-semibold">{formValues.directorName}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200/60 dark:border-slate-800">
                  <span className="text-slate-500">Corporate Branches:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formValues.branches?.length} Location(s)</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Facility Photos:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{companyImages.length} Verified Photos</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={isSubmitting}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                No, Review Again
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowConfirmModal(false);
                  handleSubmit(onSubmit)();
                }}
                disabled={isSubmitting}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Incorporating...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={15} />
                    <span>Yes, Confirm & Register Now!</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post-Registration Credentials & PDF Modal */}
      {registeredData && (
        <CredentialsModal
          isOpen={!!registeredData}
          onClose={() => setRegisteredData(null)}
          company={registeredData.company}
          credentials={registeredData.credentials}
        />
      )}
    </div>
  );
}
