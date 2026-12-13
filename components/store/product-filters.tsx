"use client";

import type { CategoryDTO } from "@/types/api";
import { SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/misc";
import { NativeSelect } from "@/components/ui/native-select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { SORT_OPTIONS } from "@/lib/constants";
import { cn, formatPKR } from "@/lib/utils";

interface Props {
  categories: CategoryDTO[];
  sizes: string[];
  maxPrice: number;
  fixedCategory?: string;
}

const PRICE_BANDS = [
  { label: "Under Rs 8,000", min: "", max: "8000" },
  { label: "Rs 8,000 – 12,000", min: "8000", max: "12000" },
  { label: "Rs 12,000 – 16,000", min: "12000", max: "16000" },
  { label: "Over Rs 16,000", min: "16000", max: "" },
];

function useQueryUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    next.delete("page");
    const qs = next.toString();
    start(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  return { params, update, pending };
}

function FilterPanel({ categories, sizes, fixedCategory }: Props) {
  const { params, update } = useQueryUpdater();
  const selectedCats = (params.get("category") ?? "").split(",").filter(Boolean);
  const size = params.get("size");
  const min = params.get("minPrice") ?? "";
  const max = params.get("maxPrice") ?? "";

  const toggleCat = (slug: string) => {
    const set = new Set(selectedCats);
    if (set.has(slug)) set.delete(slug);
    else set.add(slug);
    update({ category: [...set].join(",") || null });
  };

  return (
    <div className="flex flex-col gap-8">
      {!fixedCategory && (
        <fieldset>
          <legend className="eyebrow mb-3">Category</legend>
          <div className="flex flex-col gap-2.5">
            {categories.map((c) => (
              <label key={c._id} className="flex cursor-pointer items-center gap-2.5 text-sm">
                <Checkbox checked={selectedCats.includes(c.slug)} onCheckedChange={() => toggleCat(c.slug)} />
                <span className="flex-1">{c.name}</span>
                <span className="text-xs text-muted-foreground">{c.productCount}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend className="eyebrow mb-3">Size (EU)</legend>
        <div className="grid grid-cols-4 gap-2">
          {sizes.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => update({ size: size === s ? null : s })}
              aria-pressed={size === s}
              className={cn(
                "h-10 rounded-md border text-sm tabular-nums transition",
                size === s ? "border-foreground bg-foreground text-background" : "bg-white hover:border-foreground/40",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-3">Price</legend>
        <div className="flex flex-col gap-2.5">
          {PRICE_BANDS.map((b) => {
            const active = min === b.min && max === b.max;
            return (
              <label key={b.label} className="flex cursor-pointer items-center gap-2.5 text-sm">
                <Checkbox
                  checked={active}
                  onCheckedChange={() => update(active ? { minPrice: null, maxPrice: null } : { minPrice: b.min, maxPrice: b.max })}
                />
                {b.label}
              </label>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="eyebrow mb-3">Availability</legend>
        <div className="flex flex-col gap-2.5">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <Checkbox checked={params.get("inStock") === "true"} onCheckedChange={(v) => update({ inStock: v ? "true" : null })} />
            In stock only
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <Checkbox checked={params.get("onSale") === "true"} onCheckedChange={(v) => update({ onSale: v ? "true" : null })} />
            On sale
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <Checkbox checked={params.get("newArrival") === "true"} onCheckedChange={(v) => update({ newArrival: v ? "true" : null })} />
            New arrivals
          </label>
        </div>
      </fieldset>
    </div>
  );
}

export function ProductToolbar(props: Props & { total: number }) {
  const { params, update, pending } = useQueryUpdater();
  const [open, setOpen] = useState(false);
  const active: { key: string; label: string; patch: Record<string, null> }[] = [];
  const q = params.get("q");
  if (q) active.push({ key: "q", label: `“${q}”`, patch: { q: null } });
  for (const slug of (params.get("category") ?? "").split(",").filter(Boolean)) {
    const c = props.categories.find((x) => x.slug === slug);
    const rest = (params.get("category") ?? "").split(",").filter((s) => s && s !== slug).join(",");
    active.push({ key: `c-${slug}`, label: c?.name ?? slug, patch: { category: (rest || null) as null } });
  }
  if (params.get("size")) active.push({ key: "size", label: `Size ${params.get("size")}`, patch: { size: null } });
  if (params.get("minPrice") || params.get("maxPrice"))
    active.push({
      key: "price",
      label: `${params.get("minPrice") ? formatPKR(+params.get("minPrice")!) : "Rs 0"} – ${params.get("maxPrice") ? formatPKR(+params.get("maxPrice")!) : "any"}`,
      patch: { minPrice: null, maxPrice: null },
    });
  if (params.get("inStock")) active.push({ key: "stock", label: "In stock", patch: { inStock: null } });
  if (params.get("onSale")) active.push({ key: "sale", label: "On sale", patch: { onSale: null } });
  if (params.get("newArrival")) active.push({ key: "new", label: "New", patch: { newArrival: null } });

  return (
    <>
      <div className="flex items-center justify-between gap-3 border-y py-3">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setOpen(true)}>
            <SlidersHorizontal /> Filters
          </Button>
          <p className={cn("text-sm text-muted-foreground transition-opacity", pending && "opacity-50")}>
            {props.total} {props.total === 1 ? "style" : "styles"}
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <span className="hidden text-muted-foreground sm:inline">Sort by</span>
          <NativeSelect
            value={params.get("sort") ?? "newest"}
            onChange={(e) => update({ sort: e.target.value === "newest" ? null : e.target.value })}
            className="h-9 w-44 bg-transparent"
            aria-label="Sort products"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </NativeSelect>
        </label>
      </div>
      {active.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-4">
          {active.map((a) => (
            <button key={a.key} onClick={() => update(a.patch)} className="inline-flex items-center gap-1.5 rounded-full border bg-white px-3 py-1 text-xs hover:border-foreground/40">
              {a.label} <X className="size-3" />
            </button>
          ))}
          <button
            onClick={() => update({ q: null, category: null, size: null, minPrice: null, maxPrice: null, inStock: null, onSale: null, newArrival: null })}
            className="text-xs underline underline-offset-4"
          >
            Clear all
          </button>
        </div>
      )}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Filter products</SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-5">
            <FilterPanel {...props} />
          </div>
          <div className="border-t p-4">
            <Button className="w-full" onClick={() => setOpen(false)}>
              Show {props.total} results
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

export function ProductFilterSidebar(props: Props) {
  return (
    <aside className="hidden w-60 shrink-0 lg:block">
      <div className="sticky top-32">
        <FilterPanel {...props} />
      </div>
    </aside>
  );
}
