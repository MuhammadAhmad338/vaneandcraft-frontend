"use client";

import type { InventoryTransactionDTO, Paginated, ProductDTO } from "@/types/api";
import { Boxes, ClockArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { refreshStorefront } from "@/lib/storefront-refresh";
import { RequirePermission } from "@/components/admin/admin-shell";
import { PageHeader, Pager, Panel, SearchInput } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/misc";
import { NativeSelect } from "@/components/ui/native-select";
import { EmptyState, Field, TBody, TD, TH, THead, TR, Table } from "@/components/ui/primitives";
import { useAuth } from "@/hooks/use-auth";
import { useFetch } from "@/hooks/use-fetch";
import { apiPost, errorMessage } from "@/lib/api";
import { buildQuery, cn, formatDateTime, titleCase } from "@/lib/utils";

type Adjust = { product: ProductDTO; size: string; mode: "adjust" | "set"; quantity: string; reason: "restock" | "manual_adjustment"; note: string };

function StockTable() {
  const sp = useSearchParams();
  const { can } = useAuth();
  const [q, setQ] = useState("");
  const [stock, setStock] = useState(sp.get("stock") ?? "");
  const [page, setPage] = useState(1);
  const { data, reload, loading } = useFetch<Paginated<ProductDTO> & { lowStockThreshold: number }>(`/inventory${buildQuery({ q, stock, page })}`);
  const [adj, setAdj] = useState<Adjust | null>(null);
  const [saving, setSaving] = useState(false);
  const t = data?.lowStockThreshold ?? 5;

  const submit = async () => {
    if (!adj) return;
    setSaving(true);
    try {
      await apiPost("/inventory/adjust", { productId: adj.product._id, size: adj.size, mode: adj.mode, quantity: Number(adj.quantity), reason: adj.reason, note: adj.note || undefined });
      await refreshStorefront();
      toast.success("Stock updated");
      setAdj(null);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel>
      <div className="flex flex-wrap items-center gap-2 border-b p-4">
        <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Product or SKU" />
        <NativeSelect value={stock} onChange={(e) => { setStock(e.target.value); setPage(1); }} className="w-44" aria-label="Stock filter">
          <option value="">All products</option><option value="low">Low stock (≤ {t})</option><option value="out">Out-of-stock sizes</option>
        </NativeSelect>
        <p className="ml-auto text-xs text-muted-foreground">Click a size to adjust. Low-stock threshold: {t} (Settings)</p>
      </div>
      {data && !data.items.length ? <EmptyState icon={<Boxes />} title="Nothing here" /> : (
        <Table className={loading ? "opacity-60" : ""}>
          <THead><TR><TH>Product</TH><TH>Stock by size (EU)</TH><TH className="text-right">Total</TH></TR></THead>
          <TBody>
            {data?.items.map((p) => (
              <TR key={p._id}>
                <TD>
                  <div className="flex items-center gap-3">
                    <div className="relative size-10 shrink-0 overflow-hidden rounded bg-muted">{p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="40px" className="object-cover" />}</div>
                    <div><Link href={`/admin/products/${p._id}`} className="font-medium hover:underline">{p.name}</Link><p className="text-xs text-muted-foreground">{p.sku}</p></div>
                  </div>
                </TD>
                <TD>
                  <div className="flex flex-wrap gap-1.5">
                    {p.variants.map((v) => (
                      <button
                        key={v.size}
                        disabled={!can("inventory:write")}
                        onClick={() => setAdj({ product: p, size: v.size, mode: "adjust", quantity: "", reason: "restock", note: "" })}
                        className={cn(
                          "min-w-14 rounded-md px-2 py-1 text-left text-xs ring-1 ring-inset transition hover:ring-foreground/40 disabled:cursor-default",
                          v.stock === 0 ? "bg-rose-50 text-rose-800 ring-rose-200" : v.stock <= t ? "bg-amber-50 text-amber-900 ring-amber-200" : "bg-white ring-border",
                        )}
                        title={v.stock === 0 ? "Out of stock" : v.stock <= t ? "Low stock" : "In stock"}
                      >
                        <span className="block text-[10px] text-muted-foreground">{v.size}</span>
                        <span className="font-semibold tabular-nums">{v.stock}</span>
                      </button>
                    ))}
                  </div>
                </TD>
                <TD className="text-right font-medium tabular-nums">{p.totalStock}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
      {data && <Pager page={data.page} totalPages={data.totalPages} total={data.total} onPage={setPage} />}
      <Dialog open={!!adj} onOpenChange={(o) => !o && setAdj(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust stock</DialogTitle>
            <DialogDescription>{adj?.product.name}, size {adj?.size}. Currently {adj?.product.variants.find((v) => v.size === adj.size)?.stock} pairs.</DialogDescription>
          </DialogHeader>
          {adj && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Mode"><NativeSelect value={adj.mode} onChange={(e) => setAdj({ ...adj, mode: e.target.value as Adjust["mode"] })}><option value="adjust">Add / remove (±)</option><option value="set">Set exact count</option></NativeSelect></Field>
              <Field label={adj.mode === "set" ? "New stock" : "Change (e.g. 10 or -2)"}><Input type="number" value={adj.quantity} onChange={(e) => setAdj({ ...adj, quantity: e.target.value })} autoFocus /></Field>
              <Field label="Reason"><NativeSelect value={adj.reason} onChange={(e) => setAdj({ ...adj, reason: e.target.value as Adjust["reason"] })}><option value="restock">Restock / new delivery</option><option value="manual_adjustment">Manual correction (damage, count)</option></NativeSelect></Field>
              <Field label="Note"><Input value={adj.note} onChange={(e) => setAdj({ ...adj, note: e.target.value })} placeholder="Optional" /></Field>
            </div>
          )}
          <DialogFooter><Button variant="ghost" onClick={() => setAdj(null)}>Cancel</Button><Button onClick={submit} disabled={saving || adj?.quantity === ""}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </Panel>
  );
}

function Movements() {
  const [reason, setReason] = useState("");
  const [page, setPage] = useState(1);
  const { data } = useFetch<Paginated<Omit<InventoryTransactionDTO, "order"> & { order?: { orderNumber: string } | null }>>(`/inventory/transactions${buildQuery({ reason, page })}`);
  return (
    <Panel>
      <div className="border-b p-4">
        <NativeSelect value={reason} onChange={(e) => { setReason(e.target.value); setPage(1); }} className="w-56" aria-label="Reason">
          <option value="">All movements</option>
          {["order_placed", "order_cancelled", "order_returned", "payment_failed", "restock", "manual_adjustment", "initial"].map((r) => <option key={r} value={r}>{titleCase(r)}</option>)}
        </NativeSelect>
      </div>
      <Table>
        <THead><TR><TH>When</TH><TH>Product</TH><TH>Size</TH><TH className="text-right">Change</TH><TH className="text-right">Stock after</TH><TH>Reason</TH><TH>By / ref</TH></TR></THead>
        <TBody>
          {data?.items.map((t) => (
            <TR key={t._id}>
              <TD className="whitespace-nowrap text-xs text-muted-foreground">{formatDateTime(t.createdAt)}</TD>
              <TD>{typeof t.product === "object" ? t.product.name : "Deleted product"}</TD>
              <TD>{t.size}</TD>
              <TD className={cn("text-right font-medium tabular-nums", t.change > 0 ? "text-success" : "text-destructive")}>{t.change > 0 ? `+${t.change}` : t.change}</TD>
              <TD className="text-right tabular-nums">{t.stockAfter}</TD>
              <TD>{titleCase(t.reason)}</TD>
              <TD className="text-xs text-muted-foreground">{typeof t.by === "object" && t.by ? t.by.name : ""}{t.order ? ` #${t.order.orderNumber}` : t.note ? ` ${t.note}` : ""}</TD>
            </TR>
          ))}
        </TBody>
      </Table>
      {data && <Pager page={data.page} totalPages={data.totalPages} total={data.total} onPage={setPage} />}
    </Panel>
  );
}

export default function InventoryPage() {
  return (
    <RequirePermission perm="inventory:read">
      <PageHeader title="Inventory" description="Stock is tracked per product and size. Orders deduct automatically; cancellations and returns restock." />
      <Tabs defaultValue="stock">
        <TabsList><TabsTrigger value="stock"><Boxes className="mr-1.5 inline size-4" />Stock levels</TabsTrigger><TabsTrigger value="history"><ClockArrowLeft className="mr-1.5 inline size-4" />Movement history</TabsTrigger></TabsList>
        <TabsContent value="stock"><Suspense><StockTable /></Suspense></TabsContent>
        <TabsContent value="history"><Movements /></TabsContent>
      </Tabs>
    </RequirePermission>
  );
}
