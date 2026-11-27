"use client";

import React, { useState } from "react";
import { Employee } from "@/types/employee";
import { CompanyProfile } from "@/types/company";
import { UserAvatar } from "@/components/common/UserAvatar";
import { IdCardTemplateId } from "@/types/idCardTemplate";
import { useIdCardTemplate } from "@/lib/idCardTemplateManager";
import { companyService } from "@/services/company.service";
import {
  RotateCw,
  Download,
  Building2,
  HeartPulse,
  ShieldCheck,
  ExternalLink,
  Sparkles,
} from "lucide-react";

interface IdCardBadgeProps {
  employee: Employee;
  company?: CompanyProfile | null;
  template?: IdCardTemplateId;
  mode?: "flip" | "side-by-side";
  onInspect?: () => void;
  onDownloadSingle?: () => void;
  className?: string;
}

// Helper: Barcode Strip
function BarcodeStrip({
  count = 24,
  height = 18,
  colorClass = "bg-slate-800",
}: {
  count?: number;
  height?: number;
  colorClass?: string;
}) {
  const bars = [4, 2, 6, 1, 5, 2, 4, 1, 6, 3, 2, 5, 1, 4, 2, 6, 3, 1, 5, 2, 4, 1, 5, 3];
  return (
    <div
      className="flex items-center justify-center gap-0.5 overflow-hidden px-4 opacity-85"
      style={{ height: `${height}px` }}
    >
      {bars.slice(0, count).map((h, i) => (
        <div
          key={i}
          className={`w-1 ${colorClass}`}
          style={{ height: `${(h / 6) * height}px` }}
        />
      ))}
    </div>
  );
}

