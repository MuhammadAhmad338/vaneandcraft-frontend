/**
 * Thin wrappers over Google Analytics 4 (gtag) and Meta Pixel (fbq).
 * Both are no-ops unless NEXT_PUBLIC_GA_ID / NEXT_PUBLIC_META_PIXEL_ID are set.
 */
type Item = { id: string; name: string; price: number; quantity?: number; size?: string; category?: string };

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

function ga(event: string, params: Record<string, unknown>) {
  window.gtag?.("event", event, params);
}
function fb(event: string, params: Record<string, unknown>) {
  window.fbq?.("track", event, params);
}

const gaItems = (items: Item[]) =>
  items.map((i) => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.quantity ?? 1, item_variant: i.size, item_category: i.category }));

export const track = {
  viewItem(item: Item) {
    ga("view_item", { currency: "PKR", value: item.price, items: gaItems([item]) });
    fb("ViewContent", { content_ids: [item.id], content_name: item.name, content_type: "product", value: item.price, currency: "PKR" });
  },
  addToCart(item: Item) {
    const value = item.price * (item.quantity ?? 1);
    ga("add_to_cart", { currency: "PKR", value, items: gaItems([item]) });
    fb("AddToCart", { content_ids: [item.id], content_name: item.name, content_type: "product", value, currency: "PKR" });
  },
  addToWishlist(item: Item) {
    ga("add_to_wishlist", { currency: "PKR", value: item.price, items: gaItems([item]) });
    fb("AddToWishlist", { content_ids: [item.id], value: item.price, currency: "PKR" });
  },
  beginCheckout(items: Item[], value: number) {
    ga("begin_checkout", { currency: "PKR", value, items: gaItems(items) });
    fb("InitiateCheckout", { content_ids: items.map((i) => i.id), num_items: items.length, value, currency: "PKR" });
  },
  purchase(orderNumber: string, items: Item[], value: number, shipping: number) {
    ga("purchase", { transaction_id: orderNumber, currency: "PKR", value, shipping, items: gaItems(items) });
    fb("Purchase", { content_ids: items.map((i) => i.id), content_type: "product", value, currency: "PKR" });
  },
  search(term: string) {
    ga("search", { search_term: term });
    fb("Search", { search_string: term });
  },
  signUp() {
    ga("sign_up", { method: "email" });
    fb("CompleteRegistration", {});
  },
};
