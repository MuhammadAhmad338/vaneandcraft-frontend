import type { CategoryDTO, ReviewDTO } from "@/types/api";
import { Banknote, RotateCcw, Star, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { formatPKR } from "@/lib/utils";
import heroImage from "@/public/images/hero.jpg";

export function Hero({ tagline }: { tagline?: string }) {
  return (
    <section className="relative bg-[#d6d2c7]">
      {/* Phones: the whole photo on top, text below on the photo's own floor colour.
          Desktop: the photo at its natural 16:9 shape, text over the open space on its left. */}
      <div className="relative aspect-[16/9] overflow-hidden md:max-h-[calc(100svh-100px)] md:min-h-[460px] md:w-full">
        <Image
          src={heroImage}
          alt="Brown leather cap-toe oxford shoes on a display plinth"
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="object-cover object-[center_65%]"
        />
        {/* Blends the photo's bottom edge into the text area on phones (no visible seam). */}
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-b from-transparent to-[#d6d2c7] md:hidden" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-[#d6d2c7]/70 via-[#d6d2c7]/10 to-transparent md:block" />
      </div>
      <div className="md:absolute md:inset-0 md:flex md:items-center">
        <div className="container-page pb-10 pt-6 md:py-0">
          <div className="max-w-md">
            <h1 className="font-display text-4xl leading-[1.05] tracking-tight text-[#1f1a16] md:text-6xl">Shoes made to last</h1>
            {tagline && <p className="mt-4 text-[#1f1a16]/75 md:text-lg">{tagline}</p>}
            <Button size="lg" className="mt-7" asChild>
              <Link href="/products">Shop now</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustBar({ freeShippingThreshold }: { freeShippingThreshold: number }) {
  const items = [
    { Icon: Banknote, text: "Cash on Delivery" },
    { Icon: Truck, text: freeShippingThreshold ? `Free delivery over ${formatPKR(freeShippingThreshold)}` : "Delivery across Pakistan" },
    { Icon: RotateCcw, text: "Easy size exchanges" },
  ];
  return (
    <section className="border-b">
      <ul className="container-page flex flex-wrap items-center justify-center gap-x-10 gap-y-3 py-5 text-sm text-muted-foreground">
        {items.map(({ Icon, text }) => (
          <li key={text} className="flex items-center gap-2">
            <Icon className="size-4 text-foreground" />
            {text}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CategoryTiles({ categories }: { categories: CategoryDTO[] }) {
  if (!categories.length) return null;
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
      {categories.map((c) => (
        <Link key={c._id} href={`/category/${c.slug}`} className="group">
          <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
            {c.image?.url && (
              <Image
                src={c.image.url}
                alt={c.image.alt || c.name}
                fill
                sizes="(min-width: 1024px) 16vw, (min-width: 768px) 33vw, 50vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            )}
          </div>
          <p className="mt-3 text-sm font-medium">{c.name}</p>
        </Link>
      ))}
    </div>
  );
}

/** Real customer reviews (approved, 4–5 stars). Hidden until there are some. */
export function Testimonials({ reviews }: { reviews: ReviewDTO[] }) {
  if (!reviews.length) return null;
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {reviews.map((r) => (
        <figure key={r._id} className="rounded-lg border p-6">
          <div className="flex gap-0.5" aria-label={`${r.rating} out of 5`}>
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} className={i < r.rating ? "size-4 fill-foreground text-foreground" : "size-4 text-border"} />
            ))}
          </div>
          <blockquote className="mt-4 leading-relaxed">“{r.comment}”</blockquote>
          <figcaption className="mt-4 text-sm text-muted-foreground">
            {r.name}
            {typeof r.product === "object" && r.product && (
              <>
                {" · "}
                <Link href={`/products/${r.product.slug}`} className="hover:text-foreground">
                  {r.product.name}
                </Link>
              </>
            )}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
