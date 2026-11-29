import { nightsBetween, toIsoDate } from "@/lib/dates";
import { seededUnit } from "@/lib/random";
import { priceStay } from "./rate-model";
import type { ProviderAdapter, ProviderQuote, RateSource, StayRequest } from "./types";

export interface MockProviderProfile {
  id: string;
  name: string;
  website: string;
  /** Service fee as a fraction of the room total (0.08 = 8%). */
  feeRate: number;
  /** Probability [0..1] that a given hotel/date has availability. */
  availability: number;
  /** Probability that the offered rate is refundable. */
  refundableRate: number;
  /** Probability that breakfast is bundled. */
  breakfastRate: number;
  /** Simulated network latency in ms (kept tiny; useful for timeout tests). */
  latencyMs?: number;
}

/**
 * A mock booking provider. It never touches the network: prices come from the
 * seeded `PriceSnapshot` table (via `RateSource`) and the deterministic rate
 * model, so the whole comparison pipeline can be exercised end-to-end.
 */
export class MockProviderAdapter implements ProviderAdapter {
  readonly id: string;
  readonly name: string;

  constructor(
    private readonly profile: MockProviderProfile,
    private readonly rates: RateSource,
  ) {
    this.id = profile.id;
    this.name = profile.name;
  }

  async quote(request: StayRequest): Promise<ProviderQuote | null> {
    if (this.profile.latencyMs) {
      await new Promise((resolve) => setTimeout(resolve, this.profile.latencyMs));
    }

    const nights = nightsBetween(request.checkIn, request.checkOut);
    if (nights === 0) return null;

    const base = this.rates(request.hotelId, this.id);
    if (base === undefined) return null;

    const key = [request.hotelId, this.id, toIsoDate(request.checkIn), nights];
    if (seededUnit(...key, "availability") > this.profile.availability) return null;

    const breakdown = priceStay({ baseNightlyCents: base, ...request, providerId: this.id });
    const roomCents = breakdown.reduce((sum, n) => sum + n.cents, 0);
    const feesCents = Math.round(roomCents * this.profile.feeRate);

    return {
      providerId: this.id,
      providerName: this.name,
      nightlyCents: Math.round(roomCents / nights),
      feesCents,
      totalCents: roomCents + feesCents,
      nights,
      currency: "USD",
      refundable: seededUnit(...key, "refundable") < this.profile.refundableRate,
      breakfastIncluded: seededUnit(...key, "breakfast") < this.profile.breakfastRate,
      deepLink: `${this.profile.website}/hotel/${request.hotelId}?checkin=${toIsoDate(
        request.checkIn,
      )}&nights=${nights}&guests=${request.guests}`,
    };
  }
}
