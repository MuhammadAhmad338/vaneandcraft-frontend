"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { CATALOG_CHANNEL } from "@/lib/storefront-refresh";

/** Refreshes this storefront tab when the admin (in another tab) changes the catalog. */
export function CatalogSync() {
  const router = useRouter();
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel(CATALOG_CHANNEL);
    channel.onmessage = () => router.refresh();
    return () => channel.close();
  }, [router]);
  return null;
}
