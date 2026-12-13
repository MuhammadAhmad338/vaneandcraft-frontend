import { Suspense } from "react";
import { PaymentReturn } from "./payment-return";

export default function PaymentReturnPage() {
  return (
    <div className="container-page flex min-h-[50vh] items-center justify-center py-16">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Confirming your payment…</p>}>
        <PaymentReturn />
      </Suspense>
    </div>
  );
}
