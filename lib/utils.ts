export { cn } from "cn";

export type CurrencyCode = "USD" | "INR" | "EUR" | "GBP" | "AED";

export const FX_RATES_TO_INR: Record<CurrencyCode, number> = {
  INR: 1,
  USD: 86.5,
  EUR: 91.2,
  GBP: 109.8,
  AED: 23.5,
};

export function convertCurrency(amountInINR: number, target: CurrencyCode = "INR"): number {
  const rate = FX_RATES_TO_INR[target] || 1;
  return target === "INR" ? amountInINR : amountInINR / rate;
}

export function formatCurrency(
  amount: number | string | undefined | null,
  currency: CurrencyCode = "INR"
): string {
  const numericAmount =
    typeof amount === "number"
      ? isNaN(amount)
        ? 0
        : amount
      : typeof amount === "string"
      ? isNaN(Number(amount))
        ? 0
        : Number(amount)
      : 0;

  if (currency === "INR") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(numericAmount);
  }

  const localeMap: Record<CurrencyCode, string> = {
    INR: "en-IN",
    USD: "en-US",
    EUR: "de-DE",
    GBP: "en-GB",
    AED: "ar-AE",
  };

  return new Intl.NumberFormat(localeMap[currency] || "en-US", {
    style: "currency",
    currency: currency,
    maximumFractionDigits: 2,
  }).format(numericAmount);
}

export function formatDate(dateInput: number | string | Date | undefined | null): string {
  if (!dateInput) return "N/A";
  let timestamp: number;
  if (typeof dateInput === "number") {
    timestamp = dateInput;
  } else if (typeof dateInput === "string") {
    const num = Number(dateInput);
    if (!isNaN(num) && num > 10000000000) {
      timestamp = num;
    } else {
      timestamp = new Date(dateInput).getTime();
    }
  } else if (dateInput instanceof Date) {
    timestamp = dateInput.getTime();
  } else {
    return "N/A";
  }

  if (isNaN(timestamp)) return "N/A";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(timestamp));
}

export function formatTime(timeInput: number | string | Date | undefined | null): string {
  if (!timeInput) return "--:--";
  let timestamp: number;
  if (typeof timeInput === "number") {
    timestamp = timeInput;
  } else if (typeof timeInput === "string") {
    const num = Number(timeInput);
    if (!isNaN(num) && num > 10000000000) {
      timestamp = num;
    } else {
      return timeInput;
    }
  } else if (timeInput instanceof Date) {
    timestamp = timeInput.getTime();
  } else {
    return "--:--";
  }

  if (isNaN(timestamp)) return "--:--";
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(timestamp));
}

export function getInitials(name: string = ""): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function getStatusBadgeClass(status: string): string {
  switch (status.toLowerCase().replace(/[\s_]/g, "")) {
    case "active":
    case "present":
    case "approved":
    case "completed":
    case "paid":
      return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800";
    case "onleave":
    case "onhold":
    case "pending":
    case "pendingpassword":
    case "halfday":
    case "inprogress":
      return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800";
    case "fired":
    case "terminated":
    case "rejected":
    case "cancelled":
    case "absent":
      return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800";
    case "resigned":
      return "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-800";
    case "disabled":
    case "inactive":
      return "bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800/80 dark:text-slate-400 dark:border-slate-700";
    case "late":
      return "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-400 dark:border-orange-800";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
  }
}
