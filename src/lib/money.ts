// All money is stored as integer minor units (centimes). Never use floats for math.

export const CURRENCY = "MAD";

const fmt = new Intl.NumberFormat("fr-MA", {
  style: "currency",
  currency: "MAD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** Format centimes → "1 799 Dh" (Moroccan dirham). */
export function formatMoney(cents: number): string {
  return fmt.format(cents / 100);
}

/** Percentage saved between compareAt and price, rounded. 0 if no discount. */
export function discountPct(priceCents: number, compareAtCents?: number | null): number {
  if (!compareAtCents || compareAtCents <= priceCents) return 0;
  return Math.round(((compareAtCents - priceCents) / compareAtCents) * 100);
}
