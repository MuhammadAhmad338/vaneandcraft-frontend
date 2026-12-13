import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const pkr = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 });

/** Formats a PKR amount as "Rs 12,900". */
export function formatPKR(amount: number | null | undefined) {
  return `Rs ${pkr.format(Math.round(amount ?? 0))}`;
}

export function effectivePrice(p: { price: number; salePrice?: number | null }) {
  return p.salePrice != null && p.salePrice > 0 && p.salePrice < p.price ? p.salePrice : p.price;
}

export function discountPercent(p: { price: number; salePrice?: number | null }) {
  const e = effectivePrice(p);
  return e < p.price ? Math.round(((p.price - e) / p.price) * 100) : 0;
}

export function formatDate(d: string | Date, opts: Intl.DateTimeFormatOptions = { dateStyle: "medium" }) {
  return new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", ...opts }).format(new Date(d));
}

export function formatDateTime(d: string | Date) {
  return formatDate(d, { dateStyle: "medium", timeStyle: "short" });
}

export function titleCase(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function buildQuery(params: Record<string, string | number | boolean | undefined | null>) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") q.set(k, String(v));
  const s = q.toString();
  return s ? `?${s}` : "";
}
