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
  // The saved ids belong to the user they were loaded for; signed out (or another user) means none.
  const [saved, setSaved] = useState<{ owner: string | null; ids: Set<string> }>({ owner: null, ids: new Set() });
  const userId = user?._id ?? null;
  const ids = useMemo(() => (userId && saved.owner === userId ? saved.ids : new Set<string>()), [userId, saved]);
  const setIds = useCallback((fn: (prev: Set<string>) => Set<string>) => setSaved((s) => ({ owner: s.owner, ids: fn(s.ids) })), []);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    api<string[]>("/wishlist/ids")
      .then((list) => !cancelled && setSaved({ owner: userId, ids: new Set(list) }))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [userId]);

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
    [user, ids, router, setIds],
  );

  const value = useMemo(() => ({ ids, has: (id: string) => ids.has(id), toggle }), [ids, toggle]);
  return <WishlistContext value={value}>{children}</WishlistContext>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
