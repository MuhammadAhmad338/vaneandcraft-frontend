import type { Metadata } from "next";
import { TrackForm } from "./track-form";

export const metadata: Metadata = { title: "Track your order" };

export default function TrackOrderPage() {
  return (
    <div className="container-page max-w-2xl py-12 md:py-16">
      <p className="eyebrow">Order tracking</p>
      <h1 className="mt-2 font-display text-4xl tracking-tight">Where’s my order?</h1>
      <p className="mt-3 text-muted-foreground">Enter your order number and the mobile number used at checkout.</p>
      <TrackForm />
    </div>
  );
}
