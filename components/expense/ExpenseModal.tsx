"use client";

import React, { useState } from "react";
import {
  X,
  Receipt,
  IndianRupee,
  UploadCloud,
  Calendar,
  Sparkles,
  Car,
  FileText,
  CheckCircle,
  Scan,
  RefreshCw,
  Info,
} from "lucide-react";
import { ExpenseCategory, ExpenseClaim, MileageDetails } from "@/types/expense";
import { CustomSelect, SelectOption } from "@/components/common/CustomSelect";
import toast from "react-hot-toast";

interface ExpenseModalProps {
  isOpen: boolean;
  onSave: (claim: Partial<ExpenseClaim>) => void;
  onClose: () => void;
  defaultEmployeeName?: string;
  defaultEmployeeId?: string;
  defaultDepartment?: string;
}

const CATEGORY_OPTIONS: SelectOption[] = [
  { value: "Travel & Fuel", label: "Travel & Fuel", colorDot: "#3b82f6" },
  { value: "Meals & Dining", label: "Meals & Dining", colorDot: "#f59e0b" },
  { value: "Office Supplies & Hardware", label: "Office Supplies & Hardware", colorDot: "#10b981" },
  { value: "Software & Subscriptions", label: "Software & Subscriptions", colorDot: "#8b5cf6" },
  { value: "Training & Certifications", label: "Training & Certifications", colorDot: "#06b6d4" },
  { value: "Medical & Wellness", label: "Medical & Wellness", colorDot: "#ec4899" },
];

const VEHICLE_OPTIONS: SelectOption[] = [
  { value: "electric_ev", label: "Electric Vehicle / EV (₹8 / KM)" },
  { value: "two_wheeler", label: "Two-Wheeler / Bike (₹6 / KM)" },
  { value: "four_wheeler", label: "Four-Wheeler / Car (₹12 / KM)" },
];

const SAMPLE_RECEIPTS = [
  {
    name: "IndiGo Flight Ticket",
    category: "Travel & Fuel" as ExpenseCategory,
    merchant: "IndiGo Airlines (InterGlobe)",
    amount: "14500",
    gstin: "27AABCI1234F1Z8",
    tax: "2610",
    desc: "Round trip flight tickets for client onsite technical deployment.",
    img: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=60",
  },
  {
    name: "Marriott Executive Stay",
    category: "Travel & Fuel" as ExpenseCategory,
    merchant: "JW Marriott Mumbai Sahar",
    amount: "12400",
    gstin: "27AABCM8899D1ZQ",
    tax: "2232",
    desc: "Corporate lodging accommodation during 2-day architecture conference.",
    img: "https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=600&auto=format&fit=crop&q=60",
  },
  {
    name: "Starbucks Client Meeting",
    category: "Meals & Dining" as ExpenseCategory,
    merchant: "Starbucks Coffee India",
    amount: "1850",
    gstin: "29AAACS1122C1ZR",
    tax: "92",
    desc: "Coffee and working lunch meeting with partner technical leads.",
    img: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&auto=format&fit=crop&q=60",
  },
  {
    name: "AWS Enterprise Cloud",
    category: "Software & Subscriptions" as ExpenseCategory,
    merchant: "Amazon Web Services India",
    amount: "22400",
    gstin: "07AAACF2942D1ZT",
    tax: "4032",
    desc: "Dedicated staging cluster instances and high-throughput Redis instances.",
    img: "https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=600&auto=format&fit=crop&q=60",
  },
];

