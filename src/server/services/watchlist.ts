import "server-only";
import { db } from "@/server/db";
import { loadDailySeries } from "./history";

/** Current best nightly price (cents) per hotel, from the latest snapshots. */
export async function currentBestPrices(hotelIds: readonly string[]) {
  const latest = await db.priceSnapshot.findMany({
    where: { hotelId: { in: [...hotelIds] } },
    orderBy: { capturedAt: "desc" },
    distinct: ["hotelId", "providerId"],
    select: { hotelId: true, providerId: true, priceCents: true },
  });
  const best = new Map<string, { priceCents: number; providerId: string }>();
  for (const s of latest) {
    const current = best.get(s.hotelId);
    if (!current || s.priceCents < current.priceCents) {
      best.set(s.hotelId, { priceCents: s.priceCents, providerId: s.providerId });
    }
  }
  return best;
}

export async function getWatchlist(userId: string) {
  const items = await db.watchlistItem.findMany({
    where: { userId },
    include: { hotel: true },
    orderBy: { createdAt: "desc" },
  });
  const ids = items.map((i) => i.hotelId);
  const [best, series] = await Promise.all([currentBestPrices(ids), loadDailySeries(ids, 30)]);

  return items.map((item) => {
    const daily = series.get(item.hotelId) ?? [];
    const first = daily[0]?.best;
    const current = best.get(item.hotelId);
    return {
      ...item,
      currentCents: current?.priceCents ?? null,
      currentProviderId: current?.providerId ?? null,
      change30d: first && current ? (current.priceCents - first) / first : 0,
      sparkline: daily.map((d) => d.best),
      targetReached:
        item.targetPriceCents !== null &&
        current !== undefined &&
        current.priceCents <= item.targetPriceCents,
    };
  });
}

export type WatchlistEntry = Awaited<ReturnType<typeof getWatchlist>>[number];

export async function getAlerts(userId: string, take = 20) {
  const alerts = await db.priceAlert.findMany({
    where: { userId },
    include: { hotel: { select: { name: true, slug: true, city: true } }, provider: true },
    orderBy: { createdAt: "desc" },
    take,
  });
  const now = Date.now();
  // Relative age in whole days (negative = past), used for "2 days ago" labels.
  return alerts.map((a) => ({
    ...a,
    ageDays: Math.round((a.createdAt.getTime() - now) / 86_400_000),
  }));
}

export async function unreadAlertCount(userId: string) {
  return db.priceAlert.count({ where: { userId, readAt: null } });
}
