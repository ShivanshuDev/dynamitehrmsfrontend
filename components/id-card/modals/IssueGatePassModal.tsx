"use client";

import React, { useState } from "react";
import { X, Plus, Trash2, ShieldCheck, Truck, Package, Clock, Calendar } from "lucide-react";
import { gatePassService } from "@/services/gatepass.service";
import { GatePassType, GatePassItem } from "@/types/gatepass";
import { useAuth } from "@/providers/AuthProvider";
import toast from "react-hot-toast";

interface IssueGatePassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function IssueGatePassModal({ isOpen, onClose, onCreated }: IssueGatePassModalProps) {
  const { user } = useAuth();

  const [type, setType] = useState<GatePassType>("material_returnable");
  const [destination, setDestination] = useState("");
  const [carrierType, setCarrierType] = useState<"hand_carry" | "company_vehicle" | "courier_logistics" | "personal_vehicle">("company_vehicle");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [driverName, setDriverName] = useState("");
  const [driverPhone, setDriverPhone] = useState("");
  const [purpose, setPurpose] = useState("");
  const [expectedReturnDate, setExpectedReturnDate] = useState("");

  const [items, setItems] = useState<Omit<GatePassItem, "id">[]>([
    {
      itemName: "",
      quantity: 1,
      unit: "pcs",
      serialNumber: "",
      assetTag: "",
      remarks: "",
    },
  ]);

  if (!isOpen) return null;

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        itemName: "",
        quantity: 1,
        unit: "pcs",
        serialNumber: "",
        assetTag: "",
        remarks: "",
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) {
      toast.error("At least one item must be listed on the gate pass");
      return;
    }
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: keyof Omit<GatePassItem, "id">, value: any) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!destination.trim()) {
      toast.error("Please enter the consignee or destination");
      return;
    }
    if (!purpose.trim()) {
      toast.error("Please provide the operational purpose for dispatch");
      return;
    }
    const invalidItem = items.find((it) => !it.itemName.trim());
    if (invalidItem) {
      toast.error("Please specify a description for every listed item");
      return;
    }

    try {
      const created = gatePassService.createGatePass({
        type,
        requesterId: user?.id || "usr-emp",
        requesterName: user?.name || "Active Employee",
        requesterDept: user?.department || "Operations",
        requesterEmail: user?.email,
        destination,
        carrierType,
        vehicleNumber: vehicleNumber || undefined,
        driverName: driverName || undefined,
        driverPhone: driverPhone || undefined,
        items: items.map((it, idx) => ({ ...it, id: `it-${Date.now()}-${idx}` })),
        purpose,
        expectedReturnDate: type === "material_returnable" || type === "personal_exit" ? expectedReturnDate : undefined,
      });

      toast.success(`Gate Pass ${created.passNumber} issued successfully!`);
      onCreated();
      onClose();
    } catch {
      toast.error("Failed to generate gate pass");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Issue Gate Pass Requisition
              </h3>
              <p className="text-xs text-slate-400">
                Official security clearance for material movement or employee early departure
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Gate Pass Type Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Gate Pass Classification
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                {
                  type: "material_returnable",
                  label: "Returnable Material",
                  desc: "Assets leaving campus for repair, demo or testing that must return",
                },
                {
                  type: "material_non_returnable",
                  label: "Non-Returnable Material",
                  desc: "Consumables, scrap, promotional kits, or customer dispatches",
                },
                {
                  type: "personal_exit",
                  label: "Employee Exit Pass",
                  desc: "Field work, client meeting, doctor visit or half-day departure",
                },
              ].map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => setType(item.type as GatePassType)}
                  className={`flex flex-col items-start p-3 rounded-xl border text-left transition ${
                    type === item.type
                      ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/20 dark:border-indigo-500 dark:bg-indigo-950/30"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
                  }`}
                >
                  <span className="font-bold text-xs text-slate-900 dark:text-white">
                    {item.label}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-1 leading-snug">
                    {item.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Consignee / Destination & Carrier */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Destination / Consignee Address *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Dell Authorized Service Center, Indiranagar"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Transit / Carrier Mode
              </label>
              <select
                value={carrierType}
                onChange={(e: any) => setCarrierType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              >
                <option value="company_vehicle">Company Transport Vehicle</option>
                <option value="courier_logistics">Logistics / Courier (BlueDart/DHL)</option>
                <option value="personal_vehicle">Personal Vehicle</option>
                <option value="hand_carry">Hand Carry / Pedestrian</option>
              </select>
            </div>
          </div>

          {/* Vehicle & Driver (Optional) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Vehicle No. (if vehicle)
              </label>
              <input
                type="text"
                placeholder="e.g. KA-01-MJ-4412"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Driver / Courier Rep
              </label>
              <input
                type="text"
                placeholder="e.g. Rameshwar Rao"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Driver Contact Phone
              </label>
              <input
                type="text"
                placeholder="e.g. +91 98451 22391"
                value={driverPhone}
                onChange={(e) => setDriverPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          {/* Return Date if returnable */}
          {(type === "material_returnable" || type === "personal_exit") && (
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/20">
              <label className="block text-xs font-bold text-amber-900 dark:text-amber-200 mb-1">
                Mandatory Expected Return Date & Time *
              </label>
              <input
                type="datetime-local"
                required
                value={expectedReturnDate}
                onChange={(e) => setExpectedReturnDate(e.target.value)}
                className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none dark:border-amber-700 dark:bg-slate-800 dark:text-white"
              />
              <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-300">
                Security gate systems will automatically flag and notify when assets exceed this return schedule.
              </p>
            </div>
          )}

          {/* Operational Purpose */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Operational Purpose & Scope *
            </label>
            <textarea
              rows={2}
              required
              placeholder="e.g. Urgent motherboard hardware diagnosis and display repair under enterprise Dell support agreement."
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
            />
          </div>

          {/* Item Manifest Repeater */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Package size={14} className="text-indigo-600" />
                  Item Manifest ({items.length} {items.length === 1 ? "Item" : "Items"})
                </h4>
                <p className="text-[11px] text-slate-400">Specify model, serial number and asset tags</p>
              </div>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950 dark:text-indigo-300"
              >
                <Plus size={13} />
                <span>Add Item</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                      Item #{idx + 1}
                    </span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="text-slate-400 hover:text-rose-500 p-1"
                        title="Remove item"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        required
                        placeholder="Item Description & Model (e.g. Dell Precision 5570)"
                        value={item.itemName}
                        onChange={(e) => handleItemChange(idx, "itemName", e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, "quantity", Number(e.target.value))}
                        className="w-20 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                      <input
                        type="text"
                        placeholder="unit"
                        value={item.unit}
                        onChange={(e) => handleItemChange(idx, "unit", e.target.value)}
                        className="w-20 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Serial No (e.g. SN-DELL-882194)"
                      value={item.serialNumber}
                      onChange={(e) => handleItemChange(idx, "serialNumber", e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                    <input
                      type="text"
                      placeholder="Asset Tag (e.g. AST-BLR-0042)"
                      value={item.assetTag}
                      onChange={(e) => handleItemChange(idx, "assetTag", e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Submit Button */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-600/30 transition hover:from-indigo-700 hover:to-violet-700"
            >
              Submit Gate Pass
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
