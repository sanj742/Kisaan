import type { CartLine } from "../types";
const storageKey = "kisaan.guest-cart.v2";
export function guestCart(): { key: string; items: CartLine[] } {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (typeof value?.key === "string" && Array.isArray(value.items))
      return value;
  } catch {
    /* Storage may be disabled. */
  }
  return { key: crypto.randomUUID(), items: [] };
}
export function saveGuest(items: CartLine[], key = crypto.randomUUID()) {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ key, items }));
  } catch {
    /* Keep the guest cart in memory. */
  }
}
