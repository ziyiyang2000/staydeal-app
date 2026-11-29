import { describe, expect, it } from "vitest";
import { computeStats, dealLabel, dealScore, toDailySeries } from "@/lib/price-stats";

const at = (s: string) => new Date(`${s}T00:00:00.000Z`);

describe("toDailySeries", () => {
  it("pivots snapshots by day and computes the best price", () => {
    const series = toDailySeries([
      { capturedAt: at("2026-11-02"), providerId: "a", priceCents: 120 },
      { capturedAt: at("2026-11-01"), providerId: "a", priceCents: 100 },
      { capturedAt: at("2026-11-01"), providerId: "b", priceCents: 90 },
      { capturedAt: at("2026-11-02"), providerId: "b", priceCents: 130 },
    ]);
    expect(series).toEqual([
      { date: "2026-11-01", best: 90, a: 100, b: 90 },
      { date: "2026-11-02", best: 120, a: 120, b: 130 },
    ]);
  });

  it("keeps the lowest observation per provider per day", () => {
    const series = toDailySeries([
      { capturedAt: new Date("2026-11-01T01:00:00Z"), providerId: "a", priceCents: 100 },
      { capturedAt: new Date("2026-11-01T20:00:00Z"), providerId: "a", priceCents: 80 },
    ]);
    expect(series[0]?.a).toBe(80);
  });
});

describe("computeStats", () => {
  it("returns null for an empty series", () => {
    expect(computeStats([])).toBeNull();
  });

  it("computes min, max, average, trend and percentile", () => {
    const stats = computeStats([{ best: 200 }, { best: 100 }, { best: 150 }]);
    expect(stats).toEqual({
      current: 150,
      min: 100,
      max: 200,
      average: 150,
      trend: -0.25,
      percentile: 0.5,
    });
  });
});

describe("dealScore", () => {
  it("scores historical lows on well-rated hotels highly", () => {
    const low = computeStats([{ best: 200 }, { best: 180 }, { best: 120 }])!;
    const high = computeStats([{ best: 120 }, { best: 150 }, { best: 200 }])!;
    expect(dealScore(low, 9.2)).toBeGreaterThan(dealScore(high, 9.2));
    expect(dealLabel(dealScore(low, 9.2))).toBe("great");
    expect(dealLabel(dealScore(high, 6))).toBe("high");
  });

  it("is bounded between 0 and 100", () => {
    const s = computeStats([{ best: 1000 }, { best: 1 }])!;
    expect(dealScore(s, 10)).toBeLessThanOrEqual(100);
    expect(dealScore({ ...s, percentile: 1, current: 5000 }, 0)).toBeGreaterThanOrEqual(0);
  });
});
