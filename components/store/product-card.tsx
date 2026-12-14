"use client";

import type { ProductDTO } from "@/types/api";
import { Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useWishlist } from "@/hooks/use-wishlist";
import { cn, discountPercent } from "@/lib/utils";
import { Price } from "./price";

export function ProductCard({ product, priority = false }: { product: ProductDTO; priority?: boolean }) {
  const { has, toggle } = useWishlist();
  const pct = discountPercent(product);
  const inStock = product.variants.filter((v) => v.stock > 0);
  const soldOut = inStock.length === 0;
  const lowStock = !soldOut && product.totalStock <= 5;
  const saved = has(product._id);
  const [primary, secondary] = product.images;

  return (
    <article className="group relative flex flex-col">
      <Link href={`/products/${product.slug}`} className="relative block aspect-square overflow-hidden rounded-lg bg-muted">
        {primary ? (
          <>
            <Image
              src={primary.url}
              alt={primary.alt || product.name}
              fill
              priority={priority}
              sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className={cn(
                "object-cover transition duration-700 ease-out group-hover:scale-[1.03]",
                secondary && "group-hover:opacity-0",
                soldOut && "opacity-60 grayscale-[30%]",
              )}
            />
            {secondary && (
              <Image
                src={secondary.url}
                alt=""
                fill
                sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="object-cover opacity-0 transition duration-700 group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">No image</div>
        )}
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {soldOut ? (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider">Sold out</span>
          ) : pct > 0 ? (
            <span className="rounded-full bg-destructive px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
              -{pct}%
            </span>
          ) : product.isNewArrival ? (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider">New</span>
          ) : null}
        </div>
      </Link>
      <button
        type="button"
        onClick={() => toggle(product._id)}
        aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={saved}
        className="absolute right-2.5 top-2.5 flex size-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:bg-white"
      >
        <Heart className={cn("size-4 transition", saved && "fill-destructive text-destructive")} />
      </button>

      <div className="mt-3 flex flex-1 flex-col gap-1">
        <p className="eyebrow !text-[10px]">{typeof product.category === "object" ? product.category.name : ""}</p>
        <h3 className="text-sm font-medium leading-snug">
          <Link href={`/products/${product.slug}`} className="hover:underline underline-offset-4">
            {product.name}
          </Link>
        </h3>
        <Price price={product.price} salePrice={product.salePrice} />
        <div className="mt-1 flex flex-wrap gap-1">
          {product.variants.map((v) => (
            <span
              key={v.size}
              className={cn(
                "rounded border px-1.5 py-0.5 text-[10px] tabular-nums",
                v.stock > 0 ? "text-foreground/80" : "text-muted-foreground/50 line-through",
              )}
            >
              {v.size}
            </span>
          ))}
        </div>
        {lowStock && <p className="text-[11px] font-medium text-warning">Only {product.totalStock} left</p>}
      </div>
    </article>
  );
}
