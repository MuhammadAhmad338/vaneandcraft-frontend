"use client";

import type { OrderDTO } from "@/types/api";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { OrderDetails } from "@/components/store/order-details";
import { EmptyState, Skeleton } from "@/components/ui/primitives";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";

export default function AccountOrderPage({ params }: PageProps<"/account/orders/[id]">) {
  const { id } = use(params);
  const [order, setOrder] = useState<OrderDTO | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    api<OrderDTO>(`/orders/${id}`).then(setOrder).catch(() => setError(true));
  }, [id]);

  if (error) return <EmptyState title="Order not found" />;
  if (!order) return <Skeleton className="h-96 w-full" />;
  return (
    <section>
      <Link href="/account/orders" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> All orders
      </Link>
      <h2 className="text-lg font-medium">Order #{order.orderNumber}</h2>
      <p className="mb-6 text-sm text-muted-foreground">Placed {formatDateTime(order.createdAt)}</p>
      <OrderDetails order={order} />
    </section>
  );
}
