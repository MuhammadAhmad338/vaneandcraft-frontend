"use client";

import type { OrderDTO, OrderStatus } from "@/types/api";
import { ArrowLeft, Banknote, LoaderCircle, Printer } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { use, useState } from "react";
import { toast } from "sonner";
import { RequirePermission } from "@/components/admin/admin-shell";
import { PageHeader, Panel } from "@/components/admin/ui";
import { OrderTimeline, PaymentBadge, StatusBadge } from "@/components/store/order-status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Field, Skeleton } from "@/components/ui/primitives";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { useFetch } from "@/hooks/use-fetch";
import { apiPatch, errorMessage } from "@/lib/api";
import { COURIERS, STATUS_TRANSITIONS } from "@/lib/constants";
import { formatDateTime, formatPKR, titleCase } from "@/lib/utils";

type AdminOrder = OrderDTO & { payments?: { _id: string; provider: string; status: string; amount: number; verifiedAt?: string; reference?: string; createdAt: string }[]; statusHistory: (OrderDTO["statusHistory"][number] & { by?: { name: string } })[] };

export default function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { can } = useAuth();
  const { data: order, reload, error } = useFetch<AdminOrder>(`/orders/${id}`);
  const [next, setNext] = useState<OrderStatus | "">("");
  const [note, setNote] = useState("");
  const [courier, setCourier] = useState<string | null>(null);
  const [tracking, setTracking] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (error) return <p className="text-destructive">{error}</p>;
  if (!order) return <Skeleton className="h-[600px] w-full" />;
  const options = STATUS_TRANSITIONS[order.status];
  const courierVal = courier ?? order.courier ?? "";
  const trackingVal = tracking ?? order.trackingNumber ?? "";

  const run = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true);
    try {
      await fn();
      toast.success(msg);
      setNext("");
      setNote("");
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <RequirePermission perm="orders:read">
      <Link href="/admin/orders" className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Orders</Link>
      <PageHeader
        title={`Order #${order.orderNumber}`}
        description={`Placed ${formatDateTime(order.createdAt)}`}
        actions={<Button variant="outline" asChild><Link href={`/admin/orders/${order._id}/invoice`} target="_blank"><Printer /> Print invoice</Link></Button>}
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Panel className="p-6">
            <div className="mb-6 flex flex-wrap gap-2"><StatusBadge status={order.status} /><PaymentBadge status={order.paymentStatus} /></div>
            <OrderTimeline status={order.status} history={order.statusHistory} />
          </Panel>
          <Panel className="p-6">
            <h2 className="mb-4 font-medium">Items</h2>
            <ul className="divide-y">
              {order.items.map((i) => (
                <li key={`${i.product}-${i.size}`} className="flex items-center gap-4 py-3">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-md bg-muted">{i.image && <Image src={i.image} alt="" fill sizes="56px" className="object-cover" />}</div>
                  <div className="flex-1 text-sm"><p className="font-medium">{i.name}</p><p className="text-xs text-muted-foreground">SKU {i.sku} · Size {i.size}</p></div>
                  <span className="text-sm tabular-nums text-muted-foreground">{i.quantity} × {formatPKR(i.price)}</span>
                  <span className="w-24 text-right text-sm tabular-nums">{formatPKR(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 ml-auto max-w-xs space-y-1.5 border-t pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatPKR(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between"><dt className="text-muted-foreground">Discount ({order.couponCode})</dt><dd>−{formatPKR(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd>{formatPKR(order.shippingFee)}</dd></div>
              {order.tax > 0 && <div className="flex justify-between"><dt className="text-muted-foreground">Tax</dt><dd>{formatPKR(order.tax)}</dd></div>}
              <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatPKR(order.total)}</dd></div>
            </dl>
          </Panel>
          <Panel className="p-6">
            <h2 className="mb-4 font-medium">History</h2>
            <ul className="space-y-3 text-sm">
              {[...order.statusHistory].reverse().map((h, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-foreground/60" />
                  <div>
                    <p><strong>{titleCase(h.status)}</strong>{h.note && <span className="text-muted-foreground"> · {h.note}</span>}</p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(h.at)}{h.by?.name && ` · by ${h.by.name}`}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="space-y-6">
          {can("orders:write") && (
            <Panel className="grid gap-3 p-6">
              <h2 className="font-medium">Update status</h2>
              {options.length ? (
                <>
                  <NativeSelect value={next} onChange={(e) => setNext(e.target.value as OrderStatus)} aria-label="New status">
                    <option value="" disabled>Move to…</option>
                    {options.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
                  </NativeSelect>
                  <Textarea rows={2} placeholder="Note (optional, visible in history)" value={note} onChange={(e) => setNote(e.target.value)} />
                  {(next === "cancelled" || next === "returned") && <p className="text-xs text-warning">Stock for these items will be returned to inventory.</p>}
                  <Button disabled={!next || busy} onClick={() => run(() => apiPatch(`/orders/${order._id}/status`, { status: next, note: note || undefined }), `Order marked ${next}`)}>
                    {busy && <LoaderCircle className="animate-spin" />} Update status
                  </Button>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">This order is {order.status}; no further status changes.</p>
              )}
            </Panel>
          )}
          <Panel className="grid gap-3 p-6">
            <h2 className="font-medium">Shipping</h2>
            <Field label="Courier">
              <Input list="couriers" value={courierVal} onChange={(e) => setCourier(e.target.value)} disabled={!can("orders:write")} />
              <datalist id="couriers">{COURIERS.map((c) => <option key={c} value={c} />)}</datalist>
            </Field>
            <Field label="Tracking number"><Input value={trackingVal} onChange={(e) => setTracking(e.target.value)} disabled={!can("orders:write")} /></Field>
            {can("orders:write") && (
              <Button variant="outline" disabled={busy} onClick={() => run(() => apiPatch(`/orders/${order._id}/shipping`, { courier: courierVal, trackingNumber: trackingVal }), "Shipping details saved")}>Save shipping</Button>
            )}
          </Panel>
          <Panel className="p-6 text-sm">
            <h2 className="mb-3 font-medium">Customer</h2>
            <p className="font-medium">{order.customer.fullName}</p>
            <p><a href={`tel:${order.customer.phone}`} className="hover:underline">{order.customer.phone}</a> · <a href={`https://wa.me/92${order.customer.phone.replace(/^0/, "")}`} target="_blank" rel="noreferrer" className="text-success hover:underline">WhatsApp</a></p>
            <p className="text-muted-foreground">{order.customer.email}</p>
            {order.user ? <Link href={`/admin/customers/${order.user}`} className="mt-1 inline-block text-xs underline">View customer profile</Link> : <p className="mt-1 text-xs text-muted-foreground">Guest checkout</p>}
            <h3 className="mb-1 mt-4 font-medium">Delivery address</h3>
            <p>{order.shippingAddress.address}</p>
            <p>{order.shippingAddress.city}, {order.shippingAddress.province} {order.shippingAddress.postalCode}</p>
            {order.notes && (<><h3 className="mb-1 mt-4 font-medium">Customer note</h3><p className="rounded-md bg-secondary p-2">{order.notes}</p></>)}
          </Panel>
          <Panel className="p-6 text-sm">
            <h2 className="mb-3 font-medium">Payment</h2>
            <p>{order.paymentMethod === "cod" ? "Cash on Delivery" : "Safepay (online)"} · <PaymentBadge status={order.paymentStatus} /></p>
            {order.payments?.map((p) => (
              <p key={p._id} className="mt-2 text-xs text-muted-foreground">{titleCase(p.provider)} {formatPKR(p.amount)}: {p.status}{p.verifiedAt && `, verified ${formatDateTime(p.verifiedAt)}`}{p.reference && ` (${p.reference})`}</p>
            ))}
            {order.paymentMethod === "safepay" && order.paymentStatus !== "paid" && <p className="mt-3 text-xs text-muted-foreground">Online payments are marked paid only after Safepay verification.</p>}
            {can("orders:write") && order.paymentMethod === "cod" && order.paymentStatus !== "paid" && order.status === "delivered" && (
              <Button className="mt-4 w-full" variant="outline" disabled={busy} onClick={() => confirm("Confirm the courier has remitted the cash for this order?") && run(() => apiPatch(`/orders/${order._id}/cod-collected`), "Cash collection recorded")}>
                <Banknote /> Record cash collected
              </Button>
            )}
          </Panel>
        </div>
      </div>
    </RequirePermission>
  );
}
