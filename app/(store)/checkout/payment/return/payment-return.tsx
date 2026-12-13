"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { apiPost, errorMessage } from "@/lib/api";

/** Safepay redirects here; we hand its signed params to the API, which verifies before marking paid. */
export function PaymentReturn() {
  const params = useSearchParams();
  const router = useRouter();
  const order = params.get("order");
  const token = params.get("token");
  const error = !order || !token ? "Missing order details." : null;

  useEffect(() => {
    if (!order || !token) return;
    apiPost<{ paymentStatus: string }>("/payments/safepay/verify", {
      order,
      token,
      tracker: params.get("tracker") ?? params.get("beacon") ?? undefined,
      sig: params.get("sig") ?? undefined,
      cancelled: params.get("cancelled") === "1",
    })
      .catch((e) => console.warn(errorMessage(e)))
      .finally(() => router.replace(`/order-confirmation/${order}?token=${token}`));
  }, [params, router, order, token]);

  return error ? (
    <p className="text-sm text-destructive">{error}</p>
  ) : (
    <p className="flex items-center gap-2 text-sm text-muted-foreground">
      <LoaderCircle className="size-4 animate-spin" /> Confirming your payment…
    </p>
  );
}
