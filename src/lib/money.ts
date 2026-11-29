export type Currency = "USD";

/** Formats an amount stored in minor units (cents). */
export function formatMoney(cents: number, locale = "en", currency: Currency = "USD"): string {
  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Math.round(cents) / 100);
}

/** Converts a major-unit amount (e.g. 129.5 dollars) to integer cents. */
export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

/** Relative change from `from` to `to`, e.g. -0.12 for a 12% drop. */
export function percentChange(from: number, to: number): number {
  if (from === 0) return 0;
  return (to - from) / from;
}

export function formatPercent(ratio: number, locale = "en", digits = 0): string {
  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US", {
    style: "percent",
    maximumFractionDigits: digits,
    signDisplay: "exceptZero",
  }).format(ratio);
}
