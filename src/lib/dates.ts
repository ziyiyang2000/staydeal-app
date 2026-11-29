const DAY_MS = 24 * 60 * 60 * 1000;

/** Returns a new Date at 00:00 UTC of the given date. */
export function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

/** Number of nights between check-in and check-out (never negative). */
export function nightsBetween(checkIn: Date, checkOut: Date): number {
  const diff = startOfUtcDay(checkOut).getTime() - startOfUtcDay(checkIn).getTime();
  return Math.max(0, Math.round(diff / DAY_MS));
}

/** Every night of a stay, as UTC midnight dates (check-out night excluded). */
export function eachNight(checkIn: Date, checkOut: Date): Date[] {
  const nights = nightsBetween(checkIn, checkOut);
  const start = startOfUtcDay(checkIn);
  return Array.from({ length: nights }, (_, i) => addDays(start, i));
}

/** ISO yyyy-mm-dd representation in UTC. */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Parses yyyy-mm-dd as UTC midnight. Returns null for invalid input. */
export function parseIsoDate(value: string | null | undefined): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || toIsoDate(date) !== value ? null : date;
}

/** Default stay used when the user has not picked dates: 2 weeks out, 2 nights. */
export function defaultStay(today = new Date()): { checkIn: Date; checkOut: Date } {
  const checkIn = addDays(startOfUtcDay(today), 14);
  return { checkIn, checkOut: addDays(checkIn, 2) };
}
