"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { api, apiDelete, apiPost, errorMessage } from "@/lib/api";
import { useAuth } from "./use-auth";

interface WishlistContextValue {
  ids: Set<string>;
  has(id: string): boolean;
  toggle(id: string): Promise<boolean>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  const [ids, setIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) {
      setIds(new Set());
      return;
    }
    api<string[]>("/wishlist/ids")
      .then((list) => setIds(new Set(list)))
      .catch(() => {});
  }, [user]);

  const toggle = useCallback(
    async (id: string) => {
      if (!user) {
        toast("Sign in to save items to your wishlist", {
          action: { label: "Sign in", onClick: () => router.push("/account/login?next=/wishlist") },
        });
        return false;
      }
      const had = ids.has(id);
      setIds((prev) => {
        const n = new Set(prev);
        if (had) n.delete(id);
        else n.add(id);
        return n;
      });
      try {
        if (had) await apiDelete(`/wishlist/${id}`);
        else await apiPost(`/wishlist/${id}`);
        toast.success(had ? "Removed from wishlist" : "Saved to wishlist");
        return !had;
      } catch (e) {
        setIds((prev) => {
          const n = new Set(prev);
          if (had) n.add(id);
          else n.delete(id);
          return n;
        });
        toast.error(errorMessage(e));
        return had;
      }
    },
    [user, ids, router],
  );

  const value = useMemo(() => ({ ids, has: (id: string) => ids.has(id), toggle }), [ids, toggle]);
  return <WishlistContext value={value}>{children}</WishlistContext>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
