"use client";

import type { OrderDTO, StoreSettingsDTO } from "@/types/api";
import { Printer } from "lucide-react";
import { use } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/primitives";
import { useFetch } from "@/hooks/use-fetch";
import { formatDate, formatPKR, titleCase } from "@/lib/utils";

export default function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: o } = useFetch<OrderDTO>(`/orders/${id}`);
  const { data: s } = useFetch<StoreSettingsDTO>("/settings");
  if (!o || !s) return <Skeleton className="h-[800px] w-full" />;

  return (
    <div className="mx-auto max-w-3xl bg-white p-10 text-sm print:max-w-none print:p-0">
      <div className="no-print mb-6 flex justify-end">
        <Button onClick={() => window.print()}><Printer /> Print</Button>
      </div>
      <div className="flex justify-between border-b pb-6">
        <div>
          <p className="font-display text-2xl">{s.storeName}</p>
          <p className="text-muted-foreground">{s.address}</p>
          <p className="text-muted-foreground">{s.contactPhone} · {s.contactEmail}</p>
        </div>
        <div className="text-right">
          <p className="text-xl font-semibold">INVOICE</p>
          <p>#{o.orderNumber}</p>
          <p className="text-muted-foreground">{formatDate(o.createdAt)}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-6 py-6">
        <div>
          <p className="eyebrow mb-1">Bill & ship to</p>
          <p className="font-medium">{o.customer.fullName}</p>
          <p>{o.customer.phone}</p>
          <p>{o.shippingAddress.address}</p>
          <p>{o.shippingAddress.city}, {o.shippingAddress.province} {o.shippingAddress.postalCode}</p>
        </div>
        <div className="text-right">
          <p className="eyebrow mb-1">Payment</p>
          <p>{o.paymentMethod === "cod" ? "Cash on Delivery" : "Safepay"}</p>
          <p>Status: {titleCase(o.paymentStatus)}</p>
          {o.trackingNumber && <p>{o.courier}: {o.trackingNumber}</p>}
        </div>
      </div>
      <table className="w-full">
        <thead><tr className="border-y text-left text-xs uppercase tracking-wide"><th className="py-2">Item</th><th>SKU</th><th>Size</th><th className="text-right">Qty</th><th className="text-right">Price</th><th className="text-right">Amount</th></tr></thead>
        <tbody>
          {o.items.map((i) => (
            <tr key={`${i.product}-${i.size}`} className="border-b"><td className="py-2">{i.name}</td><td>{i.sku}</td><td>{i.size}</td><td className="text-right">{i.quantity}</td><td className="text-right">{formatPKR(i.price)}</td><td className="text-right">{formatPKR(i.lineTotal)}</td></tr>
          ))}
        </tbody>
      </table>
      <dl className="ml-auto mt-4 w-64 space-y-1">
        <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPKR(o.subtotal)}</dd></div>
        {o.discount > 0 && <div className="flex justify-between"><dt>Discount</dt><dd>−{formatPKR(o.discount)}</dd></div>}
        <div className="flex justify-between"><dt>Shipping</dt><dd>{formatPKR(o.shippingFee)}</dd></div>
        {o.tax > 0 && <div className="flex justify-between"><dt>Tax</dt><dd>{formatPKR(o.tax)}</dd></div>}
        <div className="flex justify-between border-t pt-1 text-base font-semibold"><dt>Total (PKR)</dt><dd>{formatPKR(o.total)}</dd></div>
        {o.paymentMethod === "cod" && o.paymentStatus !== "paid" && <div className="flex justify-between font-semibold"><dt>Amount to collect</dt><dd>{formatPKR(o.total)}</dd></div>}
      </dl>
      <p className="mt-10 text-center text-xs text-muted-foreground">Thank you for shopping with {s.storeName}. {s.exchangePolicy}</p>
    </div>
  );
}
