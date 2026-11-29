import type { NextRequest } from "next/server";
import { apiError, json } from "@/lib/api";
import { parseSearchParams } from "@/lib/validation";
import { getHotelDetail } from "@/server/services/hotels";

export const dynamic = "force-dynamic";

/** GET /api/hotels/:slug: provider comparison, 90-day history and stats. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const filters = parseSearchParams(request.nextUrl.searchParams);
  const detail = await getHotelDetail(slug, {
    checkIn: filters.checkIn,
    checkOut: filters.checkOut,
    guests: filters.guests,
  });
  if (!detail) return apiError(404, "Hotel not found");
  const { hotel, comparison, series, stats, deal } = detail;
  return json({ hotel, comparison, history: series, stats, deal });
}
