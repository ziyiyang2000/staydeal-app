import type { NextRequest } from "next/server";
import { json } from "@/lib/api";
import { toIsoDate } from "@/lib/dates";
import { parseSearchParams } from "@/lib/validation";
import { searchHotels } from "@/server/services/search";

export const dynamic = "force-dynamic";

/**
 * GET /api/hotels?city=Tokyo&checkIn=2026-12-20&checkOut=2026-12-22&amenities=pool
 * Public JSON search endpoint backed by the same service as the UI.
 */
export async function GET(request: NextRequest) {
  const filters = parseSearchParams(request.nextUrl.searchParams);
  const data = await searchHotels(filters);
  return json({
    query: {
      ...filters,
      checkIn: toIsoDate(filters.checkIn),
      checkOut: toIsoDate(filters.checkOut),
    },
    ...data,
  });
}
