import { describe, expect, it } from "vitest";
import { parseAmenities, serializeAmenities } from "@/lib/amenities";
import { defaultStay, eachNight, nightsBetween, parseIsoDate, toIsoDate } from "@/lib/dates";
import { formatMoney, formatPercent, percentChange, toCents } from "@/lib/money";
import { hashString, mulberry32, seededUnit } from "@/lib/random";
import { chunk, clamp, cn } from "@/lib/utils";

describe("money", () => {
  it("formats cents per locale", () => {
    expect(formatMoney(12_950, "en")).toBe("$130");
    expect(formatMoney(12_950, "zh")).toContain("130");
  });
  it("converts and compares", () => {
    expect(toCents(19.99)).toBe(1999);
    expect(percentChange(200, 150)).toBe(-0.25);
    expect(percentChange(0, 10)).toBe(0);
    expect(formatPercent(-0.25)).toBe("-25%");
  });
});

describe("dates", () => {
  it("counts nights and enumerates them", () => {
    const a = new Date("2026-12-30T15:00:00Z");
    const b = new Date("2027-01-02T09:00:00Z");
    expect(nightsBetween(a, b)).toBe(3);
    expect(eachNight(a, b).map(toIsoDate)).toEqual(["2026-12-30", "2026-12-31", "2027-01-01"]);
    expect(nightsBetween(b, a)).toBe(0);
  });
  it("validates ISO dates strictly", () => {
    expect(parseIsoDate("2026-12-01")).not.toBeNull();
    expect(parseIsoDate("2026-13-01")).toBeNull();
    expect(parseIsoDate("2026-02-30")).toBeNull();
    expect(parseIsoDate("tomorrow")).toBeNull();
  });
  it("builds a default two-night stay two weeks out", () => {
    const { checkIn, checkOut } = defaultStay(new Date("2026-11-29T10:00:00Z"));
    expect(toIsoDate(checkIn)).toBe("2026-12-13");
    expect(nightsBetween(checkIn, checkOut)).toBe(2);
  });
});

describe("amenities", () => {
  it("parses only known amenities and serialises canonically", () => {
    expect(parseAmenities("wifi, pool,unknown")).toEqual(["wifi", "pool"]);
    expect(serializeAmenities(["spa", "wifi", "spa"])).toBe("spa,wifi");
  });
});

describe("random", () => {
  it("is deterministic", () => {
    expect(hashString("staydeal")).toBe(hashString("staydeal"));
    expect(hashString("a")).not.toBe(hashString("b"));
    const r1 = mulberry32(42);
    const r2 = mulberry32(42);
    expect([r1(), r1()]).toEqual([r2(), r2()]);
    const u = seededUnit("x", 1);
    expect(u).toBeGreaterThanOrEqual(0);
    expect(u).toBeLessThan(1);
  });
});

describe("utils", () => {
  it("merges tailwind classes", () => {
    expect(cn("px-2", "px-4", false && "hidden")).toBe("px-4");
  });
  it("clamps and chunks", () => {
    expect(clamp(12, 0, 10)).toBe(10);
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(() => chunk([1], 0)).toThrow();
  });
});
