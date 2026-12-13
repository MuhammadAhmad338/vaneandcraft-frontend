"use client";

import type { CouponDTO } from "@/types/api";
import { Pencil, Plus, Ticket, Trash } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { RequirePermission } from "@/components/admin/admin-shell";
import { PageHeader, Panel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/misc";
import { NativeSelect } from "@/components/ui/native-select";
import { EmptyState, Field, TBody, TD, TH, THead, TR, Table } from "@/components/ui/primitives";
import { useFetch } from "@/hooks/use-fetch";
import { apiDelete, apiPost, apiPut, errorMessage } from "@/lib/api";
import { formatDate, formatPKR } from "@/lib/utils";

type Draft = { _id?: string; code: string; description: string; discountType: "percentage" | "fixed"; value: string; minOrderAmount: string; maxDiscount: string; expiresAt: string; usageLimit: string; perUserLimit: string; isActive: boolean };

const empty: Draft = { code: "", description: "", discountType: "percentage", value: "10", minOrderAmount: "0", maxDiscount: "", expiresAt: "", usageLimit: "", perUserLimit: "", isActive: true };
const n = (s: string) => (s === "" ? null : Number(s));

function couponState(c: CouponDTO) {
  if (!c.isActive) return <Badge variant="outline">Disabled</Badge>;
  if (c.expiresAt && new Date(c.expiresAt) < new Date()) return <Badge variant="danger">Expired</Badge>;
  if (c.usageLimit != null && c.usedCount >= c.usageLimit) return <Badge variant="warning">Used up</Badge>;
  return <Badge variant="success">Active</Badge>;
}

export default function CouponsPage() {
  const { data, reload } = useFetch<CouponDTO[]>("/coupons");
  const [d, setD] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!d) return;
    setSaving(true);
    const body = {
      description: d.description,
      discountType: d.discountType,
      value: Number(d.value),
      minOrderAmount: Number(d.minOrderAmount || 0),
      maxDiscount: n(d.maxDiscount),
      expiresAt: d.expiresAt ? new Date(`${d.expiresAt}T23:59:59+05:00`).toISOString() : null,
      usageLimit: n(d.usageLimit),
      perUserLimit: n(d.perUserLimit),
      isActive: d.isActive,
    };
    try {
      if (d._id) await apiPut(`/coupons/${d._id}`, body);
      else await apiPost("/coupons", { ...body, code: d.code });
      toast.success("Coupon saved");
      setD(null);
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const set = (patch: Partial<Draft>) => setD((p) => (p ? { ...p, ...patch } : p));

  return (
    <RequirePermission perm="coupons:write">
      <PageHeader title="Discounts" description="Coupon codes customers enter in the bag or at checkout." actions={<Button onClick={() => setD(empty)}><Plus /> Create coupon</Button>} />
      <Panel>
        {data && !data.length ? (
          <EmptyState icon={<Ticket />} title="No coupons yet" />
        ) : (
          <Table>
            <THead><TR><TH>Code</TH><TH>Discount</TH><TH>Min. order</TH><TH>Usage</TH><TH>Expires</TH><TH>Status</TH><TH className="text-right">Actions</TH></TR></THead>
            <TBody>
              {data?.map((c) => (
                <TR key={c._id}>
                  <TD><span className="rounded bg-secondary px-2 py-1 font-mono text-xs font-semibold">{c.code}</span><p className="mt-1 text-xs text-muted-foreground">{c.description}</p></TD>
                  <TD>{c.discountType === "percentage" ? `${c.value}%` : formatPKR(c.value)}{c.maxDiscount ? <span className="text-xs text-muted-foreground"> (max {formatPKR(c.maxDiscount)})</span> : null}</TD>
                  <TD>{c.minOrderAmount ? formatPKR(c.minOrderAmount) : "–"}</TD>
                  <TD className="tabular-nums">{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}{c.perUserLimit ? <p className="text-xs text-muted-foreground">{c.perUserLimit}/customer</p> : null}</TD>
                  <TD className="text-muted-foreground">{c.expiresAt ? formatDate(c.expiresAt) : "Never"}</TD>
                  <TD>{couponState(c)}</TD>
                  <TD>
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" aria-label="Edit" onClick={() => setD({ _id: c._id, code: c.code, description: c.description ?? "", discountType: c.discountType, value: String(c.value), minOrderAmount: String(c.minOrderAmount ?? 0), maxDiscount: c.maxDiscount != null ? String(c.maxDiscount) : "", expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : "", usageLimit: c.usageLimit != null ? String(c.usageLimit) : "", perUserLimit: c.perUserLimit != null ? String(c.perUserLimit) : "", isActive: c.isActive })}><Pencil /></Button>
                      <Button variant="ghost" size="icon-sm" aria-label="Delete" onClick={async () => { if (confirm(`Delete ${c.code}?`)) { await apiDelete(`/coupons/${c._id}`).catch((e) => toast.error(errorMessage(e))); reload(); } }}><Trash /></Button>
                    </div>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </Panel>
      <Dialog open={!!d} onOpenChange={(o) => !o && setD(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{d?._id ? `Edit ${d.code}` : "Create coupon"}</DialogTitle><DialogDescription>Discounts apply to the product subtotal.</DialogDescription></DialogHeader>
          {d && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Code" required className="sm:col-span-2"><Input value={d.code} disabled={!!d._id} onChange={(e) => set({ code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "") })} placeholder="EID25" /></Field>
              <Field label="Description" className="sm:col-span-2"><Input value={d.description} onChange={(e) => set({ description: e.target.value })} /></Field>
              <Field label="Type"><NativeSelect value={d.discountType} onChange={(e) => set({ discountType: e.target.value as Draft["discountType"] })}><option value="percentage">Percentage (%)</option><option value="fixed">Fixed amount (PKR)</option></NativeSelect></Field>
              <Field label={d.discountType === "percentage" ? "Percent off" : "Amount off (PKR)"} required><Input type="number" min={1} max={d.discountType === "percentage" ? 100 : undefined} value={d.value} onChange={(e) => set({ value: e.target.value })} /></Field>
              <Field label="Minimum order (PKR)"><Input type="number" min={0} value={d.minOrderAmount} onChange={(e) => set({ minOrderAmount: e.target.value })} /></Field>
              <Field label="Max discount (PKR)" hint="For % coupons; blank = no cap"><Input type="number" min={0} value={d.maxDiscount} onChange={(e) => set({ maxDiscount: e.target.value })} /></Field>
              <Field label="Expiry date" hint="Blank = never"><Input type="date" value={d.expiresAt} onChange={(e) => set({ expiresAt: e.target.value })} /></Field>
              <Field label="Total usage limit" hint="Blank = unlimited"><Input type="number" min={1} value={d.usageLimit} onChange={(e) => set({ usageLimit: e.target.value })} /></Field>
              <Field label="Uses per customer" hint="Blank = unlimited"><Input type="number" min={1} value={d.perUserLimit} onChange={(e) => set({ perUserLimit: e.target.value })} /></Field>
              <label className="flex items-center gap-2 self-end pb-2 text-sm"><Switch checked={d.isActive} onCheckedChange={(v) => set({ isActive: v })} /> Enabled</label>
            </div>
          )}
          <DialogFooter><Button variant="ghost" onClick={() => setD(null)}>Cancel</Button><Button onClick={save} disabled={saving || !d?.code || !d?.value}>Save coupon</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </RequirePermission>
  );
}
