"use client";

import { ShoppingBag, Trash, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/primitives";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCart } from "@/hooks/use-cart";
import { formatPKR } from "@/lib/utils";
import { QuantityInput } from "./quantity-input";

export function FreeShippingBar({ subtotal, threshold }: { subtotal: number; threshold: number }) {
  if (!threshold) return null;
  const remaining = threshold - subtotal;
  const pct = Math.min(100, (subtotal / threshold) * 100);
  return (
    <div className="rounded-lg bg-secondary/70 p-3">
      <p className="flex items-center gap-2 text-xs">
        <Truck className="size-4 text-accent" />
        {remaining > 0 ? (
          <span>
            Add <strong>{formatPKR(remaining)}</strong> more for free delivery
          </span>
        ) : (
          <span className="font-medium">You’ve unlocked free delivery</span>
        )}
      </p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-border">
        <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function CartDrawer() {
  const { drawerOpen, setDrawerOpen, quote, updateQuantity, removeItem, count, loading } = useCart();
  const items = quote?.items ?? [];

  return (
    <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Your bag ({count})</SheetTitle>
          <SheetDescription>Items in your shopping bag</SheetDescription>
        </SheetHeader>
        {items.length === 0 ? (
          <EmptyState
            className="flex-1"
            icon={<ShoppingBag />}
            title="Your bag is empty"
            description="Find a pair you love and it will show up here."
            action={
              <Button asChild onClick={() => setDrawerOpen(false)}>
                <Link href="/products">Start shopping</Link>
              </Button>
            }
          />
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <FreeShippingBar subtotal={quote!.subtotal - quote!.discount} threshold={quote!.freeShippingThreshold} />
              <ul className="mt-4 divide-y">
                {items.map((i) => (
                  <li key={`${i.productId}-${i.size}`} className="flex gap-4 py-4">
                    <Link
                      href={`/products/${i.slug}`}
                      onClick={() => setDrawerOpen(false)}
                      className="relative h-24 w-20 shrink-0 overflow-hidden rounded-md bg-muted"
                    >
                      {i.image && <Image src={i.image} alt={i.name} fill sizes="80px" className="object-cover" />}
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex justify-between gap-2">
                        <p className="text-sm font-medium leading-snug">{i.name}</p>
                        <button onClick={() => removeItem(i.productId, i.size)} className="text-muted-foreground hover:text-destructive" aria-label={`Remove ${i.name}`}>
                          <Trash className="size-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">Size EU {i.size}</p>
                      {!i.available && (
                        <p className="mt-1 text-xs font-medium text-destructive">
                          {i.stock > 0 ? `Only ${i.stock} left. Reduce quantity.` : "Out of stock. Please remove."}
                        </p>
                      )}
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <QuantityInput
                          size="sm"
                          value={i.quantity}
                          max={Math.max(1, Math.min(20, i.stock))}
                          onChange={(v) => updateQuantity(i.productId, i.size, v)}
                          disabled={loading}
                        />
                        <span className="text-sm tabular-nums">{formatPKR(i.price * i.quantity)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t px-5 py-4">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span className="font-medium tabular-nums">{formatPKR(quote!.subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Delivery and discounts calculated at checkout.</p>
              <div className="mt-4 grid gap-2">
                <Button size="lg" asChild onClick={() => setDrawerOpen(false)}>
                  <Link href="/checkout">Checkout</Link>
                </Button>
                <Button size="lg" variant="outline" asChild onClick={() => setDrawerOpen(false)}>
                  <Link href="/cart">View bag</Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
