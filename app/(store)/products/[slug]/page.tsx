import type { Metadata } from "next";
import { Banknote, MapPin, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Price } from "@/components/store/price";
import { ProductGallery } from "@/components/store/product-gallery";
import { ProductGrid } from "@/components/store/product-grid";
import { ProductPurchase } from "@/components/store/product-purchase";
import { ProductReviews, Stars } from "@/components/store/product-reviews";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/misc";
import { Skeleton } from "@/components/ui/primitives";
import { getProduct, getRelated, getReviews, getSettings } from "@/services/catalog";
import { absoluteUrl } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return { title: "Product not found" };
  return {
    title: p.name,
    description: p.shortDescription || p.description.slice(0, 160),
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, url: `/products/${p.slug}`, type: "website", images: p.images.slice(0, 1).map((i) => ({ url: i.url })) },
  };
}

async function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProduct(slug), getSettings()]);
  if (!product) notFound();
  const category = typeof product.category === "object" ? product.category : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    url: absoluteUrl(`/products/${product.slug}`),
    image: product.images.map((i) => i.url),
    description: product.shortDescription || product.description,
    brand: { "@type": "Brand", name: settings.storeName },
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: product.salePrice && product.salePrice < product.price ? product.salePrice : product.price,
      availability: product.totalStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(product.ratingCount ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.ratingAverage, reviewCount: product.ratingCount } } : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="mb-6 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span className="mx-2">/</span>
        {category && (
          <>
            <Link href={`/category/${category.slug}`} className="hover:text-foreground">{category.name}</Link>
            <span className="mx-2">/</span>
          </>
        )}
        <span className="text-foreground">{product.name}</span>
      </nav>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,540px)_minmax(0,520px)] lg:justify-center lg:gap-16">
        <div className="mx-auto w-full max-w-[560px] lg:sticky lg:top-28 lg:self-start">
          <ProductGallery images={product.images} name={product.name} />
        </div>
        <div>
          {category && <p className="eyebrow">{category.name}</p>}
          <h1 className="mt-2 font-display text-3xl leading-tight tracking-tight md:text-4xl">{product.name}</h1>
          <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
            {product.ratingCount > 0 && (
              <a href="#reviews" className="flex items-center gap-1.5 hover:text-foreground">
                <Stars value={product.ratingAverage} /> {product.ratingAverage.toFixed(1)} ({product.ratingCount})
              </a>
            )}
            <span>SKU: {product.sku}</span>
          </div>
          <Price price={product.price} salePrice={product.salePrice} size="lg" showBadge className="mt-5" />
          <p className="mt-1 text-xs text-muted-foreground">Inclusive of all taxes. Prices in PKR.</p>
          {product.shortDescription && <p className="mt-5 leading-relaxed text-foreground/85">{product.shortDescription}</p>}

          <div className="mt-8">
            <ProductPurchase product={product} />
          </div>

          <ul className="mt-8 grid grid-cols-2 gap-4 rounded-xl border bg-white p-5 text-xs">
            <li className="flex gap-2.5"><Truck className="size-4 shrink-0 text-accent" /> Free delivery over Rs {settings.freeShippingThreshold.toLocaleString("en-PK")}</li>
            <li className="flex gap-2.5"><Banknote className="size-4 shrink-0 text-accent" /> Cash on Delivery available</li>
            <li className="flex gap-2.5"><RotateCcw className="size-4 shrink-0 text-accent" /> Free size exchange in 14 days</li>
            {settings.onlinePaymentEnabled ? (
              <li className="flex gap-2.5"><ShieldCheck className="size-4 shrink-0 text-accent" /> Secure checkout with Safepay</li>
            ) : (
              <li className="flex gap-2.5"><MapPin className="size-4 shrink-0 text-accent" /> Delivered across Pakistan</li>
            )}
          </ul>

          <Tabs defaultValue="details" className="mt-10">
            <TabsList>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="specs">Specifications</TabsTrigger>
              <TabsTrigger value="delivery">Delivery</TabsTrigger>
              <TabsTrigger value="returns">Returns</TabsTrigger>
            </TabsList>
            <TabsContent value="details">
              <div className="whitespace-pre-line text-sm leading-relaxed text-foreground/85">{product.description}</div>
            </TabsContent>
            <TabsContent value="specs">
              <dl className="divide-y text-sm">
                {product.material && (
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">Material</dt>
                    <dd className="text-right">{product.material}</dd>
                  </div>
                )}
                {product.attributes.map((a) => (
                  <div key={a.name} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-muted-foreground">{a.name}</dt>
                    <dd className="text-right">{a.value}</dd>
                  </div>
                ))}
              </dl>
            </TabsContent>
            <TabsContent value="delivery">
              <p className="text-sm leading-relaxed text-foreground/85">{settings.deliveryInfo}</p>
              <p className="mt-3 text-sm text-foreground/85">
                Standard delivery: Rs {settings.shippingFee.toLocaleString("en-PK")}. Free on orders over Rs{" "}
                {settings.freeShippingThreshold.toLocaleString("en-PK")}.
              </p>
            </TabsContent>
            <TabsContent value="returns">
              <p className="text-sm leading-relaxed text-foreground/85">{settings.returnPolicy}</p>
              <p className="mt-3 text-sm leading-relaxed text-foreground/85">{settings.exchangePolicy}</p>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}

async function Reviews({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return null;
  const r = await getReviews(product._id);
  return (
    <ProductReviews
      productId={product._id}
      productSlug={product.slug}
      average={product.ratingAverage}
      count={product.ratingCount}
      reviews={r.items}
      distribution={r.distribution}
    />
  );
}

async function Related({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const items = await getRelated(slug);
  if (!items.length) return null;
  return (
    <section>
      <h2 className="mb-8 font-display text-3xl">You may also like</h2>
      <ProductGrid products={items} />
    </section>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,540px)_minmax(0,520px)] lg:justify-center lg:gap-16">
      <Skeleton className="mx-auto aspect-square w-full max-w-[560px] rounded-xl" />
      <div className="space-y-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <div className="container-page py-8 md:py-12">
      <Suspense fallback={<DetailSkeleton />}>
        <ProductDetail params={params} />
      </Suspense>
      <div className="mt-24">
        <Suspense fallback={<Skeleton className="h-64 w-full" />}>
          <Reviews params={params} />
        </Suspense>
      </div>
      <div className="mt-24">
        <Suspense fallback={null}>
          <Related params={params} />
        </Suspense>
      </div>
    </div>
  );
}
