"use client";

import React, { useState, useEffect } from "react";
import { X, Building2, ShieldCheck } from "lucide-react";
import { CompanyBranch, BranchType } from "@/types/company";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import { getAllSectors, getCategoriesForSector } from "@/data/businessSectors";
import toast from "react-hot-toast";

interface BranchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (branchData: Partial<CompanyBranch>) => Promise<void>;
  branch?: CompanyBranch | null;
}

const BRANCH_TYPE_OPTIONS: SelectOption[] = [
  { value: "headquarters", label: "Global Headquarters (HQ)", badge: "HQ", badgeColor: "indigo" },
  { value: "regional", label: "Regional Corporate Hub", badge: "Regional", badgeColor: "blue" },
  { value: "branch", label: "Branch Office", badge: "Branch", badgeColor: "slate" },
  { value: "rnd", label: "R&D / Technology Center", badge: "R&D", badgeColor: "emerald" },
  { value: "warehouse", label: "Facility / Logistics Center", badge: "Logistics", badgeColor: "amber" },
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: "active", label: "Active Operational", badge: "Active", badgeColor: "emerald" },
  { value: "inactive", label: "Temporarily Inactive", badge: "Inactive", badgeColor: "rose" },
];

export function BranchModal({ isOpen, onClose, onSave, branch }: BranchModalProps) {
  const [branchCompanyId, setBranchCompanyId] = useState("");
  const [branchName, setBranchName] = useState("");
  const [branchCode, setBranchCode] = useState("");
  const [branchType, setBranchType] = useState<BranchType>("branch");
  const [isHeadquarters, setIsHeadquarters] = useState(false);
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("India");
  const [postalCode, setPostalCode] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [gstin, setGstin] = useState("");
  const [branchHeadName, setBranchHeadName] = useState("");
  const [branchHeadEmail, setBranchHeadEmail] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");
  const [businessSector, setBusinessSector] = useState("5. Information Technology (IT)");
  const [businessCategory, setBusinessCategory] = useState("Software Development");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (branch) {
      setBranchCompanyId(branch.branchCompanyId || "");
      setBranchName(branch.branchName || "");
      setBranchCode(branch.branchCode || "");
      setBranchType(branch.branchType || "branch");
      setIsHeadquarters(Boolean(branch.isHeadquarters));
      setAddress(branch.address || "");
      setCity(branch.city || "");
      setState(branch.state || "");
      setCountry(branch.country || "India");
      setPostalCode(branch.postalCode || "");
      setPhone(branch.phone || "");
      setEmail(branch.email || "");
      setGstin(branch.gstin || "");
      setBranchHeadName(branch.branchHeadName || "");
      setBranchHeadEmail(branch.branchHeadEmail || "");
      setStatus(branch.status || "active");
      setBusinessSector(branch.businessSector || "5. Information Technology (IT)");
      setBusinessCategory(branch.businessCategory || "Software Development");
    } else {
      const randomSuffix = Math.floor(100 + Math.random() * 900);
      setBranchCompanyId(`CMP-LOC-${randomSuffix}`);
      setBranchName("");
      setBranchCode(`LOC-${randomSuffix}`);
      setBranchType("branch");
      setIsHeadquarters(false);
      setAddress("");
      setCity("");
      setState("");
      setCountry("India");
      setPostalCode("");
      setPhone("");
      setEmail("");
      setGstin("");
      setBranchHeadName("");
      setBranchHeadEmail("");
      setStatus("active");
      setBusinessSector("5. Information Technology (IT)");
      setBusinessCategory("Software Development");
    }
  }, [branch, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchName.trim()) {
      toast.error("Branch name is required");
      return;
    }
    if (!branchCompanyId.trim()) {
      toast.error("Branch Company ID is required");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave({
        id: branch?.id,
        branchCompanyId: branchCompanyId.trim().toUpperCase(),
        branchName: branchName.trim(),
        branchCode: branchCode.trim().toUpperCase(),
        branchType,
        isHeadquarters,
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        country: country.trim(),
        postalCode: postalCode.trim(),
        phone: phone.trim(),
        email: email.trim(),
        gstin: gstin.trim() || undefined,
        branchHeadName: branchHeadName.trim() || undefined,
        branchHeadEmail: branchHeadEmail.trim() || undefined,
        status,
        businessSector,
        businessCategory,
      });
      toast.success(branch ? "Branch updated successfully!" : "New branch created successfully!");
      onClose();
    } catch (err: unknown) {
      toast.error((err as Error).message || "Failed to save branch");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Building2 size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {branch ? "Edit Corporate Branch Record" : "Provision New Company Branch"}
                </h3>
                {isHeadquarters && (
                  <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300">
                    HQ
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Multi-location enterprise infrastructure & unique Branch Company ID governance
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

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="mt-4 max-h-[75vh] space-y-4 overflow-y-auto pr-1">
          {/* Row 1: Branch Company ID, Branch Code, Type */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Branch Company ID *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. CMP-BLR-001"
                value={branchCompanyId}
                onChange={(e) => setBranchCompanyId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-mono font-bold text-indigo-600 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-indigo-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Branch Code *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. BLR-01"
                value={branchCode}
                onChange={(e) => setBranchCode(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-mono font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Branch Type *
              </label>
              <CustomSelect
                value={branchType}
                onChange={(val) => {
                  setBranchType(val as BranchType);
                  if (val === "headquarters") setIsHeadquarters(true);
                }}
                options={BRANCH_TYPE_OPTIONS}
                className="mt-1"
              />
            </div>
          </div>

          {/* Row 2: Branch Name & Status */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Branch Name & Brand Identifier *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Bangalore Global Technology Headquarters"
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Operating Status
              </label>
              <CustomSelect
                value={status}
                onChange={(val) => setStatus(val as "active" | "inactive")}
                options={STATUS_OPTIONS}
                className="mt-1"
              />
            </div>
          </div>

          {/* Operating Business Sector (50 Industries) for Branch */}
          <div className="rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/60 to-purple-50/40 p-4 dark:border-indigo-900/40 dark:from-indigo-950/30 dark:to-slate-900">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-indigo-600 text-white text-[10px] font-bold">
                50
              </span>
              <div>
                <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                  Branch Operating Sector (50 Business Industries)
                </h5>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Select the business domain and industry specialization for this company branch
                </p>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Business Sector (1 of 50 Sectors) *
                </label>
                <select
                  value={businessSector}
                  onChange={(e) => {
                    const newSec = e.target.value;
                    setBusinessSector(newSec);
                    const cats = getCategoriesForSector(newSec);
                    if (cats.length > 0) setBusinessCategory(cats[0]);
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white shadow-xs cursor-pointer"
                >
                  {getAllSectors().map((sec) => (
                    <option key={sec.id} value={sec.name}>
                      {sec.name} ({sec.categories.length} categories)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Industry Specialization *
                </label>
                <select
                  value={businessCategory}
                  onChange={(e) => setBusinessCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white shadow-xs cursor-pointer"
                >
                  {getCategoriesForSector(businessSector).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Row 3: Address */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Street Address & Facility Landmark *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Dynamite Tower, 4th Floor, Tech Innovation Park, Outer Ring Road"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Row 4: City, State, Country, Postal Code */}
          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                City *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Bangalore"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                State / Region *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Karnataka"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Country *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. India"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Postal / ZIP Code *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 560103"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {/* Row 5: Contact Phone, Email, GSTIN */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Contact Phone *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. +91 80 4123 4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Official Email *
              </label>
              <input
                type="email"
                required
                placeholder="e.g. blr.hq@weardynamite.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Branch GSTIN / Tax ID
              </label>
              <input
                type="text"
                placeholder="e.g. 29AABCU9603R1ZM"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-mono text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {/* Row 6: Branch Head Details */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Designated Branch Manager / Lead
              </label>
              <input
                type="text"
                placeholder="e.g. Vikram Malhotra"
                value={branchHeadName}
                onChange={(e) => setBranchHeadName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Branch Head Email
              </label>
              <input
                type="email"
                placeholder="e.g. vikram.m@weardynamite.com"
                value={branchHeadEmail}
                onChange={(e) => setBranchHeadEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          {/* Headquarters Checkbox */}
          <div className="flex items-center gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3.5 dark:border-indigo-950 dark:bg-indigo-950/20">
            <input
              type="checkbox"
              id="hq-checkbox"
              checked={isHeadquarters}
              onChange={(e) => {
                setIsHeadquarters(e.target.checked);
                if (e.target.checked) setBranchType("headquarters");
              }}
              className="h-4 w-4 rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor="hq-checkbox" className="cursor-pointer text-xs font-semibold text-slate-800 dark:text-slate-200">
              Set this location as the Primary Corporate Headquarters (HQ)
              <span className="block text-[10px] text-slate-500 font-normal">
                Reassigns statutory HQ privileges to this branch location across legal registers and certificates.
              </span>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/30 hover:bg-indigo-700 disabled:opacity-50"
            >
              <ShieldCheck size={15} />
              <span>{isSubmitting ? "Saving..." : branch ? "Update Branch" : "Register Branch"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
