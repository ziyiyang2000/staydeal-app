import "server-only";
import type { Prisma } from "@prisma/client";
import { parseAmenities, type Amenity } from "@/lib/amenities";
import { computeStats, dealLabel, dealScore, type DealLabel } from "@/lib/price-stats";
import type { SearchFilters } from "@/lib/validation";
import { db } from "@/server/db";
import { compareProviders } from "@/server/providers/aggregator";
import type { ProviderQuote } from "@/server/providers/types";
import { loadDailySeries } from "./history";
import { adaptersFor } from "./rates";

export const PAGE_SIZE = 12;

export interface HotelResult {
  id: string;
  slug: string;
  name: string;
  city: string;
  country: string;
  stars: number;
  rating: number;
  reviewCount: number;
  coverHue: number;
  amenities: Amenity[];
  best: ProviderQuote;
  providerCount: number;
  savingsCents: number;
  dealScore: number;
  dealLabel: DealLabel;
  /** Best nightly price over the last 30 days (cents), oldest first. */
  sparkline: number[];
}

export interface SearchResponse {
  results: HotelResult[];
  total: number;
  page: number;
  pageCount: number;
}

/** Case-insensitive city match that works the same on SQLite and Postgres. */
async function matchCities(query: string): Promise<string[] | null> {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const cities = await db.hotel.findMany({
    distinct: ["city"],
    select: { city: true, country: true },
  });
  return cities
    .filter((c) => c.city.toLowerCase().includes(q) || c.country.toLowerCase().includes(q))
    .map((c) => c.city);
}

export async function searchHotels(filters: SearchFilters): Promise<SearchResponse> {
  const cities = await matchCities(filters.city);
  const where: Prisma.HotelWhereInput = {
    AND: [
      cities ? { city: { in: cities } } : {},
      filters.minRating !== undefined ? { rating: { gte: filters.minRating } } : {},
      filters.stars !== undefined ? { stars: { gte: filters.stars } } : {},
      ...filters.amenities.map((a) => ({ amenities: { contains: a } })),
    ],
  };

  const hotels = await db.hotel.findMany({ where, orderBy: { rating: "desc" } });
  const ids = hotels.map((h) => h.id);
  const [adapters, series] = await Promise.all([adaptersFor(ids), loadDailySeries(ids, 30)]);

  const enriched = await Promise.all(
    hotels.map(async (hotel) => {
      const comparison = await compareProviders(adapters, {
        hotelId: hotel.id,
        checkIn: filters.checkIn,
        checkOut: filters.checkOut,
        guests: filters.guests,
      });
      if (!comparison.best) return null;
      const daily = series.get(hotel.id) ?? [];
      const stats = computeStats(daily);
      const score = stats ? dealScore(stats, hotel.rating) : 50;
      const result: HotelResult = {
        id: hotel.id,
        slug: hotel.slug,
        name: hotel.name,
        city: hotel.city,
        country: hotel.country,
        stars: hotel.stars,
        rating: hotel.rating,
        reviewCount: hotel.reviewCount,
        coverHue: hotel.coverHue,
        amenities: parseAmenities(hotel.amenities),
        best: comparison.best,
        providerCount: comparison.quotes.length,
        savingsCents: comparison.savingsCents,
        dealScore: score,
        dealLabel: dealLabel(score),
        sparkline: daily.map((d) => d.best),
      };
      return result;
    }),
  );

  const filtered = enriched.filter((r): r is HotelResult => {
    if (!r) return false;
    const nightly = r.best.nightlyCents / 100;
    if (filters.minPrice !== undefined && nightly < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && nightly > filters.maxPrice) return false;
    return true;
  });

  filtered.sort((a, b) => {
    switch (filters.sort) {
      case "price-asc":
        return a.best.nightlyCents - b.best.nightlyCents;
      case "price-desc":
        return b.best.nightlyCents - a.best.nightlyCents;
      case "rating":
        return b.rating - a.rating || b.reviewCount - a.reviewCount;
      default:
        return b.dealScore - a.dealScore;
    }
  });

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  return {
    results: filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: filtered.length,
    page,
    pageCount,
  };
}

export async function listCities(): Promise<{ city: string; country: string; count: number }[]> {
  const groups = await db.hotel.groupBy({
    by: ["city", "country"],
    _count: { _all: true },
    orderBy: { city: "asc" },
  });
  return groups.map((g) => ({ city: g.city, country: g.country, count: g._count._all }));
}

export async function platformStats() {
  const [hotels, cities, snapshots, providers] = await Promise.all([
    db.hotel.count(),
    db.hotel.groupBy({ by: ["city"] }).then((g) => g.length),
    db.priceSnapshot.count(),
    db.provider.count(),
  ]);
  return { hotels, cities, snapshots, providers };
}
