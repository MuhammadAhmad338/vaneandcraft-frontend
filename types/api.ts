/**
 * Types for the JSON the backend API returns (backend/src/models).
 * Type-only module: import with `import type` so nothing is emitted at runtime.
 */

export type Role = "customer" | "super_admin" | "admin" | "order_manager" | "inventory_manager";
export type AdminRole = Exclude<Role, "customer">;

export type Permission =
  | "dashboard:view"
  | "products:read"
  | "products:write"
  | "products:delete"
  | "categories:write"
  | "inventory:read"
  | "inventory:write"
  | "orders:read"
  | "orders:write"
  | "customers:read"
  | "customers:write"
  | "coupons:write"
  | "reviews:moderate"
  | "settings:write"
  | "staff:manage";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";

export type PaymentMethod = "cod" | "safepay";
export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";
export type DiscountType = "percentage" | "fixed";
export type ReviewStatus = "pending" | "approved" | "rejected";
export type InventoryReason =
  | "order_placed"
  | "order_cancelled"
  | "order_returned"
  | "payment_failed"
  | "manual_adjustment"
  | "restock"
  | "initial";

export interface ImageAsset {
  url: string;
  publicId?: string;
  alt?: string;
}

export interface SizeVariant {
  size: string;
  stock: number;
  sku?: string;
}

export interface ProductAttribute {
  name: string;
  value: string;
}

export interface CategoryDTO {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: ImageAsset;
  isActive: boolean;
  sortOrder: number;
  productCount?: number;
}

export interface ProductDTO {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  shortDescription?: string;
  category: CategoryDTO | string;
  images: ImageAsset[];
  price: number;
  salePrice?: number | null;
  variants: SizeVariant[];
  attributes: ProductAttribute[];
  material?: string;
  isPublished: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  soldCount: number;
  ratingAverage: number;
  ratingCount: number;
  totalStock: number;
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AddressDTO {
  _id?: string;
  label?: string;
  fullName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode?: string;
  isDefault?: boolean;
}

export interface OrderItemDTO {
  product: string;
  name: string;
  slug: string;
  sku: string;
  size: string;
  price: number;
  quantity: number;
  image?: string;
  lineTotal: number;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  note?: string;
  at: string;
  by?: string;
}

export interface OrderDTO {
  _id: string;
  orderNumber: string;
  user?: string | null;
  customer: { fullName: string; phone: string; email: string };
  shippingAddress: {
    province: string;
    city: string;
    address: string;
    postalCode?: string;
  };
  notes?: string;
  items: OrderItemDTO[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  couponCode?: string;
  currency: "PKR";
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  statusHistory: OrderStatusEvent[];
  courier?: string;
  trackingNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartLine {
  productId: string;
  size: string;
  quantity: number;
}

export interface CartItemDTO extends CartLine {
  name: string;
  slug: string;
  image?: string;
  price: number;
  originalPrice: number;
  stock: number;
  available: boolean;
}

export interface CartQuote {
  items: CartItemDTO[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  coupon?: { code: string; discountType: DiscountType; value: number } | null;
  couponError?: string | null;
  freeShippingThreshold: number;
}

export interface UserDTO {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  permissions: Permission[];
  isBlocked: boolean;
  createdAt: string;
}

export interface ReviewDTO {
  _id: string;
  product: string | { _id: string; name: string; slug: string };
  user?: string;
  name: string;
  rating: number;
  title?: string;
  comment: string;
  status: ReviewStatus;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface CouponDTO {
  _id: string;
  code: string;
  description?: string;
  discountType: DiscountType;
  value: number;
  minOrderAmount: number;
  maxDiscount?: number | null;
  expiresAt?: string | null;
  usageLimit?: number | null;
  usedCount: number;
  perUserLimit?: number | null;
  isActive: boolean;
  createdAt: string;
}

export interface StoreSettingsDTO {
  storeName: string;
  logo?: ImageAsset;
  tagline?: string;
  contactEmail?: string;
  contactPhone?: string;
  whatsappNumber?: string;
  address?: string;
  social: { instagram?: string; facebook?: string; tiktok?: string; youtube?: string };
  shippingFee: number;
  freeShippingThreshold: number;
  returnPolicy: string;
  exchangePolicy: string;
  deliveryInfo: string;
  taxEnabled: boolean;
  taxRate: number;
  currency: "PKR";
  announcement: { enabled: boolean; text: string; link?: string };
  lowStockThreshold: number;
  /** Read-only: true when Safepay keys are configured on the API. */
  onlinePaymentEnabled?: boolean;
}

export interface InventoryTransactionDTO {
  _id: string;
  product: { _id: string; name: string; sku: string } | string;
  size: string;
  change: number;
  stockAfter: number;
  reason: InventoryReason;
  note?: string;
  order?: string;
  by?: { _id: string; name: string } | string;
  createdAt: string;
}

export interface DashboardStats {
  range: { from: string; to: string };
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalCustomers: number;
  totalProducts: number;
  lowStockProducts: { _id: string; name: string; sku: string; size: string; stock: number }[];
  recentOrders: Pick<OrderDTO, "_id" | "orderNumber" | "customer" | "total" | "status" | "paymentStatus" | "createdAt">[];
  bestSellers: { _id: string; name: string; image?: string; quantity: number; revenue: number }[];
  revenueSeries: { date: string; revenue: number; orders: number }[];
  statusBreakdown: { status: OrderStatus; count: number }[];
  paymentBreakdown: { method: PaymentMethod; count: number; revenue: number }[];
  averageOrderValue: number;
}

export interface ApiErrorBody {
  message: string;
  errors?: Record<string, string[]>;
}
