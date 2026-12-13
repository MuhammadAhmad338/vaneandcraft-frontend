"use server";

import { updateTag } from "next/cache";

/** Called by the admin panel after catalog/settings changes so the storefront refreshes immediately. */
export async function refreshStorefront() {
  updateTag("catalog");
}
