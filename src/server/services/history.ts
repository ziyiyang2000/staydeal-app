import "server-only";
import { addDays, startOfUtcDay } from "@/lib/dates";
import { computeStats, toDailySeries, type DailyRow } from "@/lib/price-stats";
import { db } from "@/server/db";

/** Daily best-price series per hotel for the last `days` days. */
export async function loadDailySeries(
  hotelIds: readonly string[],
  days: number,
): Promise<Map<string, DailyRow[]>> {
  const since = addDays(startOfUtcDay(new Date()), -days + 1);
  const snapshots = await db.priceSnapshot.findMany({
    where: { hotelId: { in: [...hotelIds] }, capturedAt: { gte: since } },
    select: { hotelId: true, providerId: true, priceCents: true, capturedAt: true },
    orderBy: { capturedAt: "asc" },
  });
  const grouped = new Map<string, typeof snapshots>();
  for (const s of snapshots) {
    const list = grouped.get(s.hotelId) ?? [];
    list.push(s);
    grouped.set(s.hotelId, list);
  }
  return new Map(hotelIds.map((id) => [id, toDailySeries(grouped.get(id) ?? [])]));
}

export { computeStats };
