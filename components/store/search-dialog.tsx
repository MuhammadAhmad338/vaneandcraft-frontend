"use client";

import type { Paginated, ProductDTO } from "@/types/api";
import { ArrowRight, LoaderCircle, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useDebounce } from "@/hooks/use-debounce";
import { track } from "@/lib/analytics";
import { api } from "@/lib/api";
import { Price } from "./price";

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange(o: boolean): void }) {
  const [q, setQ] = useState("");
  const [found, setFound] = useState<{ query: string; items: ProductDTO[] }>({ query: "", items: [] });
  const debounced = useDebounce(q.trim(), 250);
  const results = debounced && found.query === debounced ? found.items : [];
  const loading = !!debounced && found.query !== debounced;
  const router = useRouter();

  useEffect(() => {
    if (!debounced) return;
    let cancelled = false;
    api<Paginated<ProductDTO>>(`/products?q=${encodeURIComponent(debounced)}&limit=6`)
      .then((r) => !cancelled && setFound({ query: debounced, items: r.items }))
      .catch(() => !cancelled && setFound({ query: debounced, items: [] }));
    return () => {
      cancelled = true;
    };
  }, [debounced]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    track.search(q.trim());
    onOpenChange(false);
    router.push(`/products?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[12%] max-w-2xl translate-y-0 gap-0 p-0">
        <DialogTitle className="sr-only">Search products</DialogTitle>
        <DialogDescription className="sr-only">Search the catalog by name, material or SKU</DialogDescription>
        <form onSubmit={submit} className="flex items-center gap-3 border-b px-5">
          <Search className="size-5 text-muted-foreground" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search oxfords, loafers, boots…"
            className="h-16 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70"
            aria-label="Search"
          />
          {loading && <LoaderCircle className="size-4 animate-spin text-muted-foreground" />}
        </form>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length > 0 ? (
            <>
              <ul>
                {results.map((p) => (
                  <li key={p._id}>
                    <Link
                      href={`/products/${p.slug}`}
                      onClick={() => onOpenChange(false)}
                      className="flex items-center gap-4 rounded-lg p-2.5 hover:bg-secondary"
                    >
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">
                        {p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="56px" className="object-cover" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{p.name}</p>
                        <Price price={p.price} salePrice={p.salePrice} size="sm" />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
              <button onClick={submit} className="flex w-full items-center justify-center gap-2 rounded-lg p-3 text-sm font-medium hover:bg-secondary">
                See all results for “{q.trim()}” <ArrowRight className="size-4" />
              </button>
            </>
          ) : debounced && !loading ? (
            <p className="p-8 text-center text-sm text-muted-foreground">No shoes match “{debounced}”.</p>
          ) : (
            <div className="p-4">
              <p className="eyebrow mb-3">Popular</p>
              <div className="flex flex-wrap gap-2">
                {["Oxford", "Loafer", "Chelsea", "Peshawari", "Sneaker", "Brogue"].map((t) => (
                  <button key={t} onClick={() => setQ(t)} className="rounded-full border px-3 py-1.5 text-sm hover:border-foreground/40">
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
