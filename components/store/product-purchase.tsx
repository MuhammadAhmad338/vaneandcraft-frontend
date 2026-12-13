"use client";

import type { ProductDTO } from "@/types/api";
import { Heart, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { track } from "@/lib/analytics";
import { cn, effectivePrice } from "@/lib/utils";
import { QuantityInput } from "./quantity-input";
import { SizeGuideDialog } from "./size-guide";

export function ProductPurchase({ product }: { product: ProductDTO }) {
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"cart" | "buy" | null>(null);
  const { addItem, setDrawerOpen } = useCart();
  const { has, toggle } = useWishlist();
  const router = useRouter();
  const variant = product.variants.find((v) => v.size === size);
  const soldOut = product.variants.every((v) => v.stock <= 0);
  const price = effectivePrice(product);
  const category = typeof product.category === "object" ? product.category.name : undefined;

  useEffect(() => {
    track.viewItem({ id: product._id, name: product.name, price, category });
  }, [product._id, product.name, price, category]);

  useEffect(() => {
    if (variant && qty > variant.stock) setQty(Math.max(1, variant.stock));
  }, [variant, qty]);

  const submit = async (mode: "cart" | "buy") => {
    if (!size || !variant) {
      setError("Please select your size");
      document.getElementById("size-picker")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setBusy(mode);
    try {
      await addItem({ productId: product._id, size, quantity: qty });
      track.addToCart({ id: product._id, name: product.name, price, quantity: qty, size, category });
      if (mode === "buy") router.push("/checkout");
      else {
        toast.success(`Added to bag: ${product.name}, size ${size}`);
        setDrawerOpen(true);
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div id="size-picker">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-medium">
            Size (EU){size && <span className="font-normal text-muted-foreground">: {size}</span>}
          </p>
          <SizeGuideDialog />
        </div>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6" role="radiogroup" aria-label="Select size">
          {product.variants.map((v) => {
            const out = v.stock <= 0;
            return (
              <button
                key={v.size}
                type="button"
                role="radio"
                aria-checked={size === v.size}
                disabled={out}
                onClick={() => {
                  setSize(v.size);
                  setError(null);
                }}
                className={cn(
                  "relative h-12 rounded-md border text-sm tabular-nums transition",
                  size === v.size ? "border-foreground bg-foreground text-background" : "bg-white hover:border-foreground/50",
                  out && "cursor-not-allowed bg-muted text-muted-foreground/60 line-through hover:border-border",
                )}
              >
                {v.size}
                {!out && v.stock <= 3 && size !== v.size && <span className="absolute right-1 top-1 size-1.5 rounded-full bg-warning" />}
              </button>
            );
          })}
        </div>
        <p className={cn("mt-2 min-h-5 text-xs", error ? "font-medium text-destructive" : "text-muted-foreground")} role={error ? "alert" : undefined}>
          {error ??
            (variant
              ? variant.stock <= 3
                ? `Hurry, only ${variant.stock} left in size ${variant.size}`
                : `In stock in size ${variant.size}`
              : soldOut
                ? "This style is currently sold out"
                : "Select a size to see availability")}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <QuantityInput value={qty} onChange={setQty} max={Math.max(1, Math.min(variant?.stock ?? 20, 20))} disabled={soldOut} />
        <Button size="lg" className="flex-1" onClick={() => submit("cart")} disabled={soldOut || busy !== null}>
          {busy === "cart" && <LoaderCircle className="animate-spin" />}
          {soldOut ? "Sold out" : "Add to bag"}
        </Button>
        <Button
          size="icon"
          variant="outline"
          className="size-12"
          onClick={() => toggle(product._id).then((added) => added && track.addToWishlist({ id: product._id, name: product.name, price }))}
          aria-label={has(product._id) ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={has(product._id)}
        >
          <Heart className={cn("size-5", has(product._id) && "fill-destructive text-destructive")} />
        </Button>
      </div>
      {!soldOut && (
        <Button size="lg" variant="accent" onClick={() => submit("buy")} disabled={busy !== null}>
          {busy === "buy" && <LoaderCircle className="animate-spin" />}
          Buy it now
        </Button>
      )}
    </div>
  );
}
