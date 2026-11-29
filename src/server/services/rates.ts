import "server-only";
import { db } from "@/server/db";
import { createAdapters } from "@/server/providers/registry";
import type { ProviderAdapter, RateSource } from "@/server/providers/types";

/**
 * Loads the most recent nightly rate per (hotel, provider) and exposes it as a
 * RateSource for the mock adapters. One query regardless of hotel count.
 */
export async function loadRateSource(hotelIds: readonly string[]): Promise<RateSource> {
  if (hotelIds.length === 0) return () => undefined;
  const latest = await db.priceSnapshot.findMany({
    where: { hotelId: { in: [...hotelIds] } },
    orderBy: { capturedAt: "desc" },
    distinct: ["hotelId", "providerId"],
    select: { hotelId: true, providerId: true, priceCents: true },
  });
  const map = new Map(latest.map((s) => [`${s.hotelId}:${s.providerId}`, s.priceCents]));
  return (hotelId, providerId) => map.get(`${hotelId}:${providerId}`);
}

export async function adaptersFor(hotelIds: readonly string[]): Promise<ProviderAdapter[]> {
  return createAdapters(await loadRateSource(hotelIds));
}
