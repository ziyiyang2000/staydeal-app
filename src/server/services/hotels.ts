import "server-only";
import { parseAmenities } from "@/lib/amenities";
import { computeStats, dealLabel, dealScore } from "@/lib/price-stats";
import { db } from "@/server/db";
import { compareProviders } from "@/server/providers/aggregator";
import { loadDailySeries } from "./history";
import { adaptersFor } from "./rates";

export async function getHotelDetail(
  slug: string,
  stay: { checkIn: Date; checkOut: Date; guests: number },
  userId?: string,
) {
  const hotel = await db.hotel.findUnique({ where: { slug } });
  if (!hotel) return null;

  const [adapters, seriesMap, providers, watch, similar] = await Promise.all([
    adaptersFor([hotel.id]),
    loadDailySeries([hotel.id], 90),
    db.provider.findMany({ orderBy: { name: "asc" } }),
    userId
      ? db.watchlistItem.findUnique({ where: { userId_hotelId: { userId, hotelId: hotel.id } } })
      : Promise.resolve(null),
    db.hotel.findMany({
      where: { city: hotel.city, id: { not: hotel.id } },
      orderBy: { rating: "desc" },
      take: 3,
    }),
  ]);

  const comparison = await compareProviders(adapters, { hotelId: hotel.id, ...stay });
  const series = seriesMap.get(hotel.id) ?? [];
  const stats = computeStats(series);
  const score = stats ? dealScore(stats, hotel.rating) : 50;

  return {
    hotel: { ...hotel, amenities: parseAmenities(hotel.amenities) },
    comparison,
    series,
    stats,
    deal: { score, label: dealLabel(score) },
    providers: providers.map(({ id, name, color }) => ({ id, name, color })),
    watch,
    similar,
  };
}

export type HotelDetail = NonNullable<Awaited<ReturnType<typeof getHotelDetail>>>;
