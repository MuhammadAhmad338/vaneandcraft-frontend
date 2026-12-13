import type { Metadata } from "next";
import { CartView } from "./cart-view";

export const metadata: Metadata = { title: "Shopping bag" };

export default function CartPage() {
  return (
    <div className="container-page py-10 md:py-14">
      <h1 className="font-display text-4xl tracking-tight">Shopping bag</h1>
      <CartView />
    </div>
  );
}
