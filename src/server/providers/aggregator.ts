import type { ProviderAdapter, ProviderQuote, StayRequest } from "./types";

export interface Comparison {
  quotes: ProviderQuote[]; // sorted cheapest first
  best: ProviderQuote | null;
  highest: ProviderQuote | null;
  /** Saving of best vs most expensive offer, in cents. */
  savingsCents: number;
  /** Mean total across available offers, in cents. */
  averageCents: number;
  /** Providers that failed or timed out. */
  failed: string[];
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timed out after ${ms}ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error instanceof Error ? error : new Error(String(error)));
      },
    );
  });
}

export function summarize(quotes: ProviderQuote[], failed: string[] = []): Comparison {
  const sorted = [...quotes].sort(
    (a, b) => a.totalCents - b.totalCents || a.providerId.localeCompare(b.providerId),
  );
  const best = sorted[0] ?? null;
  const highest = sorted.at(-1) ?? null;
  const total = sorted.reduce((sum, q) => sum + q.totalCents, 0);
  return {
    quotes: sorted,
    best,
    highest,
    savingsCents: best && highest ? highest.totalCents - best.totalCents : 0,
    averageCents: sorted.length ? Math.round(total / sorted.length) : 0,
    failed,
  };
}

/**
 * Fans a stay request out to every adapter in parallel. A slow or failing
 * provider never breaks the comparison: it is reported in `failed` instead.
 */
export async function compareProviders(
  adapters: readonly ProviderAdapter[],
  request: StayRequest,
  options: { timeoutMs?: number } = {},
): Promise<Comparison> {
  const timeoutMs = options.timeoutMs ?? 2_500;
  const results = await Promise.allSettled(
    adapters.map((adapter) => withTimeout(adapter.quote(request), timeoutMs)),
  );

  const quotes: ProviderQuote[] = [];
  const failed: string[] = [];
  results.forEach((result, index) => {
    const adapter = adapters[index];
    if (!adapter) return;
    if (result.status === "rejected") failed.push(adapter.id);
    else if (result.value) quotes.push(result.value);
  });

  return summarize(quotes, failed);
}
