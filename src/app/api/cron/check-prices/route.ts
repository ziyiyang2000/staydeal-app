import type { NextRequest } from "next/server";
import { apiError, isAuthorizedCron, json } from "@/lib/api";
import { runPriceCheck } from "@/server/services/price-check";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Scheduled by Vercel Cron (see vercel.json). Vercel sends
 * `Authorization: Bearer $CRON_SECRET` automatically when CRON_SECRET is set.
 * Pass `?force=1` to bypass the once-per-day guard (still requires the secret).
 */
export async function GET(request: NextRequest) {
  if (!isAuthorizedCron(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return apiError(401, "Unauthorized");
  }
  const force = request.nextUrl.searchParams.get("force") === "1";
  const result = await runPriceCheck({ force });
  return json({ ok: true, ...result });
}
