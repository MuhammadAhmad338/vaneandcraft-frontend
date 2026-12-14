import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { absoluteUrl } from "@/lib/site";
import { getCategories, getProducts } from "@/services/catalog";

const POLICY_TOPICS = ["shipping", "returns", "exchange", "size-guide", "privacy", "terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const categories = await getCategories();
  const products = [];
  for (let page = 1; page <= 50; page++) {
    const r = await getProducts({ limit: "100", page: String(page), sort: "newest" });
    products.push(...r.items);
    if (page >= r.totalPages) break;
  }

  return [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/products"), changeFrequency: "daily", priority: 0.9 },
    ...categories.map((c) => ({ url: absoluteUrl(`/category/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({
      url: absoluteUrl(`/products/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
      images: p.images.slice(0, 1).map((i) => i.url),
    })),
    ...POLICY_TOPICS.map((t) => ({ url: absoluteUrl(`/policies/${t}`), changeFrequency: "monthly" as const, priority: 0.3 })),
    { url: absoluteUrl("/track-order"), changeFrequency: "yearly", priority: 0.2 },
  ];
}
