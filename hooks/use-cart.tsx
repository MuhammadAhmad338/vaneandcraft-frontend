"use client";

import type { CartLine, CartQuote } from "@/types/api";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { api, apiPost, apiPut, errorMessage } from "@/lib/api";
import { useAuth } from "./use-auth";

const STORAGE_KEY = "vc_cart_v1";

interface StoredCart {
  lines: CartLine[];
  couponCode?: string;
}

interface CartContextValue {
  lines: CartLine[];
  quote: CartQuote | null;
  couponCode?: string;
  count: number;
  loading: boolean;
  ready: boolean;
  drawerOpen: boolean;
  setDrawerOpen(open: boolean): void;
  addItem(line: CartLine): Promise<void>;
  updateQuantity(productId: string, size: string, quantity: number): Promise<void>;
  removeItem(productId: string, size: string): Promise<void>;
  applyCoupon(code: string): Promise<string | null>;
  removeCoupon(): Promise<void>;
  clear(): void;
  refresh(): Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

function readLocal(): StoredCart {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as StoredCart;
  } catch {}
  return { lines: [] };
}
function writeLocal(c: StoredCart) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(c));
  } catch {}
}

/**
 * Guest carts live in localStorage; signed-in carts live in MongoDB. On sign-in the guest
 * cart is merged into the account cart. All prices come from the server quote.
 */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [couponCode, setCouponCode] = useState<string | undefined>();
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const mode = useRef<"guest" | "user" | null>(null);
  const reqId = useRef(0);

  const applyQuote = (q: CartQuote & { couponCode?: string | null }) => {
    setQuote(q);
    setLines(q.items.map((i) => ({ productId: i.productId, size: i.size, quantity: i.quantity })));
  };

  /** Sync current lines to the right backend and get fresh prices. */
  const sync = useCallback(
    async (next: CartLine[], code: string | undefined) => {
      const id = ++reqId.current;
      setLoading(true);
      try {
        if (mode.current === "user") {
          const q = await apiPut<CartQuote & { couponCode?: string | null }>("/cart", { items: next, couponCode: code ?? "" });
          if (id === reqId.current) applyQuote(q);
        } else {
          writeLocal({ lines: next, couponCode: code });
          const q = await apiPost<CartQuote>("/cart/quote", { items: next, couponCode: code ?? "" });
          if (id === reqId.current) setQuote(q);
        }
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    },
    [],
  );

  // Initialise / switch between guest and account carts when auth resolves.
  useEffect(() => {
    if (authLoading) return;
    const run = async () => {
      setLoading(true);
      try {
        if (user) {
          const local = readLocal();
          mode.current = "user";
          const q = local.lines.length
            ? await apiPost<CartQuote & { couponCode?: string | null }>("/cart/merge", {
                items: local.lines,
                couponCode: local.couponCode ?? "",
              })
            : await api<CartQuote & { couponCode?: string | null }>("/cart");
          if (local.lines.length) writeLocal({ lines: [] });
          setCouponCode(q.couponCode ?? undefined);
          applyQuote(q);
        } else {
          const wasUser = mode.current === "user";
          mode.current = "guest";
          const local = wasUser ? { lines: [] } : readLocal();
          setLines(local.lines);
          setCouponCode(local.couponCode);
          const q = await apiPost<CartQuote>("/cart/quote", { items: local.lines, couponCode: local.couponCode ?? "" });
          setQuote(q);
        }
      } catch (e) {
        console.warn("Cart init failed", e);
      } finally {
        setLoading(false);
        setReady(true);
      }
    };
    run();
  }, [user, authLoading]);

  const addItem = useCallback(
    async (line: CartLine) => {
      const existing = lines.find((l) => l.productId === line.productId && l.size === line.size);
      const next = existing
        ? lines.map((l) => (l === existing ? { ...l, quantity: Math.min(20, l.quantity + line.quantity) } : l))
        : [...lines, line];
      setLines(next);
      try {
        await sync(next, couponCode);
      } catch (e) {
        toast.error(errorMessage(e));
      }
    },
    [lines, couponCode, sync],
  );

  const updateQuantity = useCallback(
    async (productId: string, size: string, quantity: number) => {
      const next = lines
        .map((l) => (l.productId === productId && l.size === size ? { ...l, quantity: Math.max(0, Math.min(20, quantity)) } : l))
        .filter((l) => l.quantity > 0);
      setLines(next);
      await sync(next, couponCode).catch((e) => toast.error(errorMessage(e)));
    },
    [lines, couponCode, sync],
  );

  const removeItem = useCallback(
    async (productId: string, size: string) => {
      const next = lines.filter((l) => !(l.productId === productId && l.size === size));
      setLines(next);
      await sync(next, couponCode).catch((e) => toast.error(errorMessage(e)));
    },
    [lines, couponCode, sync],
  );

  const applyCoupon = useCallback(
    async (code: string) => {
      const c = code.trim().toUpperCase();
      setCouponCode(c);
      await sync(lines, c);
      return null;
    },
    [lines, sync],
  );

  const removeCoupon = useCallback(async () => {
    setCouponCode(undefined);
    await sync(lines, undefined);
  }, [lines, sync]);

  const clear = useCallback(() => {
    setLines([]);
    setCouponCode(undefined);
    setQuote((q) => (q ? { ...q, items: [], subtotal: 0, discount: 0, shippingFee: 0, tax: 0, total: 0, coupon: null } : q));
    writeLocal({ lines: [] });
  }, []);

  const refresh = useCallback(() => sync(lines, couponCode), [lines, couponCode, sync]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      quote,
      couponCode,
      count: lines.reduce((s, l) => s + l.quantity, 0),
      loading,
      ready,
      drawerOpen,
      setDrawerOpen,
      addItem,
      updateQuantity,
      removeItem,
      applyCoupon,
      removeCoupon,
      clear,
      refresh,
    }),
    [lines, quote, couponCode, loading, ready, drawerOpen, addItem, updateQuantity, removeItem, applyCoupon, removeCoupon, clear, refresh],
  );

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
