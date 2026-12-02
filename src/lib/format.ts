import type { Locale } from "@/config/site";

export function roundQuantity(qty: number): number {
  return Math.round(qty * 100) / 100;
}

export function formatQuantity(qty: number, locale: Locale): string {
  const clean = roundQuantity(qty);
  const str = String(clean);
  return locale === "fr" ? str.replace(".", ",") : str;
}
