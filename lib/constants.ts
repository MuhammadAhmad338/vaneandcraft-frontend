import type { OrderStatus, PaymentStatus, Permission } from "@/types/api";

export const PROVINCES = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Gilgit-Baltistan",
  "Azad Jammu & Kashmir",
] as const;

export const MAJOR_CITIES = [
  "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta",
  "Sialkot", "Gujranwala", "Hyderabad", "Bahawalpur", "Sargodha", "Abbottabad", "Sukkur", "Mardan",
];

export const ORDER_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];

export const STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "processing", "cancelled"],
  confirmed: ["processing", "shipped", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered", "returned"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

export const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  confirmed: "bg-sky-50 text-sky-800 ring-sky-200",
  processing: "bg-indigo-50 text-indigo-800 ring-indigo-200",
  shipped: "bg-violet-50 text-violet-800 ring-violet-200",
  delivered: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  cancelled: "bg-stone-100 text-stone-600 ring-stone-200",
  returned: "bg-rose-50 text-rose-800 ring-rose-200",
};

export const PAYMENT_STATUS_STYLE: Record<PaymentStatus, string> = {
  unpaid: "bg-stone-100 text-stone-700 ring-stone-200",
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  paid: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  failed: "bg-rose-50 text-rose-800 ring-rose-200",
  refunded: "bg-sky-50 text-sky-800 ring-sky-200",
};

export const COURIERS = ["TCS", "Leopards", "M&P", "PostEx", "Trax", "BlueEx", "Call Courier", "Pakistan Post"];

/** EU sizing (what Pakistani retailers use) with UK/US and foot length in cm. */
export const SIZE_GUIDE = [
  { eu: "39", uk: "5.5", us: "6.5", cm: "24.6" },
  { eu: "40", uk: "6.5", us: "7.5", cm: "25.4" },
  { eu: "41", uk: "7", us: "8", cm: "25.9" },
  { eu: "42", uk: "8", us: "9", cm: "26.7" },
  { eu: "43", uk: "9", us: "10", cm: "27.5" },
  { eu: "44", uk: "9.5", us: "10.5", cm: "28.2" },
  { eu: "45", uk: "10.5", us: "11.5", cm: "29.0" },
];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "best_selling", label: "Best selling" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
];

export const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  order_manager: "Order Manager",
  inventory_manager: "Inventory Manager",
  customer: "Customer",
};

export type NavPermission = Permission;
