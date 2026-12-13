import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { CategoryDTO, Paginated, ProductDTO, ReviewDTO, StoreSettingsDTO } from "@/types/api";

/**
 * Server-side catalog reads, cached with "use cache" so storefront pages prerender into the
 * static shell and revalidate every minute (browser keeps them 5 minutes). Admin mutations call updateTag("catalog") via a
 * Server Action for immediate refresh.
 */
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";

type Fetched<T> = { data: T | null; ok: boolean };

/**
 * GET from the API. `ok` is false only when the API couldn't be reached or answered 5xx, so callers
 * can avoid caching an outage as if it were real (empty) data. A 404 is a real answer (ok: true).
 * Retries once after a short pause to ride out brief blips such as an API restart.
 */
async function get<T>(path: string): Promise<Fetched<T>> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(`${BACKEND_URL}/api${path}`, { headers: { Accept: "application/json" } });
      if (res.status >= 500) throw new Error(`HTTP ${res.status}`);
      if (!res.ok) return { data: null, ok: true };
      return { data: (await res.json()) as T, ok: true };
    } catch (e) {
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 400));
        continue;
      }
      console.error(`[catalog] GET ${path} failed:`, (e as Error).message);
      return { data: null, ok: false };
    }
  }
}

const catalogLife = { stale: 300, revalidate: 60, expire: 3600 };
// When the API is unreachable, keep the fallback only briefly so pages recover as soon as it's back
// (instead of showing an empty catalog for minutes).
const failedLife = { stale: 0, revalidate: 5, expire: 30 };
// During `next build` a failed fetch must keep the normal lifetime: a short one would turn the page into
// runtime data and fail the build when the API isn't running. It still refreshes after `revalidate`.
const isBuild = process.env.NEXT_PHASE === "phase-production-build";
const lifeFor = (ok: boolean) => (ok || isBuild ? catalogLife : failedLife);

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
  cacheTag("catalog", "settings");
  const r = await get<StoreSettingsDTO>("/settings");
  cacheLife(lifeFor(r.ok));
  return r.data ?? DEFAULT_SETTINGS;
}

export async function getCategories(): Promise<CategoryDTO[]> {
  "use cache";
  cacheTag("catalog");
  const r = await get<CategoryDTO[]>("/categories");
  cacheLife(lifeFor(r.ok));
  return r.data ?? [];
}

export type ProductQuery = Record<string, string | undefined>;

export async function getProducts(query: ProductQuery): Promise<Paginated<ProductDTO>> {
  "use cache";
  cacheTag("catalog");
  const qs = new URLSearchParams(Object.entries(query).filter(([, v]) => v) as [string, string][]).toString();
  const r = await get<Paginated<ProductDTO>>(`/products${qs ? `?${qs}` : ""}`);
  cacheLife(lifeFor(r.ok));
  return r.data ?? { items: [], page: 1, limit: 12, total: 0, totalPages: 1 };
}

export async function getProduct(slug: string): Promise<ProductDTO | null> {
  "use cache";
  cacheTag("catalog", `product:${slug}`);
  const r = await get<ProductDTO>(`/products/${encodeURIComponent(slug)}`);
  cacheLife(lifeFor(r.ok));
  return r.data;
}

export async function getRelated(slug: string): Promise<ProductDTO[]> {
  "use cache";
  cacheTag("catalog");
  const r = await get<ProductDTO[]>(`/products/${encodeURIComponent(slug)}/related`);
  cacheLife(lifeFor(r.ok));
  return r.data ?? [];
}

export async function getFacets(): Promise<{ minPrice: number; maxPrice: number; sizes: string[] }> {
  "use cache";
  cacheTag("catalog");
  const r = await get<{ minPrice: number; maxPrice: number; sizes: string[] }>("/products/facets");
  cacheLife(lifeFor(r.ok));
  return r.data ?? { minPrice: 0, maxPrice: 0, sizes: [] };
}

export async function getFeaturedReviews() {
  "use cache";
  cacheTag("catalog", "reviews");
  const r = await get<ReviewDTO[]>("/reviews/featured");
  cacheLife(lifeFor(r.ok));
  return r.data ?? [];
}

export async function getReviews(productId: string) {
  "use cache";
  cacheTag("catalog", "reviews");
  const r = await get<Paginated<ReviewDTO> & { distribution: { rating: number; count: number }[] }>(`/products/${productId}/reviews?limit=20`);
  cacheLife(lifeFor(r.ok));
  return r.data ?? { items: [], total: 0, page: 1, limit: 20, totalPages: 1, distribution: [] };
}
