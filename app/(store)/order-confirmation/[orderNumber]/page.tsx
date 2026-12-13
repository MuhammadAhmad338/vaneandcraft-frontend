import { Suspense } from "react";
import { Skeleton } from "@/components/ui/primitives";
import { Confirmation } from "./confirmation";

export default function OrderConfirmationPage({ params }: PageProps<"/order-confirmation/[orderNumber]">) {
  return (
    <div className="container-page max-w-3xl py-12 md:py-16">
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <Confirmation params={params} />
      </Suspense>
    </div>
  );
}
