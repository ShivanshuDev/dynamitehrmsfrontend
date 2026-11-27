"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Plus,
  Layers,
  Sparkles,
  Building2,
  Activity,
  GraduationCap,
  Wrench,
  Laptop,
  HeartPulse,
  Syringe,
  FlaskConical,
  Bed,
  Monitor,
  Smartphone,
  KeyRound,
  Headphones,
  Check,
  Shield,
  Palette,
  CheckCircle2,
} from "lucide-react";
import { AssetCategoryDef, IndustryType } from "@/types/asset";
import { assetService } from "@/services/asset.service";
import { companyService } from "@/services/company.service";
import toast from "react-hot-toast";

interface AssetCategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCategoriesUpdated?: () => void;
}

const INDUSTRY_PRESETS: {
  id: IndustryType;
  label: string;
  icon: React.ElementType;
  description: string;
  badgeColor: string;
}[] = [
  {
    id: "technology",
    label: "Corporate & Technology",
    icon: Laptop,
    description: "MacBooks, 4K displays, mobile QA devices, FIPS security keys",
    badgeColor: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30",
  },
  {
    id: "healthcare",
    label: "Hospitals & Healthcare",
    icon: Activity,
    description: "Diagnostic ultrasound, ICU patient monitors, surgical tools, motorized beds",
    badgeColor: "text-rose-400 bg-rose-500/10 border-rose-500/30",
  },
  {
    id: "education",
    label: "Colleges & Schools",
    icon: GraduationCap,
    description: "Smart boards, lab microscopes, library RFID systems, lecture hall AV",
    badgeColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  },
  {
    id: "manufacturing",
    label: "Manufacturing & Industrial",
    icon: Wrench,
    description: "CNC milling centers, robotic arms, precision gauges, material forklifts",
    badgeColor: "text-amber-400 bg-amber-500/10 border-amber-500/30",
  },
];

const AVAILABLE_ICONS = [
  { name: "Laptop", Icon: Laptop },
  { name: "Monitor", Icon: Monitor },
  { name: "Smartphone", Icon: Smartphone },
  { name: "KeyRound", Icon: KeyRound },
  { name: "Headphones", Icon: Headphones },
  { name: "Activity", Icon: Activity },
  { name: "HeartPulse", Icon: HeartPulse },
  { name: "Syringe", Icon: Syringe },
  { name: "FlaskConical", Icon: FlaskConical },
  { name: "Bed", Icon: Bed },
  { name: "GraduationCap", Icon: GraduationCap },
  { name: "Wrench", Icon: Wrench },
  { name: "Shield", Icon: Shield },
  { name: "Building2", Icon: Building2 },
];

const COLOR_SWATCHES = [
  "#6366f1", // indigo
  "#0ea5e9", // sky
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ef4444", // red
  "#ec4899", // pink
  "#8b5cf6", // purple
  "#14b8a6", // teal
  "#06b6d4", // cyan
];

export function getCategoryIconByName(iconName: string) {
  switch (iconName) {
    case "Laptop":
      return Laptop;
    case "Monitor":
      return Monitor;
    case "Smartphone":
      return Smartphone;
    case "KeyRound":
      return KeyRound;
    case "Headphones":
      return Headphones;
    case "Activity":
      return Activity;
    case "HeartPulse":
      return HeartPulse;
    case "Syringe":
      return Syringe;
    case "FlaskConical":
      return FlaskConical;
    case "Bed":
      return Bed;
    case "GraduationCap":
      return GraduationCap;
    case "Wrench":
      return Wrench;
    case "Shield":
      return Shield;
    case "Building2":
      return Building2;
    default:
      return Layers;
  }
}

