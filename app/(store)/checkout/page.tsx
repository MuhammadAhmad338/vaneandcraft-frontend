import type { Metadata } from "next";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="container-page py-10 md:py-14">
      <h1 className="font-display text-4xl tracking-tight">Checkout</h1>
      <CheckoutForm />
    </div>
  );
}
