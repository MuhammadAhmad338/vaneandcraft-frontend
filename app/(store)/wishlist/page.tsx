import type { Metadata } from "next";
import { WishlistView } from "./wishlist-view";

export const metadata: Metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <div className="container-page py-10 md:py-14">
      <h1 className="font-display text-4xl tracking-tight">Wishlist</h1>
      <WishlistView />
    </div>
  );
}
