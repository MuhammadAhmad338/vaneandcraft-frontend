"use client";

import type { OrderStatus, OrderStatusEvent, PaymentStatus } from "@/types/api";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { OrderTimeline, PaymentBadge, StatusBadge } from "@/components/store/order-status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/primitives";
import { apiPost, errorMessage } from "@/lib/api";
import { formatDate, formatPKR } from "@/lib/utils";

interface Tracked {
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  statusHistory: OrderStatusEvent[];
  courier?: string;
  trackingNumber?: string;
  total: number;
  createdAt: string;
  city: string;
  items: { name: string; size: string; quantity: number }[];
}

export function TrackForm() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Tracked | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      setResult(await apiPost<Tracked>("/orders/track", { orderNumber: orderNumber.replace(/^#/, ""), phone }));
    } catch (err) {
      setResult(null);
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={submit} className="mt-8 grid gap-4 rounded-xl border bg-white p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field label="Order number" htmlFor="on">
          <Input id="on" required value={orderNumber} onChange={(e) => setOrderNumber(e.target.value.toUpperCase())} placeholder="VC100123" />
        </Field>
        <Field label="Mobile number" htmlFor="ph">
          <Input id="ph" required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0300 1234567" />
        </Field>
        <Button disabled={loading}>{loading && <LoaderCircle className="animate-spin" />}Track</Button>
        {error && <p className="text-sm text-destructive sm:col-span-3" role="alert">{error}</p>}
      </form>
      {result && (
        <div className="mt-8 space-y-6 rounded-xl border bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">Order #{result.orderNumber}</p>
              <p className="text-xs text-muted-foreground">Placed {formatDate(result.createdAt)} · Delivering to {result.city} · {formatPKR(result.total)}</p>
            </div>
            <div className="flex gap-2">
              <StatusBadge status={result.status} />
              <PaymentBadge status={result.paymentStatus} />
            </div>
          </div>
          <OrderTimeline status={result.status} history={result.statusHistory} />
          {result.trackingNumber && (
            <p className="rounded-lg bg-secondary/70 p-3 text-sm">
              Shipped with <strong>{result.courier}</strong>. Tracking number: <strong>{result.trackingNumber}</strong>
            </p>
          )}
          <ul className="text-sm text-muted-foreground">
            {result.items.map((i, k) => (
              <li key={k}>{i.quantity} × {i.name} (size {i.size})</li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
