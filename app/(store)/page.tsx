import { ProductGrid } from "@/components/store/product-grid";
import { SectionHeading } from "@/components/store/section-heading";
import {
  CategoryTiles,
  Hero,
  Testimonials,
  TrustBar,
} from "@/components/store/home-sections";
import {
  getCategories,
  getFeaturedReviews,
  getProducts,
  getSettings,
} from "@/services/catalog";

export default async function HomePage() {
  const [settings, categories, bestSellers, newArrivals, reviews] =
    await Promise.all([
      getSettings(),
      getCategories(),
      getProducts({ sort: "best_selling", limit: "8" }),
      getProducts({ newArrival: "true", sort: "newest", limit: "4" }),
      getFeaturedReviews(),
    ]);

  const hasContent =
    categories.length > 0 || bestSellers.items.length > 0 || reviews.length > 0;

  return (
    <>
      <Hero tagline={settings.tagline} />
      <TrustBar freeShippingThreshold={settings.freeShippingThreshold} />

      {hasContent && (
        <div className="space-y-20 py-16">
          {categories.length > 0 && (
            <section className="container-page">
              <SectionHeading title="Shop by category" href="/products" />
              <CategoryTiles categories={categories} />
            </section>
          )}

          {newArrivals.items.length > 0 && (
            <section className="container-page">
              <SectionHeading
                title="New arrivals"
                href="/products?newArrival=true"
              />
              <ProductGrid products={newArrivals.items} />
            </section>
          )}

          {bestSellers.items.length > 0 && (
            <section className="container-page">
              <SectionHeading
                title="Best sellers"
                href="/products?sort=best_selling"
              />
              <ProductGrid products={bestSellers.items} />
            </section>
          )}

          {reviews.length > 0 && (
            <section className="container-page">
              <SectionHeading title="What customers say" />
              <Testimonials reviews={reviews} />
            </section>
          )}
        </div>
      )}
    </>
  );
}
