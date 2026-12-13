"use client";

import type { CartQuote } from "@/types/api";
import { LoaderCircle, Tag, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/primitives";
import { useCart } from "@/hooks/use-cart";
import { formatPKR } from "@/lib/utils";

export function CouponForm() {
  const { quote, couponCode, applyCoupon, removeCoupon, loading } = useCart();
  const [code, setCode] = useState("");
  if (quote?.coupon) {
    return (
      <div className="flex items-center justify-between rounded-md border border-dashed border-success/40 bg-emerald-50/60 px-3 py-2 text-sm">
        <span className="flex items-center gap-2">
          <Tag className="size-4 text-success" /> <strong>{quote.coupon.code}</strong> applied
        </span>
        <button type="button" onClick={() => removeCoupon()} aria-label="Remove coupon" className="text-muted-foreground hover:text-foreground">
          <X className="size-4" />
        </button>
      </div>
    );
  }
  // Not a <form>: this box sits inside the checkout form, and forms can't be nested.
  // Enter applies the code instead of submitting the surrounding order form.
  const apply = () => {
    if (code.trim() && !loading) applyCoupon(code);
  };
  return (
    <div>
      <div role="group" aria-label="Discount code" className="flex gap-2">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              apply();
            }
          }}
          placeholder="Discount code"
          aria-label="Discount code"
          enterKeyHint="done"
        />
        <Button type="button" variant="outline" onClick={apply} disabled={loading || !code.trim()}>
          {loading ? <LoaderCircle className="animate-spin" /> : "Apply"}
        </Button>
      </div>
      {couponCode && quote?.couponError && <p className="mt-1.5 text-xs text-destructive">{quote.couponError}</p>}
    </div>
  );
}

export function Totals({ quote }: { quote: CartQuote }) {
  return (
    <dl className="space-y-2.5 text-sm">
      <div className="flex justify-between">
        <dt className="text-muted-foreground">Subtotal</dt>
        <dd className="tabular-nums">{formatPKR(quote.subtotal)}</dd>
      </div>
      {quote.discount > 0 && (
        <div className="flex justify-between text-success">
          <dt>Discount {quote.coupon && `(${quote.coupon.code})`}</dt>
          <dd className="tabular-nums">−{formatPKR(quote.discount)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-muted-foreground">Delivery</dt>
        <dd className="tabular-nums">{quote.shippingFee === 0 ? (quote.subtotal > 0 ? "Free" : "–") : formatPKR(quote.shippingFee)}</dd>
      </div>
      {quote.tax > 0 && (
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Tax</dt>
          <dd className="tabular-nums">{formatPKR(quote.tax)}</dd>
        </div>
      )}
      <Separator className="!my-4" />
      <div className="flex items-baseline justify-between">
        <dt className="font-medium">Total</dt>
        <dd className="text-xl font-semibold tabular-nums">
          <span className="mr-1 text-xs font-normal text-muted-foreground">PKR</span>
          {formatPKR(quote.total).replace("Rs ", "")}
        </dd>
      </div>
    </dl>
  );
}

export function SummaryItems({ quote }: { quote: CartQuote }) {
  return (
    <ul className="space-y-4">
      {quote.items.map((i) => (
        <li key={`${i.productId}-${i.size}`} className="flex items-center gap-4">
          <div className="relative size-16 shrink-0 overflow-visible">
            <div className="relative size-16 overflow-hidden rounded-md border bg-muted">
              {i.image && <Image src={i.image} alt={i.name} fill sizes="64px" className="object-cover" />}
            </div>
            <span className="absolute -right-2 -top-2 flex size-5 items-center justify-center rounded-full bg-muted-foreground text-[10px] font-medium text-white">
              {i.quantity}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{i.name}</p>
            <p className="text-xs text-muted-foreground">Size EU {i.size}</p>
            {!i.available && <p className="text-xs font-medium text-destructive">{i.stock > 0 ? `Only ${i.stock} available` : "Out of stock"}</p>}
          </div>
          <span className="text-sm tabular-nums">{formatPKR(i.price * i.quantity)}</span>
        </li>
      ))}
    </ul>
  );
}
