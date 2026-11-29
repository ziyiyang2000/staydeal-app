import "server-only";
import { evaluateWatch } from "@/lib/alerts";
import { addDays } from "@/lib/dates";
import { seededUnit } from "@/lib/random";
import { db } from "@/server/db";
import { currentBestPrices } from "./watchlist";

export interface PriceCheckResult {
  skipped: boolean;
  snapshotsAdded: number;
  watchesChecked: number;
  alertsCreated: number;
  durationMs: number;
}

const MIN_INTERVAL_MS = 20 * 60 * 60 * 1000; // once a day for scheduled runs

/**
 * Simulates one market refresh from every (mock) provider, then evaluates all
 * watchlist items and records price-drop alerts. Invoked by Vercel Cron via
 * /api/cron/check-prices, or manually from the dashboard.
 */
export async function runPriceCheck(
  options: { now?: Date; force?: boolean } = {},
): Promise<PriceCheckResult> {
  const started = Date.now();
  const now = options.now ?? new Date();

  const lastRun = await db.cronRun.findFirst({ orderBy: { startedAt: "desc" } });
  if (!options.force && lastRun && now.getTime() - lastRun.startedAt.getTime() < MIN_INTERVAL_MS) {
    return { skipped: true, snapshotsAdded: 0, watchesChecked: 0, alertsCreated: 0, durationMs: 0 };
  }

  // 1. Pull a fresh quote from every provider (mean-reverting random walk).
  const since = addDays(now, -30);
  const recent = await db.priceSnapshot.findMany({
    where: { capturedAt: { gte: since } },
    select: { hotelId: true, providerId: true, priceCents: true, capturedAt: true },
    orderBy: { capturedAt: "asc" },
  });
  const byPair = new Map<string, { sum: number; n: number; last: number }>();
  for (const s of recent) {
    const key = `${s.hotelId}:${s.providerId}`;
    const agg = byPair.get(key) ?? { sum: 0, n: 0, last: s.priceCents };
    agg.sum += s.priceCents;
    agg.n += 1;
    agg.last = s.priceCents;
    byPair.set(key, agg);
  }

  const stamp = now.toISOString();
  const rows = [...byPair.entries()].map(([key, agg]) => {
    const [hotelId = "", providerId = ""] = key.split(":");
    const mean = agg.sum / agg.n;
    const noise = (seededUnit(key, stamp, "noise") - 0.5) * 0.08 * agg.last;
    const flashSale = seededUnit(key, stamp, "sale") < 0.08 ? 0.85 : 1;
    const priceCents = Math.max(
      1_000,
      Math.round((agg.last + (mean - agg.last) * 0.25 + noise) * flashSale),
    );
    return { hotelId, providerId, priceCents, capturedAt: now };
  });
  if (rows.length) await db.priceSnapshot.createMany({ data: rows });

  // 2. Evaluate every watch against the new best price.
  const watches = await db.watchlistItem.findMany();
  const best = await currentBestPrices([...new Set(watches.map((w) => w.hotelId))]);
  let alertsCreated = 0;

  for (const watch of watches) {
    const current = best.get(watch.hotelId);
    if (!current) continue;
    const decision = evaluateWatch(watch, current.priceCents);
    await db.$transaction(async (tx) => {
      if (decision.shouldAlert && decision.reason) {
        await tx.priceAlert.create({
          data: {
            userId: watch.userId,
            hotelId: watch.hotelId,
            watchlistItemId: watch.id,
            providerId: current.providerId,
            previousCents: decision.previousCents,
            currentCents: decision.currentCents,
            reason: decision.reason,
          },
        });
        alertsCreated++;
      }
      await tx.watchlistItem.update({
        where: { id: watch.id },
        data: { lastSeenCents: current.priceCents, lastCheckedAt: now },
      });
    });
  }

  const result = {
    skipped: false,
    snapshotsAdded: rows.length,
    watchesChecked: watches.length,
    alertsCreated,
    durationMs: Date.now() - started,
  };
  await db.cronRun.create({
    data: {
      startedAt: now,
      durationMs: result.durationMs,
      snapshotsAdded: result.snapshotsAdded,
      alertsCreated: result.alertsCreated,
      watchesChecked: result.watchesChecked,
    },
  });
  return result;
}
