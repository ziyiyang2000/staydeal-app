import { describe, expect, it } from "vitest";
import { toIsoDate } from "@/lib/dates";
import {
  credentialsSchema,
  filtersToQuery,
  parseSearchParams,
  watchSchema,
} from "@/lib/validation";

describe("parseSearchParams", () => {
  it("applies sensible defaults", () => {
    const f = parseSearchParams({});
    expect(f.city).toBe("");
    expect(f.guests).toBe(2);
    expect(f.sort).toBe("deal");
    expect(f.amenities).toEqual([]);
    expect(f.checkOut.getTime()).toBeGreaterThan(f.checkIn.getTime());
  });

  it("parses filters from Next.js search params", () => {
    const f = parseSearchParams({
      city: " Tokyo ",
      checkIn: "2026-12-20",
      checkOut: "2026-12-23",
      minPrice: "80",
      maxPrice: "300",
      minRating: "8.5",
      amenities: "pool,spa",
      sort: "price-asc",
    });
    expect(f.city).toBe("Tokyo");
    expect(toIsoDate(f.checkIn)).toBe("2026-12-20");
    expect(toIsoDate(f.checkOut)).toBe("2026-12-23");
    expect(f.minPrice).toBe(80);
    expect(f.maxPrice).toBe(300);
    expect(f.minRating).toBe(8.5);
    expect(f.amenities).toEqual(["pool", "spa"]);
    expect(f.sort).toBe("price-asc");
  });

  it("accepts repeated amenity params and URLSearchParams", () => {
    const f = parseSearchParams(new URLSearchParams("amenities=wifi&amenities=gym"));
    expect(f.amenities).toEqual(["wifi", "gym"]);
  });

  it("drops invalid values instead of throwing", () => {
    const f = parseSearchParams({
      guests: "99",
      sort: "bogus",
      amenities: "wifi,jacuzzi",
      checkIn: "2026-02-31",
    });
    expect(f.guests).toBe(2);
    expect(f.sort).toBe("deal");
    // Unknown amenities are ignored; valid ones in the same list are kept.
    expect(f.amenities).toEqual(["wifi"]);
  });

  it("keeps known amenities when mixed with unknown ones", () => {
    const fromCsv = parseSearchParams({ amenities: "pool,jacuzzi,wifi,hot-tub" });
    expect(fromCsv.amenities).toEqual(["pool", "wifi"]);
    const fromRepeated = parseSearchParams(
      new URLSearchParams("amenities=spa&amenities=unknown&amenities=gym"),
    );
    expect(fromRepeated.amenities).toEqual(["spa", "gym"]);
  });

  it("repairs inverted date ranges and swaps inverted prices", () => {
    const f = parseSearchParams({
      checkIn: "2026-12-20",
      checkOut: "2026-12-10",
      minPrice: "500",
      maxPrice: "100",
    });
    expect(toIsoDate(f.checkOut)).toBe("2026-12-22");
    expect([f.minPrice, f.maxPrice]).toEqual([100, 500]);
  });

  it("round-trips through filtersToQuery", () => {
    const f = parseSearchParams({
      city: "Paris",
      checkIn: "2026-12-20",
      checkOut: "2026-12-22",
      amenities: "spa",
    });
    const again = parseSearchParams(new URLSearchParams(filtersToQuery(f)));
    expect(again).toEqual(f);
  });
});

describe("credentialsSchema / watchSchema", () => {
  it("normalises email and enforces password length", () => {
    expect(
      credentialsSchema.parse({ email: " Demo@StayDeal.dev ", password: "demo1234" }).email,
    ).toBe("demo@staydeal.dev");
    expect(credentialsSchema.safeParse({ email: "x@y.z", password: "short" }).success).toBe(false);
  });

  it("coerces the optional target price", () => {
    expect(watchSchema.parse({ hotelId: "h", targetPrice: "120" }).targetPrice).toBe(120);
    expect(watchSchema.parse({ hotelId: "h", targetPrice: "" }).targetPrice).toBeUndefined();
  });
});
