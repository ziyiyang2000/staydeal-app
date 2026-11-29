import { describe, expect, it } from "vitest";
import {
  guestFactor,
  jitterFactor,
  priceStay,
  seasonFactor,
  weekdayFactor,
} from "@/server/providers/rate-model";

const d = (s: string) => new Date(`${s}T00:00:00.000Z`);

describe("rate model", () => {
  it("charges a premium on Friday and Saturday nights", () => {
    expect(weekdayFactor(d("2026-12-04"))).toBe(1.15); // Friday
    expect(weekdayFactor(d("2026-12-05"))).toBe(1.15); // Saturday
    expect(weekdayFactor(d("2026-12-06"))).toBe(1); // Sunday
  });

  it("applies seasonality by month", () => {
    expect(seasonFactor(d("2026-07-10"))).toBeGreaterThan(seasonFactor(d("2026-01-10")));
  });

  it("adds 12% per extra guest beyond two", () => {
    expect(guestFactor(1)).toBe(1);
    expect(guestFactor(2)).toBe(1);
    expect(guestFactor(4)).toBeCloseTo(1.24);
  });

  it("keeps jitter deterministic and within the spread", () => {
    const a = jitterFactor("h1", "voyagio", d("2026-12-01"));
    const b = jitterFactor("h1", "voyagio", d("2026-12-01"));
    expect(a).toBe(b);
    for (let i = 0; i < 50; i++) {
      const j = jitterFactor(`h${i}`, "stayhub", d("2026-12-01"), 0.06);
      expect(j).toBeGreaterThanOrEqual(0.94);
      expect(j).toBeLessThanOrEqual(1.06);
    }
  });

  it("prices each night of a stay", () => {
    const nights = priceStay({
      baseNightlyCents: 10_000,
      hotelId: "h1",
      providerId: "voyagio",
      checkIn: d("2026-12-04"),
      checkOut: d("2026-12-07"),
      guests: 2,
    });
    expect(nights).toHaveLength(3);
    expect(nights.every((n) => Number.isInteger(n.cents) && n.cents > 0)).toBe(true);
  });
});
