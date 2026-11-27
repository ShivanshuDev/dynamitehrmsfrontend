"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check, Search, X } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  badge?: string;
  badgeColor?: string;
  colorDot?: string;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface CustomSelectProps {
  value?: string;
  onChange: (value: string) => void;
  options: (string | SelectOption)[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
  size?: "sm" | "md" | "lg";
  icon?: React.ReactNode;
  name?: string;
  required?: boolean;
  searchable?: boolean;
  usePortal?: boolean;
  id?: string;
}

export function CustomSelect({
  value,
  onChange,
  options,
  placeholder = "Select an option...",
  disabled = false,
  className = "",
  triggerClassName = "",
  menuClassName = "",
  size = "md",
  icon,
  name,
  required,
  searchable = false,
  usePortal = true,
  id,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState<{
    top?: number;
    bottom?: number;
    left: number;
    width: number;
    placeAbove: boolean;
  }>({
    top: 0,
    bottom: undefined,
    left: 0,
    width: 0,
    placeAbove: false,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Normalize options
  const normalizedOptions: SelectOption[] = useMemo(() => {
    return options.map((opt) => {
      if (typeof opt === "string") {
        return { value: opt, label: opt };
      }
      return opt;
    });
  }, [options]);

  const selectedOption = normalizedOptions.find((opt) => opt.value === value);

  // Filter options if searchable
  const filteredOptions = normalizedOptions.filter((opt) =>
    opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (opt.description && opt.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Position calculation for portal
  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const estimatedHeight = Math.min(filteredOptions.length * 40 + 20, 260);
    const placeAbove = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    const width = Math.max(rect.width, 200);
    let left = rect.left;
    if (typeof window !== "undefined" && left + width > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - width - 12);
    }

    setCoords({
      top: placeAbove ? undefined : rect.bottom + 6,
      bottom: placeAbove ? window.innerHeight - rect.top + 6 : undefined,
      left,
      width,
      placeAbove,
    });
  }, [filteredOptions.length]);

  const toggleDropdown = (e?: React.MouseEvent) => {
    if (disabled) return;
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!isOpen) {
      updatePosition();
      setSearchQuery("");
    }
    setIsOpen((prev) => !prev);
  };

  const handleSelect = (val: string) => {
    onChange(val);
    setIsOpen(false);
    setSearchQuery("");
    triggerRef.current?.focus();
  };

  // Recalculate position whenever isOpen changes to true
  useEffect(() => {
    if (isOpen) {
      updatePosition();
    }
  }, [isOpen, updatePosition]);

  // Close on outside click, scroll, resize, escape key
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      const isInsideTrigger = triggerRef.current?.contains(target);
      const isInsideMenu = menuRef.current?.contains(target);

      if (!isInsideTrigger && !isInsideMenu) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleScroll = (e: Event) => {
      if (menuRef.current && menuRef.current.contains(e.target as Node)) {
        return;
      }
      updatePosition();
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", updatePosition);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen, updatePosition]);

  // Size configurations
  const sizeStyles = {
    sm: "px-2.5 py-1.5 text-xs rounded-lg min-h-[32px]",
    md: "px-3.5 py-2.5 text-xs rounded-xl min-h-[40px]",
    lg: "px-4 py-3 text-sm rounded-2xl min-h-[46px]",
  };

  const badgeColorMap: Record<string, string> = {
    indigo: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    blue: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
    amber: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    rose: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
    purple: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800",
    slate: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  };

  const renderDropdownMenu = () => (
    <motion.div
      ref={menuRef}
      key="custom-select-menu"
      initial={{ opacity: 0, scale: 0.96, y: coords.placeAbove ? 4 : -4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: coords.placeAbove ? 4 : -4 }}
      transition={{ duration: 0.15, ease: "easeOut" }}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      style={
        usePortal
          ? {
              position: "fixed",
              top: coords.placeAbove ? "auto" : `${coords.top ?? 0}px`,
              bottom: coords.placeAbove ? `${coords.bottom ?? 0}px` : "auto",
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              zIndex: 99999,
            }
          : undefined
      }
      className={`rounded-2xl border border-slate-200/90 bg-white/95 p-1.5 shadow-2xl backdrop-blur-xl dark:border-slate-800/90 dark:bg-slate-900/95 dark:shadow-black/70 ring-1 ring-black/5 dark:ring-white/10 pointer-events-auto ${
        !usePortal ? "absolute left-0 mt-1.5 min-w-[200px] w-full z-50" : ""
      } ${menuClassName}`}
    >
      {/* Search Input if enabled */}
      {searchable && (
        <div className="mb-1.5 flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-800/60">
          <Search size={13} className="text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter options..."
            className="w-full bg-transparent text-xs text-slate-900 outline-none dark:text-white placeholder:text-slate-400"
            autoFocus
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X size={12} />
            </button>
          )}
        </div>
      )}

      {/* Option List */}
      <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-0.5 pr-0.5">
        {filteredOptions.length === 0 ? (
          <div className="py-4 text-center text-xs text-slate-400 font-medium">
            No matching options
          </div>
        ) : (
          filteredOptions.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                disabled={opt.disabled}
                onClick={() => handleSelect(opt.value)}
                className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition-all ${
                  opt.disabled
                    ? "opacity-40 cursor-not-allowed"
                    : isSelected
                    ? "bg-indigo-50 text-indigo-700 font-bold dark:bg-indigo-950/70 dark:text-indigo-300 shadow-xs"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  {/* Custom color dot */}
                  {opt.colorDot && (
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: opt.colorDot }}
                    />
                  )}

                  {/* Icon */}
                  {opt.icon && <span className="shrink-0">{opt.icon}</span>}

                  <div className="truncate">
                    <span className="block truncate">{opt.label}</span>
                    {opt.description && (
                      <span className="block text-[10px] text-slate-400 font-normal">
                        {opt.description}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {opt.badge && (
                    <span
                      className={`rounded-md border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                        badgeColorMap[opt.badgeColor || "indigo"] || badgeColorMap.indigo
                      }`}
                    >
                      {opt.badge}
                    </span>
                  )}
                  {isSelected && (
                    <div className="flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-white shadow-xs">
                      <Check size={11} strokeWidth={3} />
                    </div>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </motion.div>
  );

  return (
    <div className={`relative inline-block w-full ${className}`}>
      {/* Hidden input for standard HTML form compatibility */}
      {name && <input type="hidden" name={name} value={value || ""} required={required} />}

      {/* Trigger Button */}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        onClick={toggleDropdown}
        onMouseDown={(e) => e.stopPropagation()}
        className={`group flex w-full items-center justify-between gap-2.5 border transition-all text-left outline-none ${
          sizeStyles[size]
        } ${
          disabled
            ? "cursor-not-allowed opacity-50 bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400"
            : isOpen
            ? "border-indigo-600 bg-white ring-2 ring-indigo-500/20 dark:border-indigo-500 dark:bg-slate-800/90 shadow-xs"
            : "border-slate-200/90 bg-slate-50/70 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-800/60 dark:hover:border-slate-700 dark:hover:bg-slate-800/90"
        } ${triggerClassName}`}
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          {icon && <span className="text-slate-400 dark:text-slate-500 shrink-0">{icon}</span>}

          {selectedOption?.colorDot && (
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: selectedOption.colorDot }}
            />
          )}

          {selectedOption?.icon && <span className="shrink-0">{selectedOption.icon}</span>}

          <span
            className={`block truncate font-semibold ${
              selectedOption
                ? "text-slate-900 dark:text-white"
                : "text-slate-400 dark:text-slate-500 font-normal"
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {selectedOption?.badge && (
            <span
              className={`rounded-md border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                badgeColorMap[selectedOption.badgeColor || "indigo"]
              }`}
            >
              {selectedOption?.badge}
            </span>
          )}
          <ChevronDown
            size={14}
            className={`text-slate-400 transition-transform duration-200 ease-out group-hover:text-slate-600 dark:group-hover:text-slate-200 ${
              isOpen ? "rotate-180 text-indigo-600 dark:text-indigo-400" : ""
            }`}
          />
        </div>
      </button>

      {/* Floating Menu Popover */}
      {usePortal && mounted && typeof document !== "undefined" ? (
        createPortal(
          <AnimatePresence>
            {isOpen && renderDropdownMenu()}
          </AnimatePresence>,
          document.body
        )
      ) : (
        <AnimatePresence>
          {isOpen && renderDropdownMenu()}
        </AnimatePresence>
      )}
    </div>
  );
}

export default CustomSelect;
