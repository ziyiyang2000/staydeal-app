import { describe, expect, it } from "vitest";
import { evaluateWatch } from "@/lib/alerts";

describe("evaluateWatch", () => {
  it("does not alert on the first observation", () => {
    const r = evaluateWatch(
      { targetPriceCents: null, dropThreshold: 0.05, lastSeenCents: null },
      10_000,
    );
    expect(r.shouldAlert).toBe(false);
  });

  it("alerts when the price drops by at least the threshold", () => {
    const r = evaluateWatch(
      { targetPriceCents: null, dropThreshold: 0.05, lastSeenCents: 10_000 },
      9_400,
    );
    expect(r).toMatchObject({ shouldAlert: true, reason: "price_drop", previousCents: 10_000 });
    expect(r.dropRatio).toBeCloseTo(0.06);
  });

  it("ignores drops smaller than the threshold", () => {
    const r = evaluateWatch(
      { targetPriceCents: null, dropThreshold: 0.1, lastSeenCents: 10_000 },
      9_500,
    );
    expect(r.shouldAlert).toBe(false);
  });

  it("ignores price increases", () => {
    const r = evaluateWatch(
      { targetPriceCents: null, dropThreshold: 0.05, lastSeenCents: 10_000 },
      12_000,
    );
    expect(r.shouldAlert).toBe(false);
    expect(r.dropRatio).toBeLessThan(0);
  });

  it("alerts once when the target price is crossed", () => {
    const watch = { targetPriceCents: 9_000, dropThreshold: 0.5, lastSeenCents: 9_200 };
    expect(evaluateWatch(watch, 8_990)).toMatchObject({
      shouldAlert: true,
      reason: "target_reached",
    });
    // Already below target last time: no duplicate target alert.
    expect(evaluateWatch({ ...watch, lastSeenCents: 8_990 }, 8_950).shouldAlert).toBe(false);
  });

  it("prefers the target reason when both rules match", () => {
    const r = evaluateWatch(
      { targetPriceCents: 9_000, dropThreshold: 0.05, lastSeenCents: 10_000 },
      8_500,
    );
    expect(r.reason).toBe("target_reached");
  });
});
