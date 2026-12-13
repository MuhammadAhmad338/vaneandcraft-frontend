"use client";

import type { OrderDTO, Paginated } from "@/types/api";
import { Package } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PaymentBadge, StatusBadge } from "@/components/store/order-status";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/primitives";
import { api } from "@/lib/api";
import { formatDate, formatPKR } from "@/lib/utils";

export default function OrdersPage() {
  const [data, setData] = useState<Paginated<OrderDTO> | null>(null);
  const [page, setPage] = useState(1);
  useEffect(() => {
    api<Paginated<OrderDTO>>(`/account/orders?page=${page}`).then(setData).catch(() => setData(null));
  }, [page]);

  if (!data) return <Skeleton className="h-64 w-full" />;
  if (!data.items.length)
    return <EmptyState icon={<Package />} title="No orders yet" description="When you place an order it will appear here." action={<Button asChild><Link href="/products">Start shopping</Link></Button>} />;

  return (
    <section>
      <h2 className="text-lg font-medium">Order history</h2>
      <ul className="mt-6 space-y-4">
        {data.items.map((o) => (
          <li key={o._id}>
            <Link href={`/account/orders/${o.orderNumber}`} className="block rounded-xl border bg-white p-5 transition hover:border-foreground/30">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">#{o.orderNumber}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(o.createdAt)} · {o.items.reduce((s, i) => s + i.quantity, 0)} item(s)</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={o.status} />
                  <PaymentBadge status={o.paymentStatus} />
                  <span className="ml-2 font-medium tabular-nums">{formatPKR(o.total)}</span>
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                {o.items.slice(0, 5).map((i) => (
                  <div key={`${i.product}-${i.size}`} className="relative size-14 overflow-hidden rounded-md bg-muted">
                    {i.image && <Image src={i.image} alt={i.name} fill sizes="56px" className="object-cover" />}
                  </div>
                ))}
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {data.totalPages > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="px-3 py-1.5 text-sm">Page {page} of {data.totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
    </section>
  );
}
