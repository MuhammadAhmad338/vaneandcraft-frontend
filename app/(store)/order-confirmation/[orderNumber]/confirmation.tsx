"use client";

import type { OrderDTO } from "@/types/api";
import { CircleCheck, Copy } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { use, useEffect, useState } from "react";
import { toast } from "sonner";
import { OrderDetails } from "@/components/store/order-details";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/primitives";
import { api, apiPost } from "@/lib/api";

export function Confirmation({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = use(params);
  const search = useSearchParams();
  const [order, setOrder] = useState<OrderDTO | null>(null);
  const [error, setError] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    const t = search.get("token") ?? sessionStorage.getItem(`vc_order_${orderNumber}`);
    api<OrderDTO>(`/orders/${orderNumber}${t ? `?token=${t}` : ""}`)
      .then((o) => {
        setToken(t);
        setOrder(o);
      })
      .catch(() => setError(true));
  }, [orderNumber, search]);

  if (error)
    return (
      <EmptyState
        title="We couldn't load this order"
        description="Use the link from your confirmation, sign in to your account, or track it with your phone number."
        action={<Button asChild><Link href="/track-order">Track an order</Link></Button>}
      />
    );
  if (!order) return <Skeleton className="h-96 w-full" />;

  const payPending = order.paymentMethod === "safepay" && order.paymentStatus !== "paid" && order.status === "pending";

  return (
    <div>
      <div className="mb-10 text-center">
        <CircleCheck className="mx-auto size-12 stroke-[1.25] text-success" />
        <h1 className="mt-4 font-display text-4xl tracking-tight">Thank you, {order.customer.fullName.split(" ")[0]}!</h1>
        <p className="mt-3 text-muted-foreground">
          {payPending ? "Your order is reserved. Complete payment to confirm it." : "Your order has been placed. We'll call or WhatsApp you to confirm."}
        </p>
        <button
          onClick={() => navigator.clipboard.writeText(order.orderNumber).then(() => toast.success("Order number copied"))}
          className="mt-5 inline-flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-sm"
        >
          Order <strong className="tracking-wide">#{order.orderNumber}</strong> <Copy className="size-3.5 text-muted-foreground" />
        </button>
        <p className="mt-2 text-xs text-muted-foreground">A confirmation has been sent to {order.customer.email}</p>
        {payPending && token && (
          <Button
            className="mt-6"
            disabled={retrying}
            onClick={async () => {
              setRetrying(true);
              try {
                const { checkoutUrl } = await apiPost<{ checkoutUrl: string }>("/payments/safepay/create", { orderId: order.orderNumber, token });
                window.location.href = checkoutUrl;
              } catch (e) {
                toast.error((e as Error).message);
                setRetrying(false);
              }
            }}
          >
            Complete payment
          </Button>
        )}
      </div>
      <OrderDetails order={order} />
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button variant="outline" asChild><Link href="/products">Continue shopping</Link></Button>
        <Button variant="ghost" asChild><Link href="/track-order">Track order</Link></Button>
      </div>
    </div>
  );
}
