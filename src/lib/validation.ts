import { z } from "zod";
import { AMENITIES, isAmenity } from "./amenities";
import { defaultStay, nightsBetween, parseIsoDate, toIsoDate } from "./dates";

export const SORT_OPTIONS = ["deal", "price-asc", "price-desc", "rating"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

const isoDate = z
  .string()
  .refine((v) => parseIsoDate(v) !== null, { message: "Expected a yyyy-mm-dd date" });

const optionalNumber = (min: number, max: number) =>
  z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : v),
    z.coerce.number().min(min).max(max).optional(),
  );

const amenityList = z.preprocess(
  (v) => {
    if (v === undefined || v === null || v === "") return [];
    const list = Array.isArray(v) ? v : String(v).split(",");
    // Keep known amenities; a typo in one value must not drop the rest.
    return list.map((s) => String(s).trim()).filter(isAmenity);
  },
  z.array(z.enum(AMENITIES)),
);

export const searchParamsSchema = z
  .object({
    city: z.string().trim().max(60).optional().default(""),
    checkIn: isoDate.optional(),
    checkOut: isoDate.optional(),
    guests: z.coerce.number().int().min(1).max(8).optional().default(2),
    minPrice: optionalNumber(0, 10_000),
    maxPrice: optionalNumber(0, 10_000),
    minRating: optionalNumber(0, 10),
    stars: optionalNumber(1, 5),
    amenities: amenityList.optional().default([]),
    sort: z.enum(SORT_OPTIONS).optional().default("deal"),
    page: z.coerce.number().int().min(1).max(100).optional().default(1),
  })
  .transform((input) => {
    const fallback = defaultStay();
    let checkIn = parseIsoDate(input.checkIn) ?? fallback.checkIn;
    let checkOut = parseIsoDate(input.checkOut) ?? fallback.checkOut;
    // Repair inverted or overly long ranges instead of failing the whole search.
    const nights = nightsBetween(checkIn, checkOut);
    if (nights < 1 || nights > 30) {
      checkIn = parseIsoDate(input.checkIn) ?? fallback.checkIn;
      checkOut = new Date(checkIn.getTime() + 2 * 86_400_000);
    }
    const [minPrice, maxPrice] =
      input.minPrice !== undefined &&
      input.maxPrice !== undefined &&
      input.minPrice > input.maxPrice
        ? [input.maxPrice, input.minPrice]
        : [input.minPrice, input.maxPrice];
    return { ...input, minPrice, maxPrice, checkIn, checkOut };
  });

export type SearchFilters = z.output<typeof searchParamsSchema>;

/** Accepts Next.js `searchParams` (string | string[] | undefined values). */
export function parseSearchParams(
  params: Record<string, string | string[] | undefined> | URLSearchParams,
): SearchFilters {
  const raw: Record<string, unknown> = {};
  const entries =
    params instanceof URLSearchParams
      ? [...params.keys()].map((k) => [k, params.getAll(k)] as const)
      : Object.entries(params);
  for (const [key, value] of entries) {
    if (Array.isArray(value)) raw[key] = key === "amenities" ? value : value[0];
    else raw[key] = value;
  }
  const result = searchParamsSchema.safeParse(raw);
  // Invalid fields are dropped one by one so a single bad param never 500s.
  if (result.success) return result.data;
  const bad = new Set(result.error.issues.map((i) => String(i.path[0])));
  for (const key of bad) delete raw[key];
  return searchParamsSchema.parse(raw);
}

export function filtersToQuery(filters: Partial<SearchFilters>): string {
  const q = new URLSearchParams();
  if (filters.city) q.set("city", filters.city);
  if (filters.checkIn) q.set("checkIn", toIsoDate(filters.checkIn));
  if (filters.checkOut) q.set("checkOut", toIsoDate(filters.checkOut));
  if (filters.guests) q.set("guests", String(filters.guests));
  if (filters.minPrice !== undefined) q.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) q.set("maxPrice", String(filters.maxPrice));
  if (filters.minRating !== undefined) q.set("minRating", String(filters.minRating));
  if (filters.stars !== undefined) q.set("stars", String(filters.stars));
  if (filters.amenities?.length) q.set("amenities", filters.amenities.join(","));
  if (filters.sort && filters.sort !== "deal") q.set("sort", filters.sort);
  if (filters.page && filters.page > 1) q.set("page", String(filters.page));
  return q.toString();
}

export const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(8).max(128),
});

export const registerSchema = credentialsSchema.extend({
  name: z.string().trim().min(2).max(60),
});

export const watchSchema = z.object({
  hotelId: z.string().min(1),
  targetPrice: optionalNumber(1, 100_000),
  dropThreshold: z.coerce.number().min(0.01).max(0.5).optional().default(0.05),
});
