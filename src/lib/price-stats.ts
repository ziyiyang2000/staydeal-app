export interface PricePoint {
  capturedAt: Date;
  providerId: string;
  priceCents: number;
}

export interface DailyRow {
  date: string; // yyyy-mm-dd
  best: number; // cents
  [providerId: string]: number | string;
}

/** Pivots snapshots into one row per day with a column per provider + best. */
export function toDailySeries(points: readonly PricePoint[]): DailyRow[] {
  const byDay = new Map<string, Map<string, number>>();
  for (const p of points) {
    const day = p.capturedAt.toISOString().slice(0, 10);
    const providers = byDay.get(day) ?? new Map<string, number>();
    const existing = providers.get(p.providerId);
    // Keep the lowest observation of the day per provider.
    if (existing === undefined || p.priceCents < existing)
      providers.set(p.providerId, p.priceCents);
    byDay.set(day, providers);
  }

  return [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, providers]) => {
      const row: DailyRow = { date, best: Math.min(...providers.values()) };
      for (const [id, cents] of providers) row[id] = cents;
      return row;
    });
}

export interface PriceStats {
  current: number;
  min: number;
  max: number;
  average: number;
  /** Change of best price over the window (ratio, negative = cheaper). */
  trend: number;
  /** Where today sits between min (0) and max (1). */
  percentile: number;
}

export function computeStats(series: readonly { best: number }[]): PriceStats | null {
  if (series.length === 0) return null;
  const values = series.map((r) => r.best);
  const current = values.at(-1) ?? 0;
  const first = values[0] ?? current;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const average = Math.round(values.reduce((s, v) => s + v, 0) / values.length);
  return {
    current,
    min,
    max,
    average,
    trend: first ? (current - first) / first : 0,
    percentile: max === min ? 0.5 : (current - min) / (max - min),
  };
}

export type DealLabel = "great" | "good" | "fair" | "high";

/**
 * 0-100 deal score: how cheap today's best price is relative to the recent
 * window, nudged by guest rating. Used for badges and "sort by deal".
 */
export function dealScore(stats: PriceStats, rating: number): number {
  const cheapness = 1 - stats.percentile; // 1 = at historical low
  const vsAverage = stats.average ? (stats.average - stats.current) / stats.average : 0;
  const quality = Math.min(1, Math.max(0, (rating - 6) / 4));
  const raw = cheapness * 55 + Math.max(-0.2, Math.min(0.2, vsAverage)) * 100 + quality * 25;
  return Math.round(Math.min(100, Math.max(0, raw)));
}

export function dealLabel(score: number): DealLabel {
  if (score >= 75) return "great";
  if (score >= 55) return "good";
  if (score >= 35) return "fair";
  return "high";
}
