import "server-only";
import { db } from "@/server/db";
import { providerColor } from "@/server/providers/registry";
import { getAlerts, getWatchlist } from "./watchlist";

export async function getDashboard(userId: string) {
  const [watchlist, alerts, unread, cronRuns, alertTotals] = await Promise.all([
    getWatchlist(userId),
    getAlerts(userId, 8),
    db.priceAlert.count({ where: { userId, readAt: null } }),
    db.cronRun.findMany({ orderBy: { startedAt: "desc" }, take: 5 }),
    db.priceAlert.findMany({
      where: { userId },
      select: { previousCents: true, currentCents: true },
    }),
  ]);

  const savingsCents = alertTotals.reduce(
    (s, a) => s + Math.max(0, a.previousCents - a.currentCents),
    0,
  );
  const avgDrop = alertTotals.length
    ? alertTotals.reduce((s, a) => s + (a.previousCents - a.currentCents) / a.previousCents, 0) /
      alertTotals.length
    : 0;
  const belowTarget = watchlist.filter((w) => w.targetReached).length;

  // Price index chart: each watched hotel's best price normalised to 100 on day one.
  const days = Math.max(0, ...watchlist.map((w) => w.sparkline.length));
  const chart = Array.from({ length: days }, (_, i) => {
    const row: Record<string, number | string> = { day: i - days + 1 };
    for (const w of watchlist) {
      const first = w.sparkline[0];
      const value = w.sparkline[i];
      if (first && value) row[w.hotel.slug] = Math.round((value / first) * 1000) / 10;
    }
    return row;
  });
  const chartSeries = watchlist.map((w, i) => ({
    key: w.hotel.slug,
    name: w.hotel.name,
    color: ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#0ea5e9", "#8b5cf6"][i % 6] ?? "#64748b",
  }));

  return {
    watchlist,
    alerts: alerts.map((a) => ({ ...a, providerColor: providerColor(a.providerId) })),
    unread,
    cronRuns,
    stats: {
      watched: watchlist.length,
      unread,
      savingsCents,
      avgDrop,
      belowTarget,
      alertCount: alertTotals.length,
    },
    chart,
    chartSeries,
  };
}
