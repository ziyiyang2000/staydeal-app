import { eachNight } from "@/lib/dates";
import { seededUnit } from "@/lib/random";

/**
 * Deterministic nightly rate model used by the mock providers.
 *
 * nightly = base x season(month) x weekday(day) x demand(guests) x jitter
 *
 * All factors are pure functions of their inputs so the same request always
 * yields the same quote, which keeps tests and screenshots stable.
 */

// Northern hemisphere-ish seasonality, index 0 = January.
export const SEASONALITY = [
  0.88, 0.9, 0.97, 1.02, 1.05, 1.12, 1.2, 1.18, 1.04, 1.0, 0.93, 1.1,
] as const;

export function seasonFactor(date: Date): number {
  return SEASONALITY[date.getUTCMonth()] ?? 1;
}

/** Friday and Saturday nights are more expensive. */
export function weekdayFactor(date: Date): number {
  const day = date.getUTCDay();
  return day === 5 || day === 6 ? 1.15 : 1;
}

/** Extra guests add 12% each beyond the second. */
export function guestFactor(guests: number): number {
  return 1 + Math.max(0, guests - 2) * 0.12;
}

/** Provider specific +/- jitter (up to `spread`) for a given night. */
export function jitterFactor(hotelId: string, providerId: string, date: Date, spread = 0.06) {
  const u = seededUnit(hotelId, providerId, date.toISOString().slice(0, 10));
  return 1 + (u * 2 - 1) * spread;
}

export interface NightlyBreakdown {
  date: Date;
  cents: number;
}

export function priceStay(params: {
  baseNightlyCents: number;
  hotelId: string;
  providerId: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
}): NightlyBreakdown[] {
  const { baseNightlyCents, hotelId, providerId, checkIn, checkOut, guests } = params;
  return eachNight(checkIn, checkOut).map((date) => ({
    date,
    cents: Math.round(
      baseNightlyCents *
        seasonFactor(date) *
        weekdayFactor(date) *
        guestFactor(guests) *
        jitterFactor(hotelId, providerId, date),
    ),
  }));
}
