"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Laptop,
  IndianRupee,
  Sparkles,
  Shield,
  Cpu,
  MapPin,
  Building2,
  Calendar,
  Layers,
  Wrench,
  Activity,
} from "lucide-react";
import { AssetItem, AssetCategory, AssetCondition, AssetCategoryDef, IndustryType } from "@/types/asset";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { assetService } from "@/services/asset.service";
import { companyService } from "@/services/company.service";
import { CompanyBranch } from "@/types/company";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

interface AssetModalProps {
  isOpen: boolean;
  asset: AssetItem | null;
  onSave: (asset: Partial<AssetItem>) => void;
  onClose: () => void;
  defaultBranchCompanyId?: string;
}

const CONDITION_OPTIONS: SelectOption[] = [
  { value: "New", label: "Brand New / Unopened", colorDot: "#10b981", badge: "A+", badgeColor: "emerald" },
  { value: "Good", label: "Good Working Order", colorDot: "#3b82f6", badge: "A", badgeColor: "blue" },
  { value: "Fair", label: "Fair / Minor Cosmetic Wear", colorDot: "#f59e0b", badge: "B", badgeColor: "amber" },
  { value: "Damaged", label: "Damaged / Hardware Defect", colorDot: "#f43f5e", badge: "Fix", badgeColor: "rose" },
];

