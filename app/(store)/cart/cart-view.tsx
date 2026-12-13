"use client";

import { ShoppingBag, Trash } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { FreeShippingBar } from "@/components/store/cart-drawer";
import { CouponForm, Totals } from "@/components/store/order-summary";
import { QuantityInput } from "@/components/store/quantity-input";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/primitives";
import { useCart } from "@/hooks/use-cart";
import { formatPKR } from "@/lib/utils";

export function CartView() {
  const { quote, ready, updateQuantity, removeItem, loading } = useCart();

  if (!ready || !quote) return <Skeleton className="mt-8 h-72 w-full" />;
  if (quote.items.length === 0)
    return (
      <EmptyState
        icon={<ShoppingBag />}
        title="Your bag is empty"
        description="Browse the collection and add a pair you love."
        action={
          <Button asChild>
            <Link href="/products">Shop now</Link>
          </Button>
        }
      />
    );

  const hasUnavailable = quote.items.some((i) => !i.available);

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
      <div>
        <div className="hidden grid-cols-[1fr_140px_120px_32px] gap-4 border-b pb-3 text-xs uppercase tracking-wide text-muted-foreground md:grid">
          <span>Product</span>
          <span>Quantity</span>
          <span className="text-right">Total</span>
          <span />
        </div>
        <ul className="divide-y">
          {quote.items.map((i) => (
            <li key={`${i.productId}-${i.size}`} className="grid grid-cols-[96px_1fr] gap-4 py-6 md:grid-cols-[1fr_140px_120px_32px] md:items-center">
              <div className="contents md:flex md:items-center md:gap-4">
                <Link href={`/products/${i.slug}`} className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-md bg-muted">
                  {i.image && <Image src={i.image} alt={i.name} fill sizes="96px" className="object-cover" />}
                </Link>
                <div>
                  <Link href={`/products/${i.slug}`} className="font-medium hover:underline underline-offset-4">
                    {i.name}
                  </Link>
                  <p className="mt-1 text-sm text-muted-foreground">Size EU {i.size}</p>
                  <p className="mt-1 text-sm tabular-nums">
                    {formatPKR(i.price)}
                    {i.originalPrice > i.price && <span className="ml-2 text-xs text-muted-foreground line-through">{formatPKR(i.originalPrice)}</span>}
                  </p>
                  {!i.available && (
                    <p className="mt-1 text-xs font-medium text-destructive">
                      {i.stock > 0 ? `Only ${i.stock} left in this size. Please reduce the quantity.` : "Out of stock. Please remove it to continue."}
                    </p>
                  )}
                  <div className="mt-3 flex items-center gap-4 md:hidden">
                    <QuantityInput size="sm" value={i.quantity} max={Math.max(1, Math.min(20, i.stock))} onChange={(v) => updateQuantity(i.productId, i.size, v)} disabled={loading} />
                    <button onClick={() => removeItem(i.productId, i.size)} className="text-xs underline">Remove</button>
                  </div>
                </div>
              </div>
              <div className="hidden md:block">
                <QuantityInput size="sm" value={i.quantity} max={Math.max(1, Math.min(20, i.stock))} onChange={(v) => updateQuantity(i.productId, i.size, v)} disabled={loading} />
              </div>
              <span className="hidden text-right tabular-nums md:block">{formatPKR(i.price * i.quantity)}</span>
              <button onClick={() => removeItem(i.productId, i.size)} className="hidden text-muted-foreground hover:text-destructive md:block" aria-label={`Remove ${i.name}`}>
                <Trash className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <aside className="h-fit space-y-5 rounded-xl border bg-white p-6 lg:sticky lg:top-32">
        <h2 className="font-medium">Order summary</h2>
        <FreeShippingBar subtotal={quote.subtotal - quote.discount} threshold={quote.freeShippingThreshold} />
        <CouponForm />
        <Totals quote={quote} />
        <Button size="lg" className="w-full" asChild={!hasUnavailable} disabled={hasUnavailable}>
          {hasUnavailable ? <span>Update your bag to continue</span> : <Link href="/checkout">Proceed to checkout</Link>}
        </Button>
        <p className="text-center text-xs text-muted-foreground">Cash on Delivery & secure online payment available</p>
      </aside>
    </div>
  );
}
