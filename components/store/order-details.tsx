import type { OrderDTO } from "@/types/api";
import Image from "next/image";
import Link from "next/link";
import { formatPKR } from "@/lib/utils";
import { OrderTimeline, PaymentBadge, StatusBadge } from "./order-status";

export function OrderDetails({ order }: { order: OrderDTO }) {
  return (
    <div className="space-y-8">
      <div className="rounded-xl border bg-white p-6">
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <StatusBadge status={order.status} />
          <PaymentBadge status={order.paymentStatus} />
          {order.trackingNumber && (
            <span className="text-xs text-muted-foreground">
              {order.courier} · Tracking <strong className="text-foreground">{order.trackingNumber}</strong>
            </span>
          )}
        </div>
        <OrderTimeline status={order.status} history={order.statusHistory} />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border bg-white p-6 text-sm">
          <h3 className="eyebrow mb-3">Delivery to</h3>
          <p className="font-medium">{order.customer.fullName}</p>
          <p className="text-muted-foreground">{order.customer.phone}</p>
          <p className="mt-2">{order.shippingAddress.address}</p>
          <p>
            {order.shippingAddress.city}, {order.shippingAddress.province} {order.shippingAddress.postalCode}
          </p>
        </div>
        <div className="rounded-xl border bg-white p-6 text-sm">
          <h3 className="eyebrow mb-3">Payment</h3>
          <p className="font-medium">{order.paymentMethod === "cod" ? "Cash on Delivery" : "Online (Safepay)"}</p>
          <p className="mt-1 text-muted-foreground">
            {order.paymentMethod === "cod"
              ? `Please keep ${formatPKR(order.total)} ready at delivery.`
              : order.paymentStatus === "paid"
                ? "Payment received. Thank you!"
                : "Awaiting payment confirmation from Safepay."}
          </p>
        </div>
      </div>
      <div className="rounded-xl border bg-white p-6">
        <ul className="divide-y">
          {order.items.map((i) => (
            <li key={`${i.product}-${i.size}`} className="flex items-center gap-4 py-4 first:pt-0">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-muted">
                {i.image && <Image src={i.image} alt={i.name} fill sizes="64px" className="object-cover" />}
              </div>
              <div className="flex-1 text-sm">
                <Link href={`/products/${i.slug}`} className="font-medium hover:underline">{i.name}</Link>
                <p className="text-xs text-muted-foreground">Size {i.size} · Qty {i.quantity} · SKU {i.sku}</p>
              </div>
              <span className="text-sm tabular-nums">{formatPKR(i.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatPKR(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between text-success"><dt>Discount ({order.couponCode})</dt><dd>−{formatPKR(order.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{order.shippingFee ? formatPKR(order.shippingFee) : "Free"}</dd></div>
          {order.tax > 0 && <div className="flex justify-between"><dt className="text-muted-foreground">Tax</dt><dd>{formatPKR(order.tax)}</dd></div>}
          <div className="flex justify-between pt-2 text-base font-semibold"><dt>Total</dt><dd>{formatPKR(order.total)}</dd></div>
        </dl>
      </div>
    </div>
  );
}