export function ExpenseModal({
  isOpen,
  onSave,
  onClose,
  defaultEmployeeName = "Active Employee",
  defaultEmployeeId = "EMP-001",
  defaultDepartment = "Operations",
}: ExpenseModalProps) {
  const [claimType, setClaimType] = useState<"standard" | "mileage">("standard");
  const [category, setCategory] = useState<ExpenseCategory>("Travel & Fuel");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<"INR" | "USD" | "EUR">("INR");
  const [taxAmount, setTaxAmount] = useState("");
  const [merchantGstin, setMerchantGstin] = useState("");
  const [merchantName, setMerchantName] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");
  const [receiptUrl, setReceiptUrl] = useState(
    "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=60"
  );
  const [isOcrScanning, setIsOcrScanning] = useState(false);
  const [ocrSuccess, setOcrSuccess] = useState(false);

  // Mileage State
  const [vehicleType, setVehicleType] = useState<"electric_ev" | "two_wheeler" | "four_wheeler">("electric_ev");
  const [fromLocation, setFromLocation] = useState("");
  const [toLocation, setToLocation] = useState("");
  const [distanceKm, setDistanceKm] = useState("");

  if (!isOpen) return null;

  // Handle Mileage calculation
  const handleMileageChange = (kmStr: string, vType = vehicleType) => {
    setDistanceKm(kmStr);
    const km = Number(kmStr) || 0;
    const rate = vType === "electric_ev" ? 8 : vType === "two_wheeler" ? 6 : 12;
    const total = km * rate;
    setAmount(total > 0 ? total.toString() : "");
    setMerchantName(`Mileage Log (${vType.replace(/_/g, " ").toUpperCase()})`);
  };

  const handleVehicleTypeChange = (val: string) => {
    const vType = val as "electric_ev" | "two_wheeler" | "four_wheeler";
    setVehicleType(vType);
    handleMileageChange(distanceKm, vType);
  };

  // OCR Simulator
  const handleOcrAutoFill = (sample: typeof SAMPLE_RECEIPTS[0]) => {
    setIsOcrScanning(true);
    setOcrSuccess(false);

    setTimeout(() => {
      setCategory(sample.category);
      setMerchantName(sample.merchant);
      setAmount(sample.amount);
      setMerchantGstin(sample.gstin);
      setTaxAmount(sample.tax);
      setDescription(sample.desc);
      setReceiptUrl(sample.img);
      setIsOcrScanning(false);
      setOcrSuccess(true);
      toast.success(`OCR AI Extracted data from ${sample.name}!`);
    }, 600);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const isMileage = claimType === "mileage";
    const mileageData: MileageDetails | undefined = isMileage
      ? {
          distanceKm: Number(distanceKm) || 0,
          ratePerKm: vehicleType === "electric_ev" ? 8 : vehicleType === "two_wheeler" ? 6 : 12,
          vehicleType,
          fromLocation: fromLocation || "Origin Campus",
          toLocation: toLocation || "Destination Hub",
        }
      : undefined;

    onSave({
      employeeName: defaultEmployeeName,
      employeeId: defaultEmployeeId,
      department: defaultDepartment,
      category,
      amount: Number(amount) || 0,
      currency,
      taxAmount: Number(taxAmount) || 0,
      merchantGstin,
      merchantName: isMileage ? `Official Mileage (${vehicleType.toUpperCase()})` : merchantName,
      invoiceDate,
      description: isMileage
        ? `Official travel log from ${fromLocation} to ${toLocation} (${distanceKm} KM @ ₹${
            vehicleType === "electric_ev" ? 8 : vehicleType === "two_wheeler" ? 6 : 12
          }/km). ${description}`
        : description,
      receiptUrl,
      isMileageClaim: isMileage,
      mileage: mileageData,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" />
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Receipt size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Submit Expense Claim
              </h3>
              <p className="text-xs text-slate-400">Upload receipt or calculate official mileage reimbursement</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Claim Type Tabs */}
        <div className="mt-4 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setClaimType("standard")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-1.5 text-xs font-bold transition ${
              claimType === "standard"
                ? "bg-white text-indigo-600 shadow-xs dark:bg-slate-700 dark:text-indigo-400"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
            }`}
          >
            <FileText size={14} />
            <span>Tax Invoice / Receipt Claim</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setClaimType("mileage");
              setCategory("Travel & Fuel");
            }}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-1.5 text-xs font-bold transition ${
              claimType === "mileage"
                ? "bg-white text-indigo-600 shadow-xs dark:bg-slate-700 dark:text-indigo-400"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
            }`}
          >
            <Car size={14} />
            <span>Mileage / Fuel Calculator</span>
          </button>
        </div>

        {/* OCR Quick Auto-Fill Scanner Bar (Standard Mode) */}
        {claimType === "standard" && (
          <div className="mt-3.5 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-3 dark:border-indigo-950 dark:bg-indigo-950/20">
            <div className="flex items-center justify-between mb-2">
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 dark:text-indigo-400">
                <Sparkles size={13} />
                <span>Smart Receipt OCR Scanner Simulation</span>
              </span>
              {isOcrScanning && (
                <span className="flex items-center gap-1 text-[10px] font-semibold text-indigo-600 animate-pulse">
                  <RefreshCw size={11} className="animate-spin" />
                  Parsing OCR...
                </span>
              )}
              {ocrSuccess && !isOcrScanning && (
                <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                  <CheckCircle size={11} />
                  AI Extracted
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_RECEIPTS.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => handleOcrAutoFill(s)}
                  disabled={isOcrScanning}
                  className="rounded-lg border border-indigo-200/80 bg-white px-2 py-1 text-[10.5px] font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 dark:border-indigo-900 dark:bg-slate-800 dark:text-slate-300 transition"
                >
                  ⚡ {s.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-3.5 space-y-3.5 max-h-[60vh] overflow-y-auto pr-1">
          {/* Mileage Form Specifics */}
          {claimType === "mileage" ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block mb-1">
                    Vehicle Type *
                  </label>
                  <CustomSelect
                    value={vehicleType}
                    onChange={handleVehicleTypeChange}
                    options={VEHICLE_OPTIONS}
                    placeholder="Select vehicle type..."
                    size="md"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Distance Travelled (KM) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="e.g. 150"
                    value={distanceKm}
                    onChange={(e) => handleMileageChange(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Origin / From Location *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Whitefield Campus"
                    value={fromLocation}
                    onChange={(e) => setFromLocation(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Destination / To Location *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Electronic City DC"
                    value={toLocation}
                    onChange={(e) => setToLocation(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 block mb-1">
                  Expense Category *
                </label>
                <CustomSelect
                  value={category}
                  onChange={(val) => setCategory(val as ExpenseCategory)}
                  options={CATEGORY_OPTIONS}
                  placeholder="Select category..."
                  size="md"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Claim Amount (INR) *
                </label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-2 text-xs font-bold text-slate-400">₹</span>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="e.g. 4500"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-7 pr-3 text-xs font-mono font-bold text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {claimType === "mileage" && (
            <div className="flex items-center justify-between rounded-xl bg-indigo-50 p-3 dark:bg-indigo-950/40">
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                Calculated Mileage Total:
              </span>
              <span className="text-lg font-black font-mono text-indigo-900 dark:text-white">
                ₹{Number(amount || 0).toLocaleString("en-IN")}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Merchant / Vendor *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. IndiGo, Uber, Amazon"
                value={merchantName}
                onChange={(e) => setMerchantName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Invoice / Expense Date *
              </label>
              <input
                type="date"
                required
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Merchant GSTIN (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. 29AABCL5555K1Z2"
                value={merchantGstin}
                onChange={(e) => setMerchantGstin(e.target.value.toUpperCase())}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Tax / GST Included (INR)
              </label>
              <input
                type="number"
                placeholder="e.g. 540"
                value={taxAmount}
                onChange={(e) => setTaxAmount(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Business Purpose & Description *
            </label>
            <textarea
              rows={2}
              required
              placeholder="State the corporate context, client project, or team necessity for this expense..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Receipt Attachment Preview */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Receipt Proof Voucher
            </label>
            <div className="mt-1.5 flex items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
              <img
                src={receiptUrl}
                alt="Receipt Voucher"
                className="h-12 w-12 rounded-xl object-cover shadow-xs border border-slate-200 dark:border-slate-700"
              />
              <div className="flex-1 text-xs">
                <p className="font-semibold text-slate-700 dark:text-slate-300">Official Bill / Invoice Proof</p>
                <p className="text-[10px] text-slate-400">Attached and ready for finance audit</p>
              </div>
              <span className="rounded-lg bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                Attached
              </span>
            </div>
          </div>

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
              className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/30"
            >
              Submit Claim
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