export function IdCardBadge({
  employee,
  company,
  template,
  mode = "flip",
  onInspect,
  onDownloadSingle,
  className = "",
}: IdCardBadgeProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const { currentTemplate } = useIdCardTemplate();

  const activeTemplate: IdCardTemplateId = template || currentTemplate || "cyber_dark";

  const isHospitalEmployee =
    employee.companyId === "comp-hospital-01" ||
    employee.companyId === "comp-hosp-01" ||
    employee.id?.includes("hosp") ||
    (employee.employeeId || "").toLowerCase().includes("hosp") ||
    employee.companyName?.toLowerCase().includes("hospital") ||
    employee.email?.toLowerCase().includes("hospital") ||
    employee.email?.toLowerCase().includes("dynamitehospital") ||
    employee.branchCompanyId === "CMP-HOSP-001" ||
    (company?.companyName || "").toLowerCase().includes("hospital") ||
    companyService.isCurrentSessionHospital();

  const companyName = isHospitalEmployee
    ? "Dynamite Metropolitan Super-Specialty Hospital"
    : (company?.companyName || employee.companyName || "Wear Dynamite Technologies");

  const companyAddress = isHospitalEmployee
    ? "Plot 42, Health City Expressway, Sector 18, New Delhi, Delhi 110001"
    : (company?.address || "Embassy TechVillage, Outer Ring Road, Bellandur, Bengaluru, Karnataka 560103");
  const bloodGroup = employee.bloodGroup || "O+";
  const employeeAddress = employee.address
    ? [employee.address.street, employee.address.city, employee.address.state, employee.address.postalCode]
        .filter(Boolean)
        .join(", ")
    : "42 High Street, Sector 4, Bangalore 560001";
  const emergencyPhone = employee.emergencyContact?.phone || employee.phone || "+91 98765 43210";
  const emergencyName = employee.emergencyContact?.name || "Primary Contact";
  const employeeName = employee.name || `${employee.firstName} ${employee.lastName}`;
  const deptName =
    typeof employee.department === "string"
      ? employee.department
      : (employee.department as { name?: string })?.name || "Operations";

  // =========================================================================
  // TEMPLATE 1: GEOMETRIC BLUE (Inspired by Samira Hadid card in 4th image)
  // Diagonal angled geometric header, circular avatar, bold blue name pill
  // =========================================================================
  const renderGeometricBlueFront = () => (
    <div className="relative flex h-[380px] w-[240px] flex-col overflow-hidden rounded-2xl border border-cyan-200/90 bg-white text-slate-900 shadow-xl transition-all">
      {/* Angled Geometric Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 pt-3.5 pb-10 px-3 text-center shadow">
        {/* Cyan Angled Wedge */}
        <div
          className="absolute -bottom-6 -right-6 h-16 w-32 bg-cyan-400 rotate-12 opacity-80"
          style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%)" }}
        />
        <div
          className="absolute -bottom-5 -left-6 h-12 w-28 bg-blue-500 -rotate-6 opacity-70"
          style={{ clipPath: "polygon(0 0, 100% 100%, 0 100%)" }}
        />

        <div className="relative z-10 flex flex-col items-center justify-center">
          <div className="flex items-center gap-1.5">
            <div className="flex h-5 w-5 items-center justify-center rounded bg-white text-[9px] font-black text-blue-700 shadow-sm">
              WD
            </div>
            {/* FULL COMPANY NAME - NO TRUNCATION */}
            <span className="text-[10px] font-black uppercase tracking-tight text-white leading-tight text-center break-words max-w-[190px]">
              {companyName}
            </span>
          </div>
          <span className="mt-0.5 text-[7.5px] font-bold uppercase tracking-widest text-cyan-200">
            Corporate Identity Card
          </span>
        </div>
      </div>

      {/* CIRCULAR Avatar with Cyan & White Double Ring */}
      <div className="relative -mt-7 flex justify-center z-10">
        <div className="rounded-full p-1 bg-white shadow-xl ring-2 ring-cyan-500">
          <UserAvatar
            name={employeeName}
            src={employee.avatar}
            size="2xl"
            shape="circle"
            className="h-16 w-16 rounded-full text-2xl font-black shadow-inner"
          />
        </div>
      </div>

      {/* Body: Blue Name Pill & Samira Hadid Style Typography */}
      <div className="flex flex-1 flex-col items-center px-3 pt-1 text-center">
        {/* Bold Blue Name Banner Pill */}
        <div className="mt-1 inline-flex items-center justify-center rounded-lg bg-blue-600 px-3.5 py-1 text-white shadow-sm max-w-[210px]">
          <span className="text-xs font-black uppercase tracking-wide truncate">
            {employeeName}
          </span>
        </div>

        <p className="mt-1 text-[9.5px] font-bold uppercase tracking-wider text-slate-500 italic">
          {employee.designation || "Staff Member"}
        </p>

        {/* Department Badge */}
        <div className="mt-1 inline-flex items-center gap-1 rounded-full border border-cyan-200 bg-cyan-50/80 px-2.5 py-0.5 text-[8.5px] font-bold text-cyan-800">
          <Building2 size={9} className="text-cyan-600" />
          <span className="truncate max-w-[150px]">{deptName}</span>
        </div>

        {/* Credentials Box */}
        <div className="mt-2 w-full rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50/70 to-cyan-50/40 p-2 text-left">
          <div className="flex items-center justify-between text-[9px]">
            <span className="font-bold text-blue-600">Employee ID:</span>
            <span className="font-mono font-bold text-slate-900">{employee.employeeId || "EMP-XXXX"}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[9px]">
            <span className="font-bold text-blue-600">Mobile:</span>
            <span className="font-semibold text-slate-700 truncate max-w-[130px]">{employee.phone || "+91 98765 43210"}</span>
          </div>
        </div>

        {/* Barcode Strip */}
        <div className="mt-auto mb-2 w-full pt-1">
          <BarcodeStrip colorClass="bg-blue-950" />
          <p className="mt-0.5 font-mono text-[7px] font-bold text-blue-600">
            ID: {employee.employeeId || "EMP"} • AUTH-VALID
          </p>
        </div>
      </div>
    </div>
  );

  const renderGeometricBlueBack = () => (
    <div className="relative flex h-[380px] w-[240px] flex-col overflow-hidden rounded-2xl border border-cyan-200/90 bg-white p-3 text-slate-900 shadow-xl transition-all">
      {/* Diagonal Header Cut */}
      <div className="-mx-3 -mt-3 mb-2 h-7 bg-gradient-to-r from-blue-700 via-indigo-600 to-cyan-500 shadow-inner" />

      {/* Blood Group */}
      <div className="mt-1 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-rose-800">
        <div className="flex items-center gap-1.5">
          <HeartPulse size={13} className="text-rose-600 animate-pulse" />
          <span className="text-[9.5px] font-bold uppercase tracking-wider text-rose-700">Blood Group</span>
        </div>
        <span className="rounded-lg bg-rose-600 px-2 py-0.5 text-xs font-black text-white shadow-sm">
          {bloodGroup}
        </span>
      </div>

      {/* Emergency Contact */}
      <div className="mt-2 rounded-xl border border-blue-100 bg-blue-50/70 p-2 text-left">
        <span className="text-[8.5px] font-bold uppercase text-blue-700">Emergency Contact</span>
        <p className="text-[9.5px] font-bold text-slate-900 mt-0.5">{emergencyPhone}</p>
        <p className="text-[8px] text-blue-600">Relation: {emergencyName}</p>
      </div>

      {/* Residential Address */}
      <div className="mt-2 rounded-xl border border-blue-100 bg-blue-50/70 p-2 text-left">
        <span className="text-[8.5px] font-bold uppercase text-blue-700">Residential Address</span>
        <p className="text-[8.5px] leading-tight text-slate-700 mt-0.5 line-clamp-2">{employeeAddress}</p>
      </div>

      {/* Corporate HQ */}
      <div className="mt-2 text-left px-1">
        <span className="text-[8px] font-black uppercase text-blue-800 tracking-wider">
          {companyName}
        </span>
        <p className="text-[7.5px] leading-tight text-slate-600 line-clamp-2">{companyAddress}</p>
      </div>

      {/* Disclaimer */}
      <div className="mt-auto border-t border-blue-100 pt-1.5 text-[7px] text-slate-500 flex items-center justify-between">
        <span className="flex items-center gap-1 text-cyan-600 font-bold">
          <ShieldCheck size={9} /> Verified ID
        </span>
        <div className="text-right">
          <div className="w-16 border-t border-blue-300" />
          <span className="text-[6.5px] text-blue-600">Auth Signature</span>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // TEMPLATE 2: MINIMAL PEARL (Inspired by Morgan Maxwell card in 4th image)
  // Clean studio white, curved navy arch, square avatar, amber role pill, list
  // =========================================================================
  const renderMinimalPearlFront = () => (
    <div className="relative flex h-[380px] w-[240px] flex-col overflow-hidden rounded-2xl border border-slate-300 bg-[#FAFAFA] text-slate-900 shadow-xl transition-all">
      {/* Curved Navy Top Arch with Amber Logo */}
      <div className="relative bg-slate-900 pt-3.5 pb-3 px-3 text-center rounded-b-3xl shadow-sm">
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5">
            <div className="flex h-5 w-5 items-center justify-center rounded-md bg-amber-400 text-[10px] font-black text-slate-950 shadow-sm">
              WD
            </div>
            {/* FULL COMPANY NAME */}
            <span className="text-[10.5px] font-black uppercase tracking-tight text-white leading-tight text-center break-words max-w-[190px]">
              {companyName}
            </span>
          </div>
          <span className="mt-0.5 text-[7px] font-bold uppercase tracking-widest text-amber-300">
            Official Identity
          </span>
        </div>
      </div>

      {/* SQUARE Avatar with Soft Shadow (Morgan Maxwell Style) */}
      <div className="mt-2.5 flex justify-center">
        <div className="rounded-2xl p-1 bg-white shadow-md border border-slate-200/90">
          <UserAvatar
            name={employeeName}
            src={employee.avatar}
            size="2xl"
            shape="rounded"
            className="h-16 w-16 rounded-xl text-2xl font-black shadow-inner"
          />
        </div>
      </div>

      {/* Name & Yellow/Amber Pill Badge (Morgan Maxwell Style) */}
      <div className="flex flex-1 flex-col items-center px-3 pt-1.5 text-center">
        <h4 className="text-sm font-black text-slate-900 tracking-tight truncate max-w-[210px]">
          {employeeName}
        </h4>

        {/* Distinct Yellow/Amber Rounded Role Pill */}
        <div className="mt-1 inline-flex items-center rounded-full bg-amber-400 px-3.5 py-0.5 text-[8.5px] font-black uppercase text-slate-950 shadow-xs">
          {employee.designation || "Staff Member"}
        </div>

        {/* Morgan Maxwell Style Itemized Credentials */}
        <div className="mt-2.5 w-full space-y-1.5 rounded-xl border border-slate-200/80 bg-white p-2.5 text-[8.5px] shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-400">ID No:</span>
            <span className="font-mono font-bold text-slate-900">{employee.employeeId || "EMP-XXXX"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-400">Phone:</span>
            <span className="font-semibold text-slate-700 truncate max-w-[130px]">{employee.phone || "+91 98765 43210"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-400">Dept:</span>
            <span className="font-semibold text-slate-700 truncate max-w-[130px]">{deptName}</span>
          </div>
        </div>

        {/* Centered Minimal Barcode */}
        <div className="mt-auto mb-2 w-full pt-1">
          <BarcodeStrip colorClass="bg-slate-900" />
          <p className="mt-0.5 font-mono text-[7px] text-slate-400 font-semibold">
            {employee.employeeId || "EMP-001"}
          </p>
        </div>
      </div>
    </div>
  );

  const renderMinimalPearlBack = () => (
    <div className="relative flex h-[380px] w-[240px] flex-col overflow-hidden rounded-2xl border border-slate-300 bg-[#FAFAFA] p-3 text-slate-900 shadow-xl transition-all">
      <div className="-mx-3 -mt-3 mb-2 h-5 bg-slate-900 shadow-inner" />

      {/* Blood Group */}
      <div className="mt-1 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-2xs">
        <span className="text-[9px] font-bold uppercase text-slate-600">Blood Group</span>
        <span className="rounded-lg bg-rose-600 px-2 py-0.5 text-xs font-black text-white shadow-xs">
          {bloodGroup}
        </span>
      </div>

      {/* Emergency Contact */}
      <div className="mt-2 rounded-xl border border-slate-200 bg-white p-2 text-left shadow-2xs">
        <span className="text-[8px] font-bold uppercase text-slate-400">Emergency Contact</span>
        <p className="text-[9.5px] font-bold text-slate-900 mt-0.5">{emergencyPhone}</p>
        <p className="text-[7.5px] text-slate-500">Contact: {emergencyName}</p>
      </div>

      {/* Residential Address */}
      <div className="mt-2 rounded-xl border border-slate-200 bg-white p-2 text-left shadow-2xs">
        <span className="text-[8px] font-bold uppercase text-slate-400">Employee Address</span>
        <p className="text-[8px] leading-tight text-slate-600 mt-0.5 line-clamp-2">{employeeAddress}</p>
      </div>

      {/* Corporate HQ */}
      <div className="mt-2 text-left px-1">
        <span className="text-[8px] font-black uppercase text-slate-900 tracking-wider">
          {companyName}
        </span>
        <p className="text-[7.5px] leading-tight text-slate-500 line-clamp-2">{companyAddress}</p>
      </div>

      {/* Disclaimer */}
      <div className="mt-auto border-t border-slate-200 pt-1.5 text-[7px] text-slate-400 flex items-center justify-between">
        <span className="font-bold text-slate-700">Official Badge</span>
        <div className="text-right">
          <div className="w-16 border-t border-slate-300" />
          <span className="text-[6.5px]">Authorized</span>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // TEMPLATE 3: EMERALD BIOTECH (Inspired by Olivia Wilson card in 4th image)
  // Half-card portrait avatar, all-caps white sans, mint green title, lime barcode
  // =========================================================================
  const renderEmeraldModernFront = () => (
    <div className="relative flex h-[380px] w-[240px] flex-col overflow-hidden rounded-2xl border border-emerald-600/50 bg-[#022C22] text-slate-100 shadow-2xl transition-all">
      {/* Top Banner with Eco/Bio Logo */}
      <div className="pt-3 pb-2 px-3 text-center">
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5">
            <div className="flex h-4 w-4 items-center justify-center rounded bg-emerald-500 text-[8px] font-black text-slate-950 shadow-sm">
              WD
            </div>
            {/* FULL COMPANY NAME */}
            <span className="text-[10px] font-black uppercase tracking-tight text-emerald-100 leading-tight text-center break-words max-w-[190px]">
              {companyName}
            </span>
          </div>
        </div>
      </div>

      {/* Large Hero Portrait Avatar (Olivia Wilson Style) */}
      <div className="relative flex justify-center mt-1">
        <div className="rounded-2xl p-1 bg-gradient-to-b from-emerald-500/40 to-teal-500/10 shadow-2xl border border-emerald-500/50">
          <UserAvatar
            name={employeeName}
            src={employee.avatar}
            size="2xl"
            shape="rounded"
            className="h-20 w-20 rounded-xl text-3xl font-black shadow-inner"
          />
        </div>
      </div>

      {/* Olivia Wilson Style Typography: Bold White Caps + Neon Mint Title */}
      <div className="flex flex-1 flex-col items-center px-3 pt-2 text-center">
        <h4 className="text-sm font-black uppercase tracking-wider text-white truncate max-w-[210px]">
          {employeeName}
        </h4>

        <p className="mt-0.5 text-[9.5px] font-extrabold uppercase tracking-widest text-emerald-400">
          {employee.designation || "Project Manager"}
        </p>

        {/* Dual Neon Badge Chips */}
        <div className="mt-2.5 flex items-center justify-center gap-1.5 w-full">
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/80 px-2 py-1 text-[8px] font-bold text-emerald-200">
            ID: <span className="text-white font-mono">{employee.employeeId || "EMP-001"}</span>
          </div>
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/80 px-2 py-1 text-[8px] font-bold text-emerald-200 truncate max-w-[120px]">
            {deptName}
          </div>
        </div>

        {/* Lime/Mint Neon Barcode Banner Strip */}
        <div className="mt-auto mb-2 w-full rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 p-1.5 text-slate-950 shadow-md">
          <BarcodeStrip colorClass="bg-slate-950" height={16} />
          <p className="mt-0.5 font-mono text-[7px] font-black tracking-widest text-slate-950 uppercase text-center">
            * {employee.employeeId || "EMP"} • BIOTECH-VERIFIED *
          </p>
        </div>
      </div>
    </div>
  );

  const renderEmeraldModernBack = () => (
    <div className="relative flex h-[380px] w-[240px] flex-col overflow-hidden rounded-2xl border border-emerald-600/50 bg-[#022C22] p-3 text-slate-100 shadow-2xl transition-all">
      <div className="-mx-3 -mt-3 mb-2 h-5 bg-emerald-950 shadow-inner" />

      {/* Blood Group */}
      <div className="mt-1 flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-950/60 px-3 py-1.5">
        <div className="flex items-center gap-1.5 text-emerald-300">
          <HeartPulse size={13} className="text-emerald-400 animate-pulse" />
          <span className="text-[9px] font-bold uppercase tracking-wider">Blood Type</span>
        </div>
        <span className="rounded-lg bg-emerald-500 px-2 py-0.5 text-xs font-black text-slate-950 shadow-sm">
          {bloodGroup}
        </span>
      </div>

      {/* Emergency Contact */}
      <div className="mt-2 rounded-xl border border-emerald-500/30 bg-emerald-950/60 p-2 text-left">
        <span className="text-[8px] font-bold uppercase text-emerald-400">Emergency Protocol</span>
        <p className="text-[9.5px] font-bold text-white mt-0.5">{emergencyPhone}</p>
        <p className="text-[7.5px] text-emerald-300">Relation: {emergencyName}</p>
      </div>

      {/* Residential Address */}
      <div className="mt-2 rounded-xl border border-emerald-500/30 bg-emerald-950/60 p-2 text-left">
        <span className="text-[8px] font-bold uppercase text-emerald-400">Residential Address</span>
        <p className="text-[8px] leading-tight text-emerald-100 mt-0.5 line-clamp-2">{employeeAddress}</p>
      </div>

      {/* Corporate HQ */}
      <div className="mt-2 text-left px-1">
        <span className="text-[8px] font-black uppercase text-emerald-300 tracking-wider">
          {companyName}
        </span>
        <p className="text-[7.5px] leading-tight text-emerald-400/80 line-clamp-2">{companyAddress}</p>
      </div>

      {/* Disclaimer */}
      <div className="mt-auto border-t border-emerald-900 pt-1.5 text-[7px] text-emerald-400/70 flex items-center justify-between">
        <span className="flex items-center gap-1 text-emerald-400 font-bold">
          <ShieldCheck size={9} /> Bio-Secured
        </span>
        <div className="text-right">
          <div className="w-16 border-t border-emerald-500/50" />
          <span className="text-[6.5px] text-emerald-300">Auth Signature</span>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // TEMPLATE 4: CRIMSON WAVE (Inspired by Red Business ID Card in 4th image)
  // Dynamic curved ruby wave header, circular red-ring avatar, red badges
  // =========================================================================
  const renderCrimsonWaveFront = () => (
    <div className="relative flex h-[380px] w-[240px] flex-col overflow-hidden rounded-2xl border border-rose-200 bg-white text-slate-900 shadow-xl transition-all">
      {/* Fluid S-Curve Ruby Wave Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-rose-700 via-red-600 to-rose-800 pt-3.5 pb-9 px-3 text-center shadow">
        {/* Curved Wave Bottom SVG */}
        <div className="absolute -bottom-1 inset-x-0">
          <svg viewBox="0 0 240 24" fill="none" className="w-full h-6 text-white preserve-3d">
            <path
              d="M0 24C60 8 180 32 240 12V24H0Z"
              fill="currentColor"
            />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center">
          <div className="flex items-center gap-1.5">
            <div className="flex h-5 w-5 items-center justify-center rounded-md bg-white text-[9px] font-black text-rose-700 shadow-sm">
              WD
            </div>
            {/* FULL COMPANY NAME */}
            <span className="text-[10px] font-black uppercase tracking-tight text-white leading-tight text-center break-words max-w-[190px]">
              {companyName}
            </span>
          </div>
          <span className="mt-0.5 text-[7px] font-bold uppercase tracking-wider text-rose-200">
            Corporate Pass
          </span>
        </div>
      </div>

      {/* CIRCULAR Avatar with Ruby Ring */}
      <div className="relative -mt-6 flex justify-center z-10">
        <div className="rounded-full p-1 bg-white shadow-xl ring-2 ring-rose-500">
          <UserAvatar
            name={employeeName}
            src={employee.avatar}
            size="2xl"
            shape="circle"
            className="h-16 w-16 rounded-full text-2xl font-black shadow-inner"
          />
        </div>
      </div>

      {/* Demographics & Credentials */}
      <div className="flex flex-1 flex-col items-center px-3 pt-1 text-center">
        <h4 className="text-sm font-black text-slate-900 tracking-tight truncate max-w-[210px]">
          {employeeName}
        </h4>
        <p className="text-[9.5px] font-bold text-rose-600 uppercase tracking-wider">
          {employee.designation || "Staff Member"}
        </p>

        {/* Department Badge */}
        <div className="mt-1 inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[8.5px] font-bold text-rose-800">
          <Building2 size={9} className="text-rose-600" />
          <span className="truncate max-w-[150px]">{deptName}</span>
        </div>

        {/* Credentials Box */}
        <div className="mt-2 w-full rounded-xl border border-rose-100 bg-gradient-to-br from-rose-50/70 to-white p-2 text-left">
          <div className="flex items-center justify-between text-[9px]">
            <span className="font-bold text-rose-600">Employee ID:</span>
            <span className="font-mono font-bold text-slate-900">{employee.employeeId || "EMP-XXXX"}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[9px]">
            <span className="font-bold text-rose-600">Phone:</span>
            <span className="font-semibold text-slate-700 truncate max-w-[130px]">{employee.phone || "+91 98765 43210"}</span>
          </div>
        </div>

        {/* Barcode Strip */}
        <div className="mt-auto mb-2 w-full pt-1">
          <BarcodeStrip colorClass="bg-rose-950" />
          <p className="mt-0.5 font-mono text-[7px] font-bold text-rose-600">
            * {employee.employeeId || "EMP"} • ENTERPRISE PASS *
          </p>
        </div>
      </div>
    </div>
  );

  const renderCrimsonWaveBack = () => (
    <div className="relative flex h-[380px] w-[240px] flex-col overflow-hidden rounded-2xl border border-rose-200 bg-white p-3 text-slate-900 shadow-xl transition-all">
      <div className="-mx-3 -mt-3 mb-2 h-6 bg-gradient-to-r from-rose-700 to-red-600 shadow-inner" />

      {/* Blood Group */}
      <div className="mt-1 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-rose-800">
        <div className="flex items-center gap-1.5 text-rose-700">
          <HeartPulse size={13} className="text-rose-600 animate-pulse" />
          <span className="text-[9px] font-bold uppercase tracking-wider">Blood Group</span>
        </div>
        <span className="rounded-lg bg-rose-600 px-2 py-0.5 text-xs font-black text-white shadow-sm">
          {bloodGroup}
        </span>
      </div>

      {/* Emergency Contact */}
      <div className="mt-2 rounded-xl border border-rose-100 bg-rose-50/70 p-2 text-left">
        <span className="text-[8px] font-bold uppercase text-rose-700">Emergency Contact</span>
        <p className="text-[9.5px] font-bold text-slate-900 mt-0.5">{emergencyPhone}</p>
        <p className="text-[7.5px] text-rose-600">Relation: {emergencyName}</p>
      </div>

      {/* Residential Address */}
      <div className="mt-2 rounded-xl border border-rose-100 bg-rose-50/70 p-2 text-left">
        <span className="text-[8px] font-bold uppercase text-rose-700">Residential Address</span>
        <p className="text-[8px] leading-tight text-slate-700 mt-0.5 line-clamp-2">{employeeAddress}</p>
      </div>

      {/* Corporate HQ */}
      <div className="mt-2 text-left px-1">
        <span className="text-[8px] font-black uppercase text-rose-800 tracking-wider">
          {companyName}
        </span>
        <p className="text-[7.5px] leading-tight text-slate-600 line-clamp-2">{companyAddress}</p>
      </div>

      {/* Disclaimer */}
      <div className="mt-auto border-t border-rose-100 pt-1.5 text-[7px] text-slate-500 flex items-center justify-between">
        <span className="flex items-center gap-1 text-rose-600 font-bold">
          <ShieldCheck size={9} /> Verified Pass
        </span>
        <div className="text-right">
          <div className="w-16 border-t border-rose-300" />
          <span className="text-[6.5px] text-rose-600">Auth Signature</span>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // TEMPLATE 5: CYBER DARK (Dark Titanium Executive)
  // Obsidian base, HUD corner brackets, amber gold accent bar, squircle avatar
  // =========================================================================
  const renderCyberDarkFront = () => (
    <div className="relative flex h-[380px] w-[240px] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1120] text-slate-100 shadow-2xl transition-all">
      {/* HUD Corner Accents */}
      <div className="absolute top-2 left-2 h-3 w-3 border-t-2 border-l-2 border-amber-400/80 z-20 pointer-events-none" />
      <div className="absolute bottom-2 right-2 h-3 w-3 border-b-2 border-r-2 border-amber-400/80 z-20 pointer-events-none" />

      {/* Header Banner with Gold Accent Bar */}
      <div className="relative flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 pt-3.5 pb-8 px-3 text-center">
        <div className="flex items-center gap-1.5">
          <div className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-tr from-amber-400 to-amber-600 text-[10px] font-black text-slate-950 shadow">
            WD
          </div>
          {/* FULL COMPANY NAME */}
          <span className="text-[10px] font-black uppercase tracking-tight text-white leading-tight text-center break-words max-w-[190px]">
            {companyName}
          </span>
        </div>
        <span className="mt-0.5 text-[7.5px] font-semibold uppercase tracking-wider text-indigo-300">
          Executive Identity Badge
        </span>
        <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400" />
      </div>

      {/* SQUIRCLE Avatar with Amber Glow Ring */}
      <div className="relative -mt-7 flex justify-center z-10">
        <div className="rounded-2xl p-0.5 shadow-2xl ring-2 ring-amber-400/80 shadow-amber-500/20">
          <UserAvatar
            name={employeeName}
            src={employee.avatar}
            size="2xl"
            shape="rounded"
            className="h-16 w-16 rounded-2xl text-2xl font-black shadow-inner"
          />
        </div>
      </div>

      {/* Demographics & HUD Details */}
      <div className="flex flex-1 flex-col items-center px-3 pt-1 text-center">
        <h4 className="text-sm font-bold tracking-tight text-white truncate max-w-[210px]">
          {employeeName}
        </h4>
        <p className="text-[9.5px] font-semibold text-indigo-400 truncate max-w-[210px]">
          {employee.designation || "Executive Staff"}
        </p>

        {/* Department Badge */}
        <div className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[8.5px] font-semibold text-slate-300">
          <Building2 size={9} className="text-indigo-400" />
          <span className="truncate max-w-[150px]">{deptName}</span>
        </div>

        {/* Credentials Box */}
        <div className="mt-2.5 w-full rounded-xl border border-slate-700/80 bg-slate-800/80 p-2 text-left">
          <div className="flex items-center justify-between text-[9px]">
            <span className="font-semibold text-slate-400">Employee ID:</span>
            <span className="font-mono font-bold text-white">{employee.employeeId || "EMP-XXXX"}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[9px]">
            <span className="font-semibold text-slate-400">Mobile:</span>
            <span className="font-semibold text-slate-200 truncate max-w-[130px]">{employee.phone || "+91 98765 43210"}</span>
          </div>
        </div>

        {/* Digital Barcode Strip */}
        <div className="mt-auto mb-2 w-full pt-1">
          <BarcodeStrip colorClass="bg-slate-200" />
          <p className="mt-0.5 font-mono text-[7px] text-slate-400">
            * {employee.employeeId || "EMP"} • SEC-AUTH // ENCRYPTED *
          </p>
        </div>
      </div>
    </div>
  );

  const renderCyberDarkBack = () => (
    <div className="relative flex h-[380px] w-[240px] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#0B1120] p-3 text-slate-100 shadow-2xl transition-all">
      <div className="-mx-3 -mt-3 mb-2 h-6 bg-black shadow-inner" />

      {/* Blood Group */}
      <div className="mt-1 flex items-center justify-between rounded-xl border border-rose-800/60 bg-rose-950/40 px-3 py-1.5 text-rose-300">
        <div className="flex items-center gap-1.5">
          <HeartPulse size={13} className="text-rose-400 animate-pulse" />
          <span className="text-[9px] font-bold uppercase tracking-wider">Blood Group</span>
        </div>
        <span className="rounded-lg bg-rose-600 px-2 py-0.5 text-xs font-black text-white">
          {bloodGroup}
        </span>
      </div>

      {/* Emergency Contact */}
      <div className="mt-2 rounded-xl border border-slate-700/80 bg-slate-800/80 p-2 text-left">
        <span className="text-[8px] font-bold uppercase text-slate-400">Emergency Contact</span>
        <p className="text-[9.5px] font-bold text-white mt-0.5">{emergencyPhone}</p>
        <p className="text-[7.5px] text-slate-400">Relation: {emergencyName}</p>
      </div>

      {/* Residential Address */}
      <div className="mt-2 rounded-xl border border-slate-700/80 bg-slate-800/80 p-2 text-left">
        <span className="text-[8px] font-bold uppercase text-slate-400">Residential Address</span>
        <p className="text-[8px] leading-tight text-slate-300 mt-0.5 line-clamp-2">{employeeAddress}</p>
      </div>

      {/* Corporate HQ */}
      <div className="mt-2 text-left px-1">
        <span className="text-[8px] font-black uppercase text-slate-400 tracking-wider">
          {companyName}
        </span>
        <p className="text-[7.5px] leading-tight text-slate-500 line-clamp-2">{companyAddress}</p>
      </div>

      {/* Disclaimer */}
      <div className="mt-auto border-t border-slate-800 pt-1.5 text-[7px] text-slate-500 flex items-center justify-between">
        <span className="flex items-center gap-1 text-emerald-400 font-semibold">
          <ShieldCheck size={9} /> Verified ID
        </span>
        <div className="text-right">
          <div className="w-16 border-t border-slate-600" />
          <span className="text-[6.5px] text-slate-400">Auth Signature</span>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // TEMPLATE 6: ROYAL PRESTIGE (Luxury Prestige)
  // Midnight indigo base, ornate double gold border, gold typography & crown badge
  // =========================================================================
  const renderRoyalIndigoFront = () => (
    <div className="relative flex h-[380px] w-[240px] flex-col overflow-hidden rounded-2xl border-2 border-amber-400/80 bg-[#1E1B4B] text-slate-100 shadow-2xl transition-all p-0.5">
      {/* Inner Gold Filigree Line */}
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-amber-400/40 bg-[#1E1B4B]">
        {/* Regal Arched Header */}
        <div className="relative flex flex-col items-center justify-center bg-gradient-to-br from-indigo-950 via-purple-950 to-indigo-900 pt-3.5 pb-8 px-3 text-center">
          <div className="flex items-center gap-1.5">
            <div className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-tr from-amber-400 to-yellow-300 text-[10px] font-black text-indigo-950 shadow">
              WD
            </div>
            {/* FULL COMPANY NAME */}
            <span className="text-[10px] font-black uppercase tracking-tight text-amber-200 leading-tight text-center break-words max-w-[190px]">
              {companyName}
            </span>
          </div>
          <span className="mt-0.5 text-[7px] font-bold uppercase tracking-widest text-amber-300">
            Prestige Executive Pass
          </span>
          <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-400" />
        </div>

        {/* Oval Avatar with Metallic Gold Ring */}
        <div className="relative -mt-7 flex justify-center z-10">
          <div className="rounded-full p-1 bg-indigo-950 shadow-2xl ring-2 ring-amber-400 shadow-amber-400/30">
            <UserAvatar
              name={employeeName}
              src={employee.avatar}
              size="2xl"
              shape="circle"
              className="h-16 w-16 rounded-full text-2xl font-black shadow-inner"
            />
          </div>
        </div>

        {/* Demographics & Gold Badges */}
        <div className="flex flex-1 flex-col items-center px-3 pt-1 text-center">
          <h4 className="text-sm font-black text-amber-100 tracking-tight truncate max-w-[210px]">
            {employeeName}
          </h4>
          <p className="text-[9.5px] font-bold text-amber-300 uppercase tracking-wider">
            {employee.designation || "Senior Executive"}
          </p>

          {/* Department Badge */}
          <div className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-amber-400/50 bg-indigo-950/90 px-2.5 py-0.5 text-[8.5px] font-bold text-amber-200">
            <Sparkles size={8} className="text-amber-400" />
            <span className="truncate max-w-[150px]">{deptName}</span>
          </div>

          {/* Gold Credentials Box */}
          <div className="mt-2 w-full rounded-xl border border-amber-400/40 bg-indigo-950/80 p-2 text-left">
            <div className="flex items-center justify-between text-[9px]">
              <span className="font-semibold text-amber-300/80">Employee ID:</span>
              <span className="font-mono font-bold text-white">{employee.employeeId || "EMP-XXXX"}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-[9px]">
              <span className="font-semibold text-amber-300/80">Phone:</span>
              <span className="font-semibold text-amber-100 truncate max-w-[130px]">{employee.phone || "+91 98765 43210"}</span>
            </div>
          </div>

          {/* Gold Barcode Strip */}
          <div className="mt-auto mb-2 w-full pt-1">
            <BarcodeStrip colorClass="bg-amber-400" />
            <p className="mt-0.5 font-mono text-[7px] text-amber-300/80 font-bold">
              * {employee.employeeId || "EMP"} • ROYAL-PRESTIGE *
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderRoyalIndigoBack = () => (
    <div className="relative flex h-[380px] w-[240px] flex-col overflow-hidden rounded-2xl border-2 border-amber-400/80 bg-[#1E1B4B] p-0.5 text-slate-100 shadow-2xl transition-all">
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-amber-400/40 bg-[#1E1B4B] p-3">
        <div className="-mx-3 -mt-3 mb-2 h-6 bg-[#0F0B29] shadow-inner" />

        {/* Blood Group */}
        <div className="mt-1 flex items-center justify-between rounded-xl border border-amber-400/40 bg-rose-950/50 px-3 py-1.5 text-rose-300">
          <div className="flex items-center gap-1.5 text-rose-300">
            <HeartPulse size={13} className="text-amber-400 animate-pulse" />
            <span className="text-[9px] font-bold uppercase tracking-wider">Blood Group</span>
          </div>
          <span className="rounded-lg bg-rose-600 px-2 py-0.5 text-xs font-black text-white shadow-md">
            {bloodGroup}
          </span>
        </div>

        {/* Emergency Contact */}
        <div className="mt-2 rounded-xl border border-amber-400/30 bg-indigo-950/70 p-2 text-left">
          <span className="text-[8px] font-bold uppercase text-amber-300/80">Emergency Contact</span>
          <p className="text-[9.5px] font-bold text-white mt-0.5">{emergencyPhone}</p>
          <p className="text-[7.5px] text-amber-200/70">Relation: {emergencyName}</p>
        </div>

        {/* Residential Address */}
        <div className="mt-2 rounded-xl border border-amber-400/30 bg-indigo-950/70 p-2 text-left">
          <span className="text-[8px] font-bold uppercase text-amber-300/80">Residential Address</span>
          <p className="text-[8px] leading-tight text-amber-100 mt-0.5 line-clamp-2">{employeeAddress}</p>
        </div>

        {/* Corporate HQ */}
        <div className="mt-2 text-left px-1">
          <span className="text-[8px] font-black uppercase text-amber-300 tracking-wider">
            {companyName}
          </span>
          <p className="text-[7.5px] leading-tight text-amber-200/70 line-clamp-2">{companyAddress}</p>
        </div>

        {/* Disclaimer */}
        <div className="mt-auto border-t border-indigo-900 pt-1.5 text-[7px] text-amber-200/60 flex items-center justify-between">
          <span className="flex items-center gap-1 text-amber-400 font-bold">
            <ShieldCheck size={9} /> Authenticated
          </span>
          <div className="text-right">
            <div className="w-16 border-t border-amber-400/50" />
            <span className="text-[6.5px] text-amber-300">Authorized Officer</span>
          </div>
        </div>
      </div>
    </div>
  );

  // Dispatch renderer based on template
  const getFrontCard = () => {
    switch (activeTemplate) {
      case "geometric_blue":
        return renderGeometricBlueFront();
      case "minimal_pearl":
        return renderMinimalPearlFront();
      case "emerald_modern":
        return renderEmeraldModernFront();
      case "crimson_wave":
        return renderCrimsonWaveFront();
      case "royal_indigo":
        return renderRoyalIndigoFront();
      case "cyber_dark":
      default:
        return renderCyberDarkFront();
    }
  };

  const getBackCard = () => {
    switch (activeTemplate) {
      case "geometric_blue":
        return renderGeometricBlueBack();
      case "minimal_pearl":
        return renderMinimalPearlBack();
      case "emerald_modern":
        return renderEmeraldModernBack();
      case "crimson_wave":
        return renderCrimsonWaveBack();
      case "royal_indigo":
        return renderRoyalIndigoBack();
      case "cyber_dark":
      default:
        return renderCyberDarkBack();
    }
  };

  const FrontSide = getFrontCard();
  const BackSide = getBackCard();

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {mode === "side-by-side" ? (
        /* Side by Side Dual View */
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div className="flex flex-col items-center">
            <span className="mb-1 text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
              Front Side
            </span>
            {FrontSide}
          </div>
          <div className="flex flex-col items-center">
            <span className="mb-1 text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
              Back Side
            </span>
            {BackSide}
          </div>
        </div>
      ) : (
        /* Interactive 3D Flip Card View */
        <div className="group relative [perspective:1000px]">
          <div
            className={`relative transition-all duration-500 [transform-style:preserve-3d] ${
              isFlipped ? "[transform:rotateY(180deg)]" : ""
            }`}
          >
            {/* Front Card */}
            <div className="[backface-visibility:hidden]">{FrontSide}</div>

            {/* Back Card */}
            <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
              {BackSide}
            </div>
          </div>
        </div>
      )}

      {/* Card Action Controls */}
      <div className="mt-3 flex items-center gap-2">
        {mode === "flip" && (
          <button
            type="button"
            onClick={() => setIsFlipped(!isFlipped)}
            className="flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-800/80 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition"
          >
            <RotateCw size={12} className={isFlipped ? "rotate-180 transition-transform" : ""} />
            <span>{isFlipped ? "Flip to Front" : "Flip to Back"}</span>
          </button>
        )}

        {onInspect && (
          <button
            type="button"
            onClick={onInspect}
            className="flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-800/80 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition"
            title="Inspect full badge dossier"
          >
            <ExternalLink size={12} />
            <span>Inspect</span>
          </button>
        )}

        {onDownloadSingle && (
          <button
            type="button"
            onClick={onDownloadSingle}
            className="flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm hover:bg-indigo-700 transition"
            title="Download vector PDF"
          >
            <Download size={12} />
            <span>PDF</span>
          </button>
        )}
      </div>
    </div>
  );
}