const MULTI_INDUSTRY_PRESETS: {
  name: string;
  category: string;
  industry: IndustryType;
  model: string;
  serialNumber: string;
  purchaseCost: string;
  specs: string;
  vendor: string;
  location: string;
  roomOrBay: string;
  calibrationSchedule: string;
  notes: string;
  branchCompanyId: string;
  branchName: string;
}[] = [
  // --- Technology / Corporate IT ---
  {
    name: 'Apple MacBook Pro 16" (M3 Max, 64GB RAM, 1TB SSD)',
    category: "Laptop / Workstation",
    industry: "technology",
    model: "Space Black A2991",
    serialNumber: `C02G9${Math.floor(1000 + Math.random() * 9000)}MD6M`,
    purchaseCost: "349900",
    specs: 'Apple M3 Max 16-Core CPU, 40-Core GPU, 64GB Unified RAM, 1TB NVMe, 16.2" Liquid Retina XDR',
    vendor: "Apple Enterprise Direct",
    location: "Bangalore HQ - IT Vault (Locker A-01)",
    roomOrBay: "Software Engineering Wing - Bay 4",
    calibrationSchedule: "Not Applicable (IT Hardware)",
    notes: "Executive developer workstation with AppleCare+ 3-Year Enterprise Protection.",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
  },
  {
    name: 'Dell UltraSharp 32" 4K USB-C Hub Monitor',
    category: "Monitor & Display",
    industry: "technology",
    model: "U3223QE 4K IPS Black",
    serialNumber: `CN-0K77X-${Math.floor(10000 + Math.random() * 90000)}`,
    purchaseCost: "78500",
    specs: '31.5" IPS Black Panel, 3840x2160 4K, 98% DCI-P3, 90W USB-C Power Delivery, RJ45 Hub',
    vendor: "Dell Commercial Direct",
    location: "Bangalore HQ - IT Vault (Locker B-02)",
    roomOrBay: "UI/UX Experience Design Bay",
    calibrationSchedule: "Annual Colorimeter Calibration (Delta-E < 2)",
    notes: "Factory color-calibrated 4K display for high-fidelity frontend and design.",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
  },
  {
    name: "Dell PowerEdge R760 2U Enterprise Rack Server",
    category: "Laptop / Workstation",
    industry: "technology",
    model: "PowerEdge R760 Dual Xeon",
    serialNumber: `DELL-R760-${Math.floor(1000 + Math.random() * 9000)}`,
    purchaseCost: "780000",
    specs: "Dual Intel Xeon Gold 6430 (64 Cores), 256GB DDR5 ECC RAM, 8x 3.84TB NVMe SSD RAID-10",
    vendor: "Dell EMC Enterprise Solutions",
    location: "Bangalore Data Center - Server Room Rack 03",
    roomOrBay: "DC Server Room Rack 3 - Unit 12-14",
    calibrationSchedule: "Quarterly Thermal, Fan & RAID Integrity Health Check",
    notes: "On-premise high-density virtualization and private Kubernetes cluster node.",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
  },
  {
    name: "YubiKey 5C NFC FIPS Hardware Security Key",
    category: "Security Access Fob",
    industry: "technology",
    model: "5C NFC FIPS 140-2",
    serialNumber: `YK5C-${Math.floor(100000 + Math.random() * 900000)}`,
    purchaseCost: "7500",
    specs: "FIPS 140-2 Level 3 certified cryptographic hardware token, USB-C + NFC, FIDO2 / WebAuthn",
    vendor: "Yubico Commercial Partner",
    location: "Bangalore HQ - IT Vault (Key Safe B-04)",
    roomOrBay: "IT Security Safe Box 2",
    calibrationSchedule: "Not Applicable (Cryptographic Token)",
    notes: "Mandatory zero-trust cryptographic key for production AWS/GCP cloud console access.",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
  },
  {
    name: "Google Pixel 9 Pro Enterprise QA Test Bench Unit",
    category: "Mobile / Test Device",
    industry: "technology",
    model: "Pixel 9 Pro 128GB Obsidian",
    serialNumber: `GOOG-P9P-${Math.floor(10000 + Math.random() * 90000)}`,
    purchaseCost: "109999",
    specs: 'Google Tensor G4, 16GB RAM, 6.3" Super Actua OLED 120Hz, Android 15 Enterprise',
    vendor: "Google Enterprise Commercial",
    location: "Bangalore HQ - Mobile QA Lab",
    roomOrBay: "QA Device Testing Bench Pod 1",
    calibrationSchedule: "Quarterly Battery Health & OS Baseline Audit",
    notes: "Enrolled in Google Android Enterprise MDM for biometric login and PWA testing.",
    branchCompanyId: "CMP-BLR-001",
    branchName: "Bangalore Global Technology HQ",
  },

  // --- Hospital & Healthcare ---
  {
    name: "GE Healthcare Logiq E9 Premium Ultrasound Scanner",
    category: "Medical Diagnostic Equipment",
    industry: "healthcare",
    model: "Logiq E9 XDclear 2.0",
    serialNumber: `GE-US-99${Math.floor(100 + Math.random() * 900)}`,
    purchaseCost: "4200000",
    specs: 'High-resolution Doppler transducer probe, 23" OLED display, 4D matrix probe array',
    vendor: "GE Healthcare Direct Commercial",
    location: "Mumbai Diagnostic Hub - Radiology Block",
    roomOrBay: "Radiology Ultrasound Suite 02",
    calibrationSchedule: "Bi-Monthly ISO 13485 Calibration & Radiation Audit",
    notes: "AERB licensed medical imaging scanner with bi-annual preventive maintenance contract.",
    branchCompanyId: "CMP-BOM-002",
    branchName: "Mumbai Commercial & Executive Hub",
  },
  {
    name: "Mindray BeneVision N17 Patient Vital Signs Monitor",
    category: "Patient Monitoring Systems",
    industry: "healthcare",
    model: "BeneVision N17 Touch",
    serialNumber: `MNDR-N17-${Math.floor(1000 + Math.random() * 9000)}`,
    purchaseCost: "420000",
    specs: '18.5" capacitive touchscreen, Multi-parameter module (ECG, SpO2, NIBP, Dual IBP, Temp)',
    vendor: "Mindray Medical India",
    location: "Mumbai Hospital - ICU Floor 2",
    roomOrBay: "ICU Bed 04 Telemetry Station",
    calibrationSchedule: "Monthly Bio-Med Electrical Safety & Sensor Precision Check",
    notes: "Critical ICU telemetry monitor connected to central hospital nursing station.",
    branchCompanyId: "CMP-BOM-002",
    branchName: "Mumbai Commercial & Executive Hub",
  },

  // --- Education & Academia ---
  {
    name: "Carl Zeiss Primostar 3 Binocular Research Microscope",
    category: "Laboratory Equipment",
    industry: "education",
    model: "Primostar 3 Full-Köhler",
    serialNumber: `ZEISS-88${Math.floor(100 + Math.random() * 900)}`,
    purchaseCost: "165000",
    specs: "Plan-Achromat 4x/10x/40x/100x Oil, LED illumination, integrated 4K camera port",
    vendor: "Carl Zeiss India Scientific",
    location: "Delhi Academic Center - Bio Lab 3",
    roomOrBay: "Biochemistry & Pathology Lab - Workstation 12",
    calibrationSchedule: "Semi-Annual Optical Lens Centering & Cleanroom Audit",
    notes: "Allocated for PG Life Sciences practical sessions with immersion oil maintenance kit.",
    branchCompanyId: "CMP-DEL-004",
    branchName: "Delhi NCR Research Labs",
  },
  {
    name: 'SMART Board GX-075 75" 4K Interactive Touchscreen',
    category: "Smart Classroom & AV",
    industry: "education",
    model: "GX175-V2 4K UHD",
    serialNumber: `SMART-75-${Math.floor(1000 + Math.random() * 9000)}`,
    purchaseCost: "280000",
    specs: '75" 4K UHD LED display, 20-point touch, integrated Android whiteboard, dual 20W speakers',
    vendor: "SMART Technologies India",
    location: "Delhi Campus - Lecture Hall A",
    roomOrBay: "Lecture Hall A - Main AV Podium",
    calibrationSchedule: "Annual Optical Touch Grid Alignment",
    notes: "Classroom AV interactive touch display for hybrid lecture streaming.",
    branchCompanyId: "CMP-DEL-004",
    branchName: "Delhi NCR Research Labs",
  },

  // --- Manufacturing & Heavy Industrial ---
  {
    name: "Haas VF-2 High-Performance 3-Axis CNC Machining Center",
    category: "CNC & Heavy Machinery",
    industry: "manufacturing",
    model: "Haas VF-2SS Super Speed",
    serialNumber: `HAAS-CNC-${Math.floor(1000 + Math.random() * 9000)}`,
    purchaseCost: "5400000",
    specs: "12,000-RPM Inline Direct-Drive Spindle, 30+1 Side-Mount Tool Changer, 1400 ipm rapids",
    vendor: "Haas Factory Outlet India",
    location: "Hyderabad Plant - Machine Shop Floor",
    roomOrBay: "Machining Bay 04 - Milling Cell B",
    calibrationSchedule: "Monthly Spindle Vibration & Ballbar Kinematic Alignment",
    notes: "Heavy engineering precision CNC with Renishaw wireless probing & coolant filtration.",
    branchCompanyId: "CMP-HYD-003",
    branchName: "Hyderabad Cyber Innovation Center",
  },
  {
    name: "Mitutoyo Crysta-Apex V574 CNC Coordinate Measuring Machine",
    category: "Quality Inspection & Gauges",
    industry: "manufacturing",
    model: "Crysta-Apex V574 CNC",
    serialNumber: `MITU-CMM-${Math.floor(1000 + Math.random() * 9000)}`,
    purchaseCost: "3800000",
    specs: "Measuring range 500x700x400mm, MPEE 1.7+3L/1000um, scanning probe SP25M, granite table",
    vendor: "Mitutoyo South Asia",
    location: "Hyderabad Plant - Metrology Cleanroom",
    roomOrBay: "Metrology Quality Lab - Cell 1",
    calibrationSchedule: "Quarterly Laser Interferometer Master Gauge Block Calibration",
    notes: "ISO/IEC 17025 accredited cleanroom coordinate measuring system for precision tolerance QA.",
    branchCompanyId: "CMP-HYD-003",
    branchName: "Hyderabad Cyber Innovation Center",
  },
];

