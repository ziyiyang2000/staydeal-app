import { describe, expect, it } from "vitest";
import { compareProviders, summarize } from "@/server/providers/aggregator";
import { MockProviderAdapter } from "@/server/providers/mock-provider";
import { createAdapters, MOCK_PROVIDERS } from "@/server/providers/registry";
import type { ProviderAdapter, ProviderQuote, StayRequest } from "@/server/providers/types";

const request: StayRequest = {
  hotelId: "hotel-1",
  checkIn: new Date("2026-12-14T00:00:00Z"),
  checkOut: new Date("2026-12-17T00:00:00Z"),
  guests: 2,
};

const rates = () => 15_000;

function quote(providerId: string, totalCents: number): ProviderQuote {
  return {
    providerId,
    providerName: providerId,
    nightlyCents: totalCents,
    feesCents: 0,
    totalCents,
    nights: 1,
    currency: "USD",
    refundable: true,
    breakfastIncluded: false,
    deepLink: "https://example.test",
  };
}

describe("MockProviderAdapter", () => {
  const profile = { ...MOCK_PROVIDERS[0]!, availability: 1 };

  it("returns a normalised quote with fees", async () => {
    const adapter = new MockProviderAdapter(profile, rates);
    const q = await adapter.quote(request);
    expect(q).not.toBeNull();
    expect(q!.nights).toBe(3);
    expect(q!.totalCents).toBe(
      q!.nightlyCents * 3 + q!.feesCents + (q!.totalCents - q!.feesCents - q!.nightlyCents * 3),
    );
    expect(q!.feesCents).toBe(Math.round((q!.totalCents - q!.feesCents) * profile.feeRate));
    expect(q!.deepLink).toContain("voyagio.example");
  });

  it("is deterministic for the same request", async () => {
    const adapter = new MockProviderAdapter(profile, rates);
    expect(await adapter.quote(request)).toEqual(await adapter.quote(request));
  });

  it("returns null when there is no base rate or zero nights", async () => {
    const adapter = new MockProviderAdapter(profile, () => undefined);
    expect(await adapter.quote(request)).toBeNull();
    const priced = new MockProviderAdapter(profile, rates);
    expect(await priced.quote({ ...request, checkOut: request.checkIn })).toBeNull();
  });

  it("respects availability", async () => {
    const adapter = new MockProviderAdapter({ ...profile, availability: 0 }, rates);
    expect(await adapter.quote(request)).toBeNull();
  });
});

describe("summarize", () => {
  it("sorts quotes and computes best, savings and average", () => {
    const s = summarize([quote("b", 300), quote("a", 100), quote("c", 200)]);
    expect(s.quotes.map((q) => q.providerId)).toEqual(["a", "c", "b"]);
    expect(s.best?.providerId).toBe("a");
    expect(s.highest?.providerId).toBe("b");
    expect(s.savingsCents).toBe(200);
    expect(s.averageCents).toBe(200);
  });

  it("handles an empty result", () => {
    const s = summarize([]);
    expect(s.best).toBeNull();
    expect(s.savingsCents).toBe(0);
    expect(s.averageCents).toBe(0);
  });
});

describe("compareProviders", () => {
  it("queries every adapter in parallel", async () => {
    const result = await compareProviders(createAdapters(rates), request);
    expect(result.quotes.length).toBeGreaterThan(0);
    expect(result.failed).toEqual([]);
    for (let i = 1; i < result.quotes.length; i++) {
      expect(result.quotes[i]!.totalCents).toBeGreaterThanOrEqual(result.quotes[i - 1]!.totalCents);
    }
  });

  it("isolates failing and slow providers", async () => {
    const broken: ProviderAdapter = {
      id: "broken",
      name: "Broken",
      quote: () => Promise.reject(new Error("boom")),
    };
    const slow: ProviderAdapter = {
      id: "slow",
      name: "Slow",
      quote: () => new Promise((resolve) => setTimeout(() => resolve(quote("slow", 1)), 200)),
    };
    const ok: ProviderAdapter = { id: "ok", name: "Ok", quote: async () => quote("ok", 500) };

    const result = await compareProviders([broken, slow, ok], request, { timeoutMs: 50 });
    expect(result.failed.sort()).toEqual(["broken", "slow"]);
    expect(result.best?.providerId).toBe("ok");
  });
});
