export const AMENITIES = [
  "wifi",
  "pool",
  "gym",
  "spa",
  "parking",
  "breakfast",
  "pets",
  "shuttle",
  "restaurant",
  "ev",
] as const;

export type Amenity = (typeof AMENITIES)[number];

export function isAmenity(value: string): value is Amenity {
  return (AMENITIES as readonly string[]).includes(value);
}

/** Parses the comma separated DB representation into a typed list. */
export function parseAmenities(raw: string): Amenity[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(isAmenity);
}

export function serializeAmenities(list: readonly Amenity[]): string {
  return [...new Set(list)].sort().join(",");
}