export function AssetCategoryManagerModal({
  isOpen,
  onClose,
  onCategoriesUpdated,
}: AssetCategoryManagerModalProps) {
  const [categories, setCategories] = useState<AssetCategoryDef[]>([]);
  const [activeIndustry, setActiveIndustryState] = useState<IndustryType>("technology");
  const [selectedIndustryTab, setSelectedIndustryTab] = useState<IndustryType | "all">("technology");
  const registeredSector = companyService.getActiveBusinessSector().sector;

  // New Category Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatIndustry, setNewCatIndustry] = useState<IndustryType>("technology");
  const [newCatIcon, setNewCatIcon] = useState("Layers");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newCatColor, setNewCatColor] = useState("#6366f1");

  const loadData = () => {
    const currentInd = assetService.getActiveIndustry();
    setCategories(assetService.getCategories("all"));
    setActiveIndustryState(currentInd);
    setSelectedIndustryTab(currentInd);
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSwitchActiveIndustry = (ind: IndustryType) => {
    assetService.setActiveIndustry(ind);
    setActiveIndustryState(ind);
    setSelectedIndustryTab(ind);
    toast.success(`Active equipment sector switched to ${ind.toUpperCase()}!`, { icon: "🏢" });
    if (onCategoriesUpdated) onCategoriesUpdated();
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      toast.error("Please enter a category name");
      return;
    }

    try {
      assetService.addCustomCategory({
        name: newCatName.trim(),
        industry: newCatIndustry,
        iconName: newCatIcon,
        description: newCatDesc.trim() || undefined,
        color: newCatColor,
      });

      toast.success(`Category "${newCatName}" added to the universal registry!`);
      setNewCatName("");
      setNewCatDesc("");
      setShowAddForm(false);
      loadData();
      if (onCategoriesUpdated) onCategoriesUpdated();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to add category";
      toast.error(msg);
    }
  };

  const filteredCategories = categories.filter((c) => {
    if (selectedIndustryTab === "all") return true;
    return c.industry === selectedIndustryTab;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-900/80 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 dark:bg-indigo-500/20 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                Industry Sectors &amp; Category Registry
                <span className="text-xs font-normal px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                  Universal Architecture
                </span>
              </h2>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:text-emerald-400 dark:bg-emerald-500/10 dark:border-emerald-500/30 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <CheckCircle2 size={12} />
                  <span>Registered Company Sector: {registeredSector}</span>
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Equipment categories and forms are dynamically tailored to this sector.
                </span>
              </div>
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
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Active Industry Preset Selector */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Active Industry Preset
              </label>
              <span className="text-[11px] text-slate-400">
                Determines default forms &amp; procurement categories
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {INDUSTRY_PRESETS.map((preset) => {
                const isCurrent = activeIndustry === preset.id;
                const IconComponent = preset.icon;

                return (
                  <div
                    key={preset.id}
                    onClick={() => handleSwitchActiveIndustry(preset.id)}
                    className={`cursor-pointer p-3.5 rounded-2xl border transition-all flex items-start gap-3.5 ${
                      isCurrent
                        ? "border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/10 ring-1 ring-indigo-500/50 shadow-sm"
                        : "border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-slate-700 dark:hover:bg-slate-800/70"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${preset.badgeColor}`}
                    >
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">{preset.label}</span>
                        {isCurrent && (
                          <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Active
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {preset.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Category List & Add Form Section */}
          <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Registered Equipment Categories ({filteredCategories.length})
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Categories for{" "}
                  <span className="text-indigo-600 dark:text-indigo-400 font-semibold">
                    {selectedIndustryTab === "all" ? "All Sectors" : selectedIndustryTab.toUpperCase()}
                  </span>{" "}
                  available across inventory tagging and requisition pipelines
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {showAddForm ? "Close Form" : "Add Custom Category"}
                </button>
              </div>
            </div>

            {/* Filter Pills by Industry */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {INDUSTRY_PRESETS.map((ind) => {
                const isCurrentActive = activeIndustry === ind.id;
                const isSelected = selectedIndustryTab === ind.id;
                return (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => setSelectedIndustryTab(ind.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                      isSelected
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800"
                    }`}
                  >
                    {isCurrentActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                    )}
                    <span>{ind.label}</span>
                    {isCurrentActive && (
                      <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 font-bold">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setSelectedIndustryTab("all")}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors shrink-0 cursor-pointer ${
                  selectedIndustryTab === "all"
                    ? "bg-slate-800 text-white font-semibold dark:bg-slate-700"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                All Sectors ({categories.length})
              </button>
            </div>

            {/* Add Custom Category Collapsible Form */}
            {showAddForm && (
              <form
                onSubmit={handleCreateCategory}
                className="p-4 rounded-2xl bg-slate-50 border border-indigo-200 dark:bg-slate-800/60 dark:border-indigo-500/30 space-y-3.5 animate-in fade-in duration-150"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5" /> Register Custom Asset Category
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                      Category Name <span className="text-rose-500 dark:text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="e.g. Surgical Endoscope, Robotic Arm, Audiometer"
                      className="w-full bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">Target Industry</label>
                    <select
                      value={newCatIndustry}
                      onChange={(e) => setNewCatIndustry(e.target.value as IndustryType)}
                      className="w-full bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="technology">Corporate &amp; Technology</option>
                      <option value="healthcare">Hospitals &amp; Healthcare</option>
                      <option value="education">Colleges &amp; Schools</option>
                      <option value="manufacturing">Manufacturing &amp; Industrial</option>
                      <option value="corporate">Corporate Office</option>
                      <option value="custom">General / Custom</option>
                    </select>
                  </div>
                </div>

                {/* Icon Selection */}
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Category Icon
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_ICONS.map((item) => {
                      const IconComp = item.Icon;
                      const isSelected = newCatIcon === item.name;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => setNewCatIcon(item.name)}
                          className={`p-2 rounded-xl border transition-all flex items-center gap-1.5 text-xs cursor-pointer ${
                            isSelected
                              ? "bg-indigo-600 border-indigo-500 text-white"
                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-white"
                          }`}
                        >
                          <IconComp className="w-3.5 h-3.5" />
                          <span className="text-[10px]">{item.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Color and Description */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1.5">Color Accent</label>
                    <div className="flex items-center gap-2">
                      {COLOR_SWATCHES.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setNewCatColor(color)}
                          className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                            newCatColor === color ? "scale-110 border-indigo-600 dark:border-white" : "border-transparent"
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                      Description (Optional)
                    </label>
                    <input
                      type="text"
                      value={newCatDesc}
                      onChange={(e) => setNewCatDesc(e.target.value)}
                      placeholder="e.g. Sterilized surgical optics and endoscopic towers"
                      className="w-full bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow"
                  >
                    Save Category
                  </button>
                </div>
              </form>
            )}

            {/* Categories Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredCategories.map((cat) => {
                const IconComponent = getCategoryIconByName(cat.iconName);
                return (
                  <div
                    key={cat.id}
                    className="p-3 rounded-2xl bg-slate-50/70 border border-slate-200/80 dark:bg-slate-800/40 dark:border-slate-700/60 flex items-start gap-3 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                  >
                    <div
                      className="w-9 h-9 rounded-xl border flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: `${cat.color || "#6366f1"}20`,
                        borderColor: `${cat.color || "#6366f1"}40`,
                        color: cat.color || "#6366f1",
                      }}
                    >
                      <IconComponent className="w-4 h-4" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{cat.name}</span>
                        {cat.isCustom ? (
                          <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30">
                            Custom
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">
                            {cat.industry}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                        {cat.description || "Standard industry asset category"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            Close Registry
          </button>
        </div>
      </div>
    </div>
  );
}
