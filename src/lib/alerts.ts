/**
 * Pure price-drop evaluation used by the cron job. Kept free of I/O so the
 * business rules are trivially unit-testable.
 */

export type AlertReason = "target_reached" | "price_drop";

export interface WatchState {
  targetPriceCents: number | null;
  dropThreshold: number; // e.g. 0.05 for 5%
  lastSeenCents: number | null;
}

export interface AlertDecision {
  shouldAlert: boolean;
  reason: AlertReason | null;
  previousCents: number;
  currentCents: number;
  dropRatio: number;
}

export function evaluateWatch(watch: WatchState, currentCents: number): AlertDecision {
  const previous = watch.lastSeenCents ?? currentCents;
  const dropRatio = previous > 0 ? (previous - currentCents) / previous : 0;

  // Target alerts fire once when the price crosses the target from above.
  const crossedTarget =
    watch.targetPriceCents !== null &&
    currentCents <= watch.targetPriceCents &&
    (watch.lastSeenCents === null || watch.lastSeenCents > watch.targetPriceCents);

  if (crossedTarget) {
    return {
      shouldAlert: true,
      reason: "target_reached",
      previousCents: previous,
      currentCents,
      dropRatio,
    };
  }

  if (watch.lastSeenCents !== null && dropRatio >= watch.dropThreshold) {
    return {
      shouldAlert: true,
      reason: "price_drop",
      previousCents: previous,
      currentCents,
      dropRatio,
    };
  }

  return { shouldAlert: false, reason: null, previousCents: previous, currentCents, dropRatio };
}
