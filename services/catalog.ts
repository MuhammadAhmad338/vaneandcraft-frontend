import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { CategoryDTO, Paginated, ProductDTO, ReviewDTO, StoreSettingsDTO } from "@/types/api";

/**
 * Server-side catalog reads, cached with "use cache" so storefront pages prerender into the
 * static shell and revalidate every minute (browser keeps them 5 minutes). Admin mutations call updateTag("catalog") via a
 * Server Action for immediate refresh.
 */
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/api${path}`, { headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch (e) {
    console.error(`[catalog] GET ${path} failed:`, (e as Error).message);
    return null;
  }
}

// stale must be >= 5 minutes, or Next.js leaves this data out of the shared App Shell used for
// instant client navigations (reported as "encountered URL data during prerendering").
// Admin saves still refresh immediately via updateTag("catalog"); the server re-fetches every minute.
const catalogLife = { stale: 300, revalidate: 60, expire: 3600 };

export const DEFAULT_SETTINGS: StoreSettingsDTO = {
  storeName: "Vane & Craft",
  tagline: "Handcrafted footwear, made in Pakistan.",
  social: {},
  shippingFee: 250,
  freeShippingThreshold: 7500,
  returnPolicy: "",
  exchangePolicy: "",
  deliveryInfo: "",
  taxEnabled: false,
  taxRate: 0,
  currency: "PKR",
  announcement: { enabled: false, text: "" },
  lowStockThreshold: 5,
};

export async function getSettings(): Promise<StoreSettingsDTO> {
  "use cache";
  cacheLife(catalogLife);
  cacheTag("catalog", "settings");
  return (await get<StoreSettingsDTO>("/settings")) ?? DEFAULT_SETTINGS;
}

export async function getCategories(): Promise<CategoryDTO[]> {
  "use cache";
  cacheLife(catalogLife);
  cacheTag("catalog");
  return (await get<CategoryDTO[]>("/categories")) ?? [];
}

export type ProductQuery = Record<string, string | undefined>;

export async function getProducts(query: ProductQuery): Promise<Paginated<ProductDTO>> {
  "use cache";
  cacheLife(catalogLife);
  cacheTag("catalog");
  const qs = new URLSearchParams(Object.entries(query).filter(([, v]) => v) as [string, string][]).toString();
  return (
    (await get<Paginated<ProductDTO>>(`/products${qs ? `?${qs}` : ""}`)) ?? {
      items: [],
      page: 1,
      limit: 12,
      total: 0,
      totalPages: 1,
    }
  );
}

export async function getProduct(slug: string): Promise<ProductDTO | null> {
  "use cache";
  cacheLife(catalogLife);
  cacheTag("catalog", `product:${slug}`);
  return get<ProductDTO>(`/products/${encodeURIComponent(slug)}`);
}

export async function getRelated(slug: string): Promise<ProductDTO[]> {
  "use cache";
  cacheLife(catalogLife);
  cacheTag("catalog");
  return (await get<ProductDTO[]>(`/products/${encodeURIComponent(slug)}/related`)) ?? [];
}

export async function getFacets(): Promise<{ minPrice: number; maxPrice: number; sizes: string[] }> {
  "use cache";
  cacheLife(catalogLife);
  cacheTag("catalog");
  return (await get("/products/facets")) ?? { minPrice: 0, maxPrice: 0, sizes: [] };
}

export async function getFeaturedReviews() {
  "use cache";
  cacheLife(catalogLife);
  cacheTag("catalog", "reviews");
  return (await get<ReviewDTO[]>("/reviews/featured")) ?? [];
}

export async function getReviews(productId: string) {
  "use cache";
  cacheLife(catalogLife);
  cacheTag("catalog", "reviews");
  return (
    (await get<Paginated<ReviewDTO> & { distribution: { rating: number; count: number }[] }>(
      `/products/${productId}/reviews?limit=20`,
    )) ?? { items: [], total: 0, page: 1, limit: 20, totalPages: 1, distribution: [] }
  );
}