export function AssetModal({
  isOpen,
  asset,
  onSave,
  onClose,
  defaultBranchCompanyId,
}: AssetModalProps) {
  const [categories, setCategories] = useState<AssetCategoryDef[]>([]);
  const [branches, setBranches] = useState<CompanyBranch[]>([]);
  const [activeIndustry, setActiveIndustry] = useState<IndustryType>("technology");
  const [registeredSector, setRegisteredSector] = useState<string>("Information Technology (IT)");

  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>("Laptop / Workstation");
  const [model, setModel] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [purchaseCost, setPurchaseCost] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split("T")[0]);
  const [warrantyExpiry, setWarrantyExpiry] = useState(
    new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().split("T")[0]
  );
  const [condition, setCondition] = useState<AssetCondition>("New");
  const [specs, setSpecs] = useState("");
  const [location, setLocation] = useState("Facility Storage Vault");
  const [vendor, setVendor] = useState("Commercial Supplier");
  const [notes, setNotes] = useState("");

  // Multi-Industry & Multi-Branch enhancements
  const [branchCompanyId, setBranchCompanyId] = useState("");
  const [branchName, setBranchName] = useState("");
  const [roomOrBay, setRoomOrBay] = useState("");
  const [calibrationSchedule, setCalibrationSchedule] = useState("");

  useEffect(() => {
    if (isOpen) {
      const currentSector = companyService.getActiveBusinessSector().sector;
      setRegisteredSector(currentSector);

      const ind = assetService.getActiveIndustry();
      setActiveIndustry(ind);

      // Strictly scope categories to the active/registered business industry
      const cats = assetService.getCategories(ind);
      setCategories(cats);

      const brs = companyService.getCurrentCompanySync().branches || [];
      setBranches(brs);

      const defaultBranch = brs.find((b) => b.branchCompanyId === defaultBranchCompanyId) || brs[0];

      if (asset) {
        setName(asset.name);
        setCategory(asset.category);
        setModel(asset.model);
        setSerialNumber(asset.serialNumber);
        setPurchaseCost(String(asset.purchaseCost));
        setPurchaseDate(asset.purchaseDate);
        setWarrantyExpiry(
          asset.warrantyExpiry ||
            new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().split("T")[0]
        );
        setCondition(asset.condition);
        setSpecs(asset.specs || "");
        setLocation(asset.location || (defaultBranch ? `${defaultBranch.branchName} - Storage` : "Facility Vault"));
        setVendor(asset.vendor || "Direct Commercial");
        setNotes(asset.notes || "");
        setBranchCompanyId(asset.branchCompanyId || defaultBranchCompanyId || defaultBranch?.branchCompanyId || "HQ-01");
        setBranchName(asset.branchName || defaultBranch?.branchName || "Main Headquarters");
        setRoomOrBay(asset.roomOrBay || "");
        setCalibrationSchedule(asset.calibrationSchedule || "");
      } else {
        setName("");
        setCategory(cats[0]?.name || "General Equipment");
        setModel("");
        setSerialNumber("");
        setPurchaseCost("50000");
        setPurchaseDate(new Date().toISOString().split("T")[0]);
        setWarrantyExpiry(new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().split("T")[0]);
        setCondition("New");
        setSpecs("");
        setLocation(defaultBranch ? `${defaultBranch.branchName} - Main Storage` : "Facility Storage Vault");
        setVendor("Commercial Supplier");
        setNotes("");
        setBranchCompanyId(defaultBranch ? defaultBranch.branchCompanyId : "HQ-01");
        setBranchName(defaultBranch ? defaultBranch.branchName : "Main Headquarters");
        setRoomOrBay("");
        setCalibrationSchedule("");
      }
    }
  }, [isOpen, asset, defaultBranchCompanyId]);

  if (!isOpen) return null;

  const handleApplyPreset = (preset: (typeof MULTI_INDUSTRY_PRESETS)[0]) => {
    setName(preset.name);
    setCategory(preset.category);
    setModel(preset.model);
    setSerialNumber(preset.serialNumber);
    setPurchaseCost(preset.purchaseCost);
    setSpecs(preset.specs);
    setVendor(preset.vendor);
    setLocation(preset.location);
    setRoomOrBay(preset.roomOrBay);
    setCalibrationSchedule(preset.calibrationSchedule);
    setNotes(preset.notes);
    setBranchCompanyId(preset.branchCompanyId);
    setBranchName(preset.branchName);
    toast.success(`Loaded preset: ${preset.name.split(" ")[0]}!`);
  };

  const handleBranchChange = (branchCode: string) => {
    setBranchCompanyId(branchCode);
    const found = branches.find((b) => b.branchCompanyId === branchCode);
    if (found) {
      setBranchName(found.branchName);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Asset name is required");
      return;
    }
    if (!serialNumber.trim()) {
      toast.error("Serial number is required");
      return;
    }

    onSave({
      id: asset?.id,
      name,
      category,
      model,
      serialNumber,
      purchaseCost: Number(purchaseCost) || 0,
      purchaseDate,
      warrantyExpiry,
      condition,
      specs,
      location,
      vendor,
      notes,
      branchCompanyId,
      branchName,
      roomOrBay: roomOrBay.trim() || undefined,
      calibrationSchedule: calibrationSchedule.trim() || undefined,
    });
    onClose();
  };

  const categoryOptions: SelectOption[] = categories.map((c) => ({
    value: c.name,
    label: `${c.name} (${c.industry})`,
    colorDot: c.color || "#6366f1",
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs" />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Laptop size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {asset ? "Edit Enterprise Equipment Record" : "Procure & Register Enterprise Asset"}
              </h3>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                <span>Sector:</span>
                <span className="font-semibold text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/20 capitalize">
                  {registeredSector} ({activeIndustry})
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* 1-Click Sector-Scoped Equipment Presets */}
        {!asset && (
          <div className="mt-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-2.5 dark:border-indigo-900/40 dark:bg-indigo-950/20">
            <div className="flex items-center justify-between px-1">
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-900 dark:text-indigo-300">
                <Sparkles size={13} className="text-indigo-500" />
                <span>Sector Equipment Presets ({activeIndustry.toUpperCase()}):</span>
              </span>
              <span className="text-[10px] text-indigo-600/80 dark:text-indigo-400">
                Scoped to registered company profile
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {MULTI_INDUSTRY_PRESETS.filter((p) => p.industry === activeIndustry).map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="rounded-lg border border-indigo-200/80 bg-white px-2 py-1.5 text-left shadow-2xs hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-400 transition cursor-pointer"
                >
                  <span className="block text-[10px] font-bold text-indigo-400 truncate">
                    {preset.category}
                  </span>
                  <span className="block text-xs font-semibold truncate">
                    {preset.name.split(" ")[0]} {preset.name.split(" ")[1]}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 max-h-[70vh] overflow-y-auto pr-1">
          {/* Branch Assignment & Room/Bay/Ward */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/90 dark:bg-slate-800/40 dark:border-slate-700/60">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-1">
                <Building2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                Branch / Location Custody *
              </label>
              <select
                value={branchCompanyId}
                onChange={(e) => handleBranchChange(e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-900 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-indigo-500 dark:bg-slate-900 dark:border-slate-700 dark:text-white"
              >
                {branches.map((b) => (
                  <option key={b.id || b.branchCompanyId} value={b.branchCompanyId}>
                    {b.branchName} ({b.branchCompanyId})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-1">
                <MapPin className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                Room / Ward / Bay / Floor
              </label>
              <input
                type="text"
                placeholder={
                  activeIndustry === "technology"
                    ? "e.g. Engineering Bay 4, Server Room Rack 2, IT Vault"
                    : activeIndustry === "healthcare"
                    ? "e.g. ICU Ward 3, Radiology Suite 2, Emergency Bay"
                    : activeIndustry === "education"
                    ? "e.g. Bio Lab 2, Lecture Hall A, Computer Center"
                    : "e.g. CNC Bay 4, Metrology Lab, Assembly Line 1"
                }
                value={roomOrBay}
                onChange={(e) => setRoomOrBay(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          {/* Asset Name */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Hardware Asset / Equipment Name *
            </label>
            <input
              type="text"
              required
              placeholder={
                activeIndustry === "technology"
                  ? "e.g. Apple MacBook Pro 16\" / Dell 4K Display / YubiKey 5C"
                  : activeIndustry === "healthcare"
                  ? "e.g. GE Healthcare Ultrasound / Mindray Patient Monitor"
                  : activeIndustry === "education"
                  ? "e.g. Carl Zeiss Primostar 3 Microscope / Smart Board"
                  : "e.g. Haas VF-2 CNC Machining Center / Mitutoyo Gauge"
              }
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Category & Model */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Category
              </label>
              <CustomSelect
                value={category}
                onChange={(val) => setCategory(val)}
                options={categoryOptions}
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Model Identifier
              </label>
              <input
                type="text"
                placeholder="e.g. XDclear 2.0 / Haas VF-2SS"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {/* Serial Number & Value */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Serial Number / Factory Tag *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. GE-US-99120"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono font-bold text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Procurement Value (INR)
                </label>
                {purchaseCost && (
                  <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                    {formatCurrency(Number(purchaseCost) || 0)}
                  </span>
                )}
              </div>
              <div className="relative mt-1">
                <span className="absolute left-3 top-2 text-xs font-bold text-slate-400">₹</span>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 150000"
                  value={purchaseCost}
                  onChange={(e) => setPurchaseCost(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-7 pr-3 text-xs font-mono font-bold text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Technical Specs & Calibration Schedule */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Technical Specifications &amp; Config
              </label>
              <input
                type="text"
                placeholder="e.g. 12,000 RPM Spindle, 4D Matrix probe, etc."
                value={specs}
                onChange={(e) => setSpecs(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1">
                <Wrench className="w-3 h-3 text-amber-400" />
                Calibration / Maintenance Schedule
              </label>
              <input
                type="text"
                placeholder="e.g. Bi-Monthly ISO 13485 Calibration"
                value={calibrationSchedule}
                onChange={(e) => setCalibrationSchedule(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          {/* Purchase Date & Warranty Expiry */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Purchase Date
              </label>
              <input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Warranty Expiry Date
              </label>
              <input
                type="date"
                value={warrantyExpiry}
                onChange={(e) => setWarrantyExpiry(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {/* Storage Location & Vendor */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Storage Location / Physical Vault
              </label>
              <input
                type="text"
                placeholder="e.g. Mumbai Diagnostic Hub - Radiology Block"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Vendor / OEM Distributor
              </label>
              <input
                type="text"
                placeholder="e.g. GE Healthcare / Apple Direct / Haas"
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {/* Condition */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Hardware Condition
            </label>
            <CustomSelect
              value={condition}
              onChange={(val) => setCondition(val as AssetCondition)}
              options={CONDITION_OPTIONS}
              className="mt-1"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Inventory Notes &amp; Warranty Policy
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Enrolled in enterprise SLA with quarterly preventive maintenance..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/30 transition"
            >
              {asset ? "Update Equipment Record" : "Procure & Register"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
