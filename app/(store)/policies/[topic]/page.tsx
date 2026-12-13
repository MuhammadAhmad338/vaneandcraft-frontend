import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SizeGuideTable } from "@/components/store/size-guide-table";
import { Skeleton } from "@/components/ui/primitives";
import { getSettings } from "@/services/catalog";

const TOPICS = {
  shipping: "Delivery information",
  returns: "Returns policy",
  exchange: "Size exchange policy",
  "size-guide": "Size guide",
} as const;
type Topic = keyof typeof TOPICS;

export function generateStaticParams() {
  return Object.keys(TOPICS).map((topic) => ({ topic }));
}

export async function generateMetadata({ params }: PageProps<"/policies/[topic]">): Promise<Metadata> {
  const { topic } = await params;
  return { title: TOPICS[topic as Topic] ?? "Policy" };
}

async function Body({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  if (!(topic in TOPICS)) notFound();
  const s = await getSettings();
  const text: Record<Topic, React.ReactNode> = {
    shipping: (
      <>
        <p>{s.deliveryInfo}</p>
        <p>
          Standard delivery costs Rs {s.shippingFee.toLocaleString("en-PK")} and is free on orders over Rs{" "}
          {s.freeShippingThreshold.toLocaleString("en-PK")}. Cash on Delivery is available nationwide.
        </p>
      </>
    ),
    returns: <p>{s.returnPolicy}</p>,
    exchange: <p>{s.exchangePolicy}</p>,
    "size-guide": <SizeGuideTable />,
  };
  return (
    <>
      <h1 className="font-display text-4xl tracking-tight">{TOPICS[topic as Topic]}</h1>
      <div className="mt-6 space-y-4 whitespace-pre-line leading-relaxed text-foreground/85">{text[topic as Topic]}</div>
      {s.whatsappNumber && (
        <p className="mt-8 text-sm text-muted-foreground">
          Questions? WhatsApp us at{" "}
          <a className="underline" href={`https://wa.me/${s.whatsappNumber}`}>+{s.whatsappNumber}</a>.
        </p>
      )}
    </>
  );
}

export default function PolicyPage({ params }: PageProps<"/policies/[topic]">) {
  return (
    <div className="container-page max-w-3xl py-12 md:py-16">
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <Body params={params} />
      </Suspense>
    </div>
  );
}
