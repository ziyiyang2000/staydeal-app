/* eslint-disable no-console */
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { serializeAmenities, type Amenity } from "../src/lib/amenities";
import { addDays, startOfUtcDay } from "../src/lib/dates";
import { hashString, mulberry32, pick } from "../src/lib/random";
import { MOCK_PROVIDERS } from "../src/server/providers/registry";
import { BRANDS, CITIES, STYLE_PROFILE } from "./data/catalog";

const prisma = new PrismaClient();

const HISTORY_DAYS = 90;
const HOTELS_PER_CITY = 6;
const DEMO_USER = { email: "demo@staydeal.dev", password: "demo1234", name: "Demo Traveller" };

// Provider pricing personalities relative to the hotel's base rate.
const PROVIDER_BIAS: Record<string, number> = {
  voyagio: 1.0,
  stayhub: 0.97,
  roomradar: 1.05,
  nightowl: 0.94,
};

const AMENITY_POOL: Record<string, Amenity[]> = {
  budget: ["wifi", "breakfast", "pets", "shuttle"],
  business: ["wifi", "gym", "parking", "restaurant", "shuttle", "ev"],
  boutique: ["wifi", "breakfast", "restaurant", "pets", "gym"],
  design: ["wifi", "gym", "pool", "restaurant", "spa", "ev"],
  luxury: ["wifi", "pool", "spa", "gym", "restaurant", "parking", "breakfast", "shuttle", "ev"],
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function between(rng: () => number, [min, max]: readonly [number, number]) {
  return min + rng() * (max - min);
}

async function main() {
  const rng = mulberry32(20261129);
  const today = startOfUtcDay(new Date());

  console.info("Clearing existing data…");
  await prisma.priceAlert.deleteMany();
  await prisma.watchlistItem.deleteMany();
  await prisma.priceSnapshot.deleteMany();
  await prisma.hotel.deleteMany();
  await prisma.provider.deleteMany();
  await prisma.cronRun.deleteMany();
  await prisma.user.deleteMany();

  await prisma.provider.createMany({
    data: MOCK_PROVIDERS.map(({ id, name, website, color, feeRate }) => ({
      id,
      name,
      website,
      color,
      feeRate,
    })),
  });

  console.info("Creating hotels and price history…");
  const hotelIds: string[] = [];
  let snapshotCount = 0;

  for (const city of CITIES) {
    const brands = [...BRANDS].sort(() => rng() - 0.5).slice(0, HOTELS_PER_CITY);
    for (const [i, brand] of brands.entries()) {
      const profile = STYLE_PROFILE[brand.style];
      const district = city.districts[i % city.districts.length] ?? city.city;
      const name = `${brand.name} ${district}`;
      const stars = Math.round(between(rng, profile.stars));
      const rating = Math.round(between(rng, profile.rating) * 10) / 10;
      const pool = AMENITY_POOL[brand.style] ?? ["wifi"];
      const amenities = pool.filter(() => rng() > 0.3);
      if (!amenities.includes("wifi")) amenities.push("wifi");

      const hotel = await prisma.hotel.create({
        data: {
          slug: slugify(`${name}-${city.city}`),
          name,
          city: city.city,
          country: city.country,
          address: `${Math.floor(between(rng, [1, 280]))} ${district} Road, ${city.city}`,
          latitude: city.lat + (rng() - 0.5) * 0.08,
          longitude: city.lng + (rng() - 0.5) * 0.08,
          stars,
          rating,
          reviewCount: Math.floor(between(rng, [180, 6400])),
          description: `${profile.tagline}. Set in ${district}, ${name} puts you minutes from ${city.city}'s best food, transit and sights.`,
          amenities: serializeAmenities(amenities),
          coverHue: hashString(name) % 360,
        },
      });
      hotelIds.push(hotel.id);

      // Random-walk price history per provider, with occasional flash sales.
      const base = between(rng, profile.base) * city.costIndex * 100;
      const dealHotel = rng() < 0.35; // some hotels are currently discounted
      const rows: { hotelId: string; providerId: string; priceCents: number; capturedAt: Date }[] =
        [];
      for (const provider of MOCK_PROVIDERS) {
        const prng = mulberry32(hashString(`${hotel.slug}:${provider.id}`));
        let level = 1;
        let saleDaysLeft = 0;
        for (let d = HISTORY_DAYS - 1; d >= 0; d--) {
          level = Math.min(1.25, Math.max(0.8, level + (prng() - 0.5) * 0.04));
          if (saleDaysLeft === 0 && prng() < 0.03) saleDaysLeft = 2 + Math.floor(prng() * 4);
          let factor = level;
          if (saleDaysLeft > 0) {
            factor *= 0.85;
            saleDaysLeft--;
          }
          if (dealHotel && d < 3) factor *= 0.82;
          rows.push({
            hotelId: hotel.id,
            providerId: provider.id,
            priceCents: Math.round(base * (PROVIDER_BIAS[provider.id] ?? 1) * factor),
            capturedAt: addDays(today, -d),
          });
        }
      }
      await prisma.priceSnapshot.createMany({ data: rows });
      snapshotCount += rows.length;
    }
  }

  console.info("Creating demo user with a watchlist…");
  const user = await prisma.user.create({
    data: {
      email: DEMO_USER.email,
      name: DEMO_USER.name,
      passwordHash: await bcrypt.hash(DEMO_USER.password, 10),
    },
  });

  const watched = [...hotelIds].sort(() => rng() - 0.5).slice(0, 5);
  for (const [i, hotelId] of watched.entries()) {
    const latest = await prisma.priceSnapshot.findMany({
      where: { hotelId, capturedAt: today },
      orderBy: { priceCents: "asc" },
      take: 1,
    });
    const best = latest[0];
    if (!best) continue;
    const item = await prisma.watchlistItem.create({
      data: {
        userId: user.id,
        hotelId,
        targetPriceCents: i % 2 === 0 ? Math.round((best.priceCents * 0.9) / 100) * 100 : null,
        dropThreshold: 0.05,
        lastSeenCents: best.priceCents,
        lastCheckedAt: today,
        createdAt: addDays(today, -(20 + i * 7)),
      },
    });
    // A little alert history so the dashboard is not empty on first run.
    if (i < 3) {
      const previous = Math.round(best.priceCents * (1.08 + i * 0.04));
      await prisma.priceAlert.create({
        data: {
          userId: user.id,
          hotelId,
          watchlistItemId: item.id,
          providerId: best.providerId,
          previousCents: previous,
          currentCents: best.priceCents,
          reason: "price_drop",
          createdAt: addDays(today, -i),
          readAt: i === 0 ? null : addDays(today, -i),
        },
      });
    }
  }

  await prisma.cronRun.create({
    data: {
      startedAt: addDays(today, 0),
      durationMs: 412,
      snapshotsAdded: hotelIds.length * MOCK_PROVIDERS.length,
      alertsCreated: 1,
      watchesChecked: watched.length,
    },
  });

  console.info(
    `Seeded ${CITIES.length} cities, ${hotelIds.length} hotels, ${snapshotCount} price snapshots.`,
  );
  console.info(`Demo login: ${DEMO_USER.email} / ${DEMO_USER.password}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
