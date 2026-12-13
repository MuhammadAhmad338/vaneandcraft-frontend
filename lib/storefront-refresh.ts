import { refreshStorefront as refreshServerCatalog } from "@/app/actions";

/** Same-browser channel the admin uses to tell open storefront tabs their catalog is stale. */
export const CATALOG_CHANNEL = "vc-catalog";

/**
 * Call after any admin change to products, categories, inventory, reviews or settings.
 * 1. Clears the server's cached catalog (updateTag), so new visits get fresh data.
 * 2. Tells storefront tabs open in this browser to drop their client cache right away;
 *    without this they would keep showing old data for up to the 5-minute `stale` time.
 */
export async function refreshStorefront() {
  await refreshServerCatalog();
  if (typeof BroadcastChannel !== "undefined") {
    const channel = new BroadcastChannel(CATALOG_CHANNEL);
    channel.postMessage("changed");
    channel.close();
  }
}
