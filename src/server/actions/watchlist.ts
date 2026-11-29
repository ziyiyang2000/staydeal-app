"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { toCents } from "@/lib/money";
import { watchSchema } from "@/lib/validation";
import { getSession } from "@/server/auth";
import { db } from "@/server/db";
import { runPriceCheck } from "@/server/services/price-check";
import { currentBestPrices } from "@/server/services/watchlist";

export type ActionResult =
  { ok: true } | { ok: false; error: "unauthorized" | "invalid" | "rate_limited" };

async function userId() {
  const session = await getSession();
  return session?.user?.id ?? null;
}

function revalidateAll(slug?: string) {
  revalidatePath("/watchlist");
  revalidatePath("/dashboard");
  if (slug) revalidatePath(`/hotels/${slug}`);
}

export async function watchHotel(input: z.input<typeof watchSchema>): Promise<ActionResult> {
  const uid = await userId();
  if (!uid) return { ok: false, error: "unauthorized" };
  const parsed = watchSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };

  const hotel = await db.hotel.findUnique({ where: { id: parsed.data.hotelId } });
  if (!hotel) return { ok: false, error: "invalid" };

  const best = (await currentBestPrices([hotel.id])).get(hotel.id);
  const target = parsed.data.targetPrice !== undefined ? toCents(parsed.data.targetPrice) : null;
  await db.watchlistItem.upsert({
    where: { userId_hotelId: { userId: uid, hotelId: hotel.id } },
    create: {
      userId: uid,
      hotelId: hotel.id,
      targetPriceCents: target,
      dropThreshold: parsed.data.dropThreshold,
      lastSeenCents: best?.priceCents ?? null,
      lastCheckedAt: new Date(),
    },
    update: { targetPriceCents: target, dropThreshold: parsed.data.dropThreshold },
  });
  revalidateAll(hotel.slug);
  return { ok: true };
}

export async function unwatchHotel(hotelId: string): Promise<ActionResult> {
  const uid = await userId();
  if (!uid) return { ok: false, error: "unauthorized" };
  const parsed = z.string().min(1).safeParse(hotelId);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const hotel = await db.hotel.findUnique({ where: { id: parsed.data }, select: { slug: true } });
  await db.watchlistItem.deleteMany({ where: { userId: uid, hotelId: parsed.data } });
  revalidateAll(hotel?.slug);
  return { ok: true };
}

export async function markAlertsRead(): Promise<ActionResult> {
  const uid = await userId();
  if (!uid) return { ok: false, error: "unauthorized" };
  await db.priceAlert.updateMany({
    where: { userId: uid, readAt: null },
    data: { readAt: new Date() },
  });
  revalidateAll();
  return { ok: true };
}

/** Lets a signed-in user trigger the cron job from the dashboard (rate limited). */
export async function triggerPriceCheck(): Promise<ActionResult & { alertsCreated?: number }> {
  const uid = await userId();
  if (!uid) return { ok: false, error: "unauthorized" };
  const last = await db.cronRun.findFirst({ orderBy: { startedAt: "desc" } });
  if (last && Date.now() - last.startedAt.getTime() < 15_000)
    return { ok: false, error: "rate_limited" };
  const result = await runPriceCheck({ force: true });
  revalidateAll();
  return { ok: true, alertsCreated: result.alertsCreated };
}
