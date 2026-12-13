"use client";

import type { ProductDTO } from "@/types/api";
import { Heart } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ProductGrid, ProductGridSkeleton } from "@/components/store/product-grid";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/use-auth";
import { useWishlist } from "@/hooks/use-wishlist";
import { api } from "@/lib/api";

export function WishlistView() {
  const { user, loading } = useAuth();
  const { ids } = useWishlist();
  const [items, setItems] = useState<ProductDTO[] | null>(null);

  useEffect(() => {
    if (!user) return;
    api<ProductDTO[]>("/wishlist").then(setItems).catch(() => setItems([]));
  }, [user]);

  if (loading) return <ProductGridSkeleton count={4} className="mt-8" />;
  if (!user)
    return (
      <EmptyState
        icon={<Heart />}
        title="Save your favourites"
        description="Sign in to keep a wishlist across devices."
        action={<Button asChild><Link href="/account/login?next=/wishlist">Sign in</Link></Button>}
      />
    );
  if (!items) return <ProductGridSkeleton count={4} className="mt-8" />;
  const visible = items.filter((p) => ids.has(p._id));
  if (!visible.length)
    return (
      <EmptyState
        icon={<Heart />}
        title="Your wishlist is empty"
        description="Tap the heart on any product to save it here."
        action={<Button asChild><Link href="/products">Browse shoes</Link></Button>}
      />
    );
  return <ProductGrid products={visible} className="mt-8" />;
}
