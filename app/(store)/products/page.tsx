import type { Metadata } from "next";
import { ProductListing } from "@/components/store/product-listing";

export const metadata: Metadata = {
  title: "Shop all shoes",
  description: "Browse handcrafted formal shoes, loafers, sneakers, boots and sandals. Cash on delivery across Pakistan.",
};

export default function ProductsPage({ searchParams }: PageProps<"/products">) {
  return (
    <div className="container-page py-10 md:py-14">
      <header className="mb-8">
        <p className="eyebrow">The collection</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight md:text-5xl">All shoes</h1>
      </header>
      <ProductListing searchParams={searchParams} basePath="/products" />
    </div>
  );
}
