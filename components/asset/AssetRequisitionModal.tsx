"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Send,
  Sparkles,
  AlertCircle,
  Clock,
  Layers,
  Building2,
  User as UserIcon,
  HelpCircle,
  Flame,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { User } from "@/types/auth";
import { RequestPriority, AssetCategoryDef, IndustryType } from "@/types/asset";
import { assetService } from "@/services/asset.service";
import { companyService } from "@/services/company.service";
import toast from "react-hot-toast";

interface AssetRequisitionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitSuccess?: () => void;
  user: User | null;
}

const PRIORITY_OPTIONS: {
  value: RequestPriority;
  label: string;
  badgeColor: string;
  description: string;
}[] = [
  {
    value: "low",
    label: "Low Priority",
    badgeColor: "border-slate-700 bg-slate-800/80 text-slate-300",
    description: "Standard replenishment or long-term upgrade (14+ days)",
  },
  {
    value: "medium",
    label: "Medium Priority",
    badgeColor: "border-blue-500/30 bg-blue-500/10 text-blue-400",
    description: "Standard project onboarding or scheduled replacement (7-14 days)",
  },
  {
    value: "high",
    label: "High Priority",
    badgeColor: "border-amber-500/30 bg-amber-500/10 text-amber-400",
    description: "Critical for immediate client deliverables or ongoing work (2-5 days)",
  },
  {
    value: "critical",
    label: "Critical / Emergency",
    badgeColor: "border-rose-500/30 bg-rose-500/10 text-rose-400",
    description: "Operational stoppage, ICU breakdown, or urgent deadline (24-48 hrs)",
  },
];

const REQUISITION_PRESETS: {
  label: string;
  industry: IndustryType;
  itemName: string;
  category: string;
  specifications: string;
  reason: string;
  priority: RequestPriority;
}[] = [
  // --- Technology / IT Presets ---
  {
    label: "MacBook Pro Dev Kit",
    industry: "technology",
    itemName: 'Apple MacBook Pro 16" (M3 Max, 64GB Unified RAM, 1TB SSD)',
    category: "Laptop / Workstation",
    specifications: "Apple M3 Max 16-Core CPU, 40-Core GPU, 64GB RAM, Liquid Retina XDR",
    reason: "Required for compiling multi-cloud microservices and running local Kubernetes clusters.",
    priority: "high",
  },
  {
    label: "4K Color Display Hub",
    industry: "technology",
    itemName: 'Dell UltraSharp 32" 4K USB-C Hub Monitor (U3223QE)',
    category: "Monitor & Display",
    specifications: "3840x2160 IPS Black, 98% DCI-P3, 90W USB-C PD, Integrated RJ45 Ethernet Hub",
    reason: "Required for UI/UX high-fidelity frontend component design and multi-window debugging.",
    priority: "medium",
  },
  {
    label: "Zero-Trust Security Key",
    industry: "technology",
    itemName: "YubiKey 5C NFC FIPS Hardware Security Key",
    category: "Security Access Fob",
    specifications: "FIPS 140-2 Level 3, USB-C + NFC, FIDO2, WebAuthn, PIV Smart Card compatible",
    reason: "Mandatory zero-trust cryptographic key for production AWS/GCP cloud console access.",
    priority: "critical",
  },
  {
    label: "Mobile QA Test Unit",
    industry: "technology",
    itemName: "Google Pixel 9 Pro 128GB Enterprise Test Unit",
    category: "Mobile / Test Device",
    specifications: "Android 15, Google Tensor G4, 16GB RAM, OLED 120Hz LTPO display",
    reason: "Dedicated hardware bench device for real-device regression testing & biometric auth.",
    priority: "high",
  },
  {
    label: "ANC Developer Headset",
    industry: "technology",
    itemName: "Sony WH-1000XM5 Wireless Noise Canceling Headphones",
    category: "Peripheral & Accessories",
    specifications: "Auto NC Optimizer, 8 microphones, 30-hour battery life, Multipoint Bluetooth 5.2",
    reason: "Noise isolation for focused engineering sprints and remote client architecture calls.",
    priority: "low",
  },

  // --- Healthcare Presets ---
  {
    label: "ICU Patient Monitor",
    industry: "healthcare",
    itemName: "Mindray ePM 10M Bedside Vital Signs Monitor",
    category: "Patient Monitoring Systems",
    specifications: "Continuous ECG, SpO2, NIBP, Respiration, dual invasive blood pressure channels.",
    reason: "Emergency replacement for Ward 3 ICU bed telemetry expansion.",
    priority: "critical",
  },
  {
    label: "Diagnostic Ultrasound",
    industry: "healthcare",
    itemName: "GE Healthcare Logiq E9 Premium Ultrasound Scanner",
    category: "Medical Diagnostic Equipment",
    specifications: "High-resolution Doppler transducer probe, 23\" OLED display, 4D matrix probe array.",
    reason: "Radiology expansion for cardiovascular and abdominal outpatient ultrasound.",
    priority: "high",
  },

  // --- Education Presets ---
  {
    label: "Research Lab Microscope",
    industry: "education",
    itemName: "Carl Zeiss Primostar 3 Binocular Microscope",
    category: "Laboratory Equipment",
    specifications: "Plan-Achromat 4x/10x/40x/100x Oil objectives, LED illumination, digital camera port.",
    reason: "Required for Postgraduate Advanced Cellular Biology practical research semester.",
    priority: "medium",
  },
  {
    label: "Interactive Smart Board",
    industry: "education",
    itemName: "SMART Board GX-075 75\" 4K Interactive Touchscreen",
    category: "Smart Classroom & AV",
    specifications: "75\" 4K UHD, 20 simultaneous touch points, wireless screen casting.",
    reason: "Upgrade for Lecture Hall B collaborative lecture streaming.",
    priority: "medium",
  },

  // --- Manufacturing Presets ---
  {
    label: "Precision Dial Bore Gauge",
    industry: "manufacturing",
    itemName: "Mitutoyo 511-711 Precision Cylinder Bore Gauge Set",
    category: "Quality Inspection & Gauges",
    specifications: "Graduation 0.001mm, Range 18-35mm, carbide tipped contact points.",
    reason: "Mandatory QA calibration tool for CNC cylinder head bore finishing line.",
    priority: "high",
  },
  {
    label: "Electric Reach Forklift",
    industry: "manufacturing",
    itemName: "Toyota 8FBRE16 1.6-Ton Electric Reach Forklift Truck",
    category: "Material Handling & Forklifts",
    specifications: "1600kg capacity, 7.5m triplex mast, AC drive motor, 48V battery.",
    reason: "High-rack pallet loading expansion for warehouse bay 4.",
    priority: "high",
  },
];

