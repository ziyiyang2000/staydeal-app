/**
 * Seed catalogue for the demo. Every hotel, brand and provider here is
 * fictional; coordinates are approximate city-centre locations.
 */

export interface CitySeed {
  city: string;
  country: string;
  lat: number;
  lng: number;
  /** Relative cost of a night vs. the global average. */
  costIndex: number;
  districts: string[];
}

export const CITIES: CitySeed[] = [
  {
    city: "Shanghai",
    country: "China",
    lat: 31.2304,
    lng: 121.4737,
    costIndex: 0.95,
    districts: [
      "The Bund",
      "Jing'an",
      "Xintiandi",
      "Lujiazui",
      "Former French Concession",
      "Hongqiao",
    ],
  },
  {
    city: "Beijing",
    country: "China",
    lat: 39.9042,
    lng: 116.4074,
    costIndex: 0.9,
    districts: ["Wangfujing", "Sanlitun", "Qianmen", "Chaoyang", "Houhai", "Guomao"],
  },
  {
    city: "Tokyo",
    country: "Japan",
    lat: 35.6762,
    lng: 139.6503,
    costIndex: 1.25,
    districts: ["Shinjuku", "Ginza", "Shibuya", "Asakusa", "Roppongi", "Marunouchi"],
  },
  {
    city: "Singapore",
    country: "Singapore",
    lat: 1.3521,
    lng: 103.8198,
    costIndex: 1.3,
    districts: ["Marina Bay", "Orchard", "Clarke Quay", "Bugis", "Sentosa", "Tanjong Pagar"],
  },
  {
    city: "Bangkok",
    country: "Thailand",
    lat: 13.7563,
    lng: 100.5018,
    costIndex: 0.6,
    districts: ["Sukhumvit", "Silom", "Riverside", "Siam", "Old Town", "Ari"],
  },
  {
    city: "Paris",
    country: "France",
    lat: 48.8566,
    lng: 2.3522,
    costIndex: 1.4,
    districts: [
      "Le Marais",
      "Saint-Germain",
      "Montmartre",
      "Opéra",
      "Latin Quarter",
      "Champs-Élysées",
    ],
  },
  {
    city: "London",
    country: "United Kingdom",
    lat: 51.5072,
    lng: -0.1276,
    costIndex: 1.45,
    districts: [
      "Covent Garden",
      "Shoreditch",
      "South Bank",
      "Kensington",
      "Mayfair",
      "King's Cross",
    ],
  },
  {
    city: "New York",
    country: "United States",
    lat: 40.7128,
    lng: -74.006,
    costIndex: 1.6,
    districts: ["Midtown", "SoHo", "Chelsea", "Lower East Side", "Upper West Side", "Williamsburg"],
  },
  {
    city: "Barcelona",
    country: "Spain",
    lat: 41.3874,
    lng: 2.1686,
    costIndex: 1.05,
    districts: ["Gothic Quarter", "Eixample", "El Born", "Barceloneta", "Gràcia", "Poblenou"],
  },
  {
    city: "Dubai",
    country: "United Arab Emirates",
    lat: 25.2048,
    lng: 55.2708,
    costIndex: 1.2,
    districts: ["Downtown", "Dubai Marina", "Jumeirah", "Deira", "Business Bay", "Palm Jumeirah"],
  },
];

export const BRANDS = [
  { name: "Aurora", style: "boutique" },
  { name: "Harbor Line", style: "business" },
  { name: "Maison Lumen", style: "luxury" },
  { name: "The Linden", style: "boutique" },
  { name: "Nomad Loft", style: "budget" },
  { name: "Cobalt House", style: "business" },
  { name: "Saffron Court", style: "luxury" },
  { name: "Willow & Stone", style: "boutique" },
  { name: "Kinsei", style: "design" },
  { name: "Atlas Commons", style: "budget" },
  { name: "Solstice", style: "luxury" },
  { name: "Driftwood", style: "design" },
] as const;

export type BrandStyle = (typeof BRANDS)[number]["style"];

export const STYLE_PROFILE: Record<
  BrandStyle,
  { stars: [number, number]; base: [number, number]; rating: [number, number]; tagline: string }
> = {
  budget: {
    stars: [2, 3],
    base: [55, 110],
    rating: [7.0, 8.4],
    tagline: "Smart, social rooms for travellers who would rather spend on the city",
  },
  business: {
    stars: [3, 4],
    base: [120, 210],
    rating: [7.6, 8.8],
    tagline: "Quiet rooms, fast Wi-Fi and a lobby that works as hard as you do",
  },
  boutique: {
    stars: [4, 4],
    base: [150, 260],
    rating: [8.2, 9.3],
    tagline: "Characterful rooms curated with local art and a neighbourhood feel",
  },
  design: {
    stars: [4, 5],
    base: [170, 300],
    rating: [8.4, 9.4],
    tagline: "Architect-designed spaces where every corner is photo-ready",
  },
  luxury: {
    stars: [5, 5],
    base: [280, 520],
    rating: [8.8, 9.8],
    tagline: "Five-star service, skyline views and a spa worth staying in for",
  },
};