export function AssetRequisitionModal({
  isOpen,
  onClose,
  onSubmitSuccess,
  user,
}: AssetRequisitionModalProps) {
  const [categories, setCategories] = useState<AssetCategoryDef[]>([]);
  const [activeIndustry, setActiveIndustry] = useState<IndustryType>("technology");
  const [registeredSector, setRegisteredSector] = useState<string>("Information Technology (IT)");

  const [category, setCategory] = useState<string>("");
  const [itemName, setItemName] = useState("");
  const [specifications, setSpecifications] = useState("");
  const [reason, setReason] = useState("");
  const [priority, setPriority] = useState<RequestPriority>("medium");
  const [requiredByDate, setRequiredByDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const currentSector = companyService.getActiveBusinessSector().sector;
      setRegisteredSector(currentSector);

      const ind = assetService.getActiveIndustry();
      setActiveIndustry(ind);

      // Strictly scope requisition categories to the active/registered company sector
      const cats = assetService.getCategories(ind);
      setCategories(cats);
      if (cats.length > 0 && !category) {
        setCategory(cats[0].name);
      }

      // Default required date to +7 days from now
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 7);
      setRequiredByDate(defaultDate.toISOString().split("T")[0]);
    }
  }, [isOpen, category]);

  if (!isOpen) return null;

  const handleApplyPreset = (preset: (typeof REQUISITION_PRESETS)[0]) => {
    setItemName(preset.itemName);
    setCategory(preset.category);
    setSpecifications(preset.specifications);
    setReason(preset.reason);
    setPriority(preset.priority);
    toast.success(`Preset applied: ${preset.label}`, { icon: "✨" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to submit an asset requisition.");
      return;
    }
    if (!itemName.trim()) {
      toast.error("Please specify the item / equipment name.");
      return;
    }
    if (!reason.trim()) {
      toast.error("Please provide a business justification / reason.");
      return;
    }

    setIsSubmitting(true);
    try {
      const newReq = assetService.createRequisition(
        {
          category: category || categories[0]?.name || "General Equipment",
          itemName: itemName.trim(),
          specifications: specifications.trim() || undefined,
          reason: reason.trim(),
          priority,
          requiredByDate: requiredByDate || new Date().toISOString().split("T")[0],
        },
        user
      );

      toast.success(
        `Requisition submitted successfully! Ticket #${newReq.requisitionNumber} routed for Manager Level 1 Approval.`,
        { duration: 5000, icon: "📋" }
      );

      // Reset
      setItemName("");
      setSpecifications("");
      setReason("");
      setPriority("medium");

      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
      onClose();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to submit requisition";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 dark:bg-indigo-500/20 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-inner">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                New Asset Requisition
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20 capitalize">
                  {registeredSector} ({activeIndustry})
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Routed to your Reporting Manager (L1) and Branch Admin / HR (L2)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Employee & Branch Info Context Card */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 dark:bg-slate-800/40 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-indigo-100 border border-indigo-200 dark:bg-indigo-600/30 dark:border-indigo-500/40 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-bold">
                {user?.name?.charAt(0) || "U"}
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Requested By</span>
                <span className="font-semibold text-slate-900 dark:text-slate-200">
                  {user?.name || "Employee"} ({user?.employeeId || "EMP-001"})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Assigned Branch</span>
                <span className="font-medium text-emerald-600 dark:text-emerald-300">
                  {user?.branchName || "Bangalore Global Tech HQ"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500 dark:text-amber-400" />
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Approval Stages</span>
                <span className="font-medium text-amber-600 dark:text-amber-300">Manager &rarr; Admin &rarr; IT</span>
              </div>
            </div>
          </div>

          {/* Quick Sector Presets */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Sector Presets ({activeIndustry.toUpperCase()})</span>
              </label>
              <span className="text-[11px] text-slate-500">Auto-fills requisition form</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {REQUISITION_PRESETS.filter((p) => p.industry === activeIndustry).map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className="px-2.5 py-2 text-left rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-indigo-50/50 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-indigo-600/10 dark:hover:border-indigo-500/30 transition-all group cursor-pointer"
                >
                  <span className="block text-[10px] font-medium text-indigo-600 dark:text-indigo-400 group-hover:text-indigo-700 dark:group-hover:text-indigo-300 truncate">
                    {p.category}
                  </span>
                  <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200 truncate group-hover:text-indigo-600 dark:group-hover:text-white">
                    {p.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Equipment Category & Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Asset Category <span className="text-rose-500 dark:text-rose-400">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-slate-200 dark:bg-slate-800/80 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-colors"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                    {c.name} ({c.industry})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Item / Equipment Name <span className="text-rose-500 dark:text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder={
                  activeIndustry === "technology"
                    ? "e.g. Apple MacBook Pro, Dell 4K Monitor, YubiKey 5C, Pixel 9 Pro"
                    : activeIndustry === "healthcare"
                    ? "e.g. Mindray Patient Monitor, GE Ultrasound Scanner, Infusion Pump"
                    : activeIndustry === "education"
                    ? "e.g. Carl Zeiss Research Microscope, 4K Smart Board, Student Terminal"
                    : "e.g. Mitutoyo Dial Bore Gauge, Haas CNC Tooling, Electric Forklift"
                }
                className="w-full bg-white border border-slate-200 dark:bg-slate-800/80 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          {/* Specifications & Required Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Required Specifications / Configuration (Optional)
              </label>
              <input
                type="text"
                value={specifications}
                onChange={(e) => setSpecifications(e.target.value)}
                placeholder="e.g. 64GB RAM, M3 Max, 1TB NVMe, or 4-Axis rotary fixture"
                className="w-full bg-white border border-slate-200 dark:bg-slate-800/80 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Required By Date <span className="text-rose-500 dark:text-rose-400">*</span>
              </label>
              <input
                type="date"
                required
                value={requiredByDate}
                onChange={(e) => setRequiredByDate(e.target.value)}
                className="w-full bg-white border border-slate-200 dark:bg-slate-800/80 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {/* Priority / Urgency Selection */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Urgency &amp; Business Impact Priority
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PRIORITY_OPTIONS.map((opt) => {
                const isSelected = priority === opt.value;
                return (
                  <div
                    key={opt.value}
                    onClick={() => setPriority(opt.value)}
                    className={`cursor-pointer p-3 rounded-2xl border transition-all flex items-start gap-3 ${
                      isSelected
                        ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/10 ring-1 ring-indigo-500/50"
                        : "border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-100/60 dark:border-slate-800 dark:bg-slate-800/30 dark:hover:border-slate-700 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full mt-0.5 border flex items-center justify-center transition-colors ${
                        isSelected
                          ? "border-indigo-500 bg-indigo-600 text-white"
                          : "border-slate-400 dark:border-slate-600 bg-transparent"
                      }`}
                    >
                      {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-semibold text-slate-900 dark:text-white">{opt.label}</span>
                        {opt.value === "critical" && (
                          <Flame className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400 animate-pulse" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                        {opt.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Business Justification */}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Business Justification / Purpose <span className="text-rose-500 dark:text-rose-400">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="State why this equipment is needed, project details, or operational necessity for your manager to review..."
              className="w-full bg-white border border-slate-200 dark:bg-slate-800/80 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-none"
            />
          </div>

          {/* Privacy & Visibility Disclosure */}
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 dark:bg-slate-800/30 dark:border-slate-700/40 flex items-start gap-2.5 text-xs text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-700 dark:text-slate-300">Strict Privacy Enforcement:</span>{" "}
              This requisition ticket and its stage-wise remarks will be visible only to you, your
              Reporting Manager, your Branch Admin, HR, and Facility/IT fulfillment staff. Other
              employees cannot view this request.
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-sm font-medium shadow-md shadow-indigo-600/30 hover:shadow-indigo-600/50 flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? "Submitting Request..." : "Submit Requisition"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
