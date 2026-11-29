/**
 * Provider adapter contract.
 *
 * Every booking channel (OTA, hotel direct, wholesaler...) is wrapped in an
 * adapter that turns a stay request into a normalised quote. StayDeal ships
 * with mock adapters only (see ./mock-provider.ts): no third-party site is
 * scraped or called. A real integration would implement the same interface.
 */

export interface StayRequest {
  hotelId: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
}

export interface ProviderQuote {
  providerId: string;
  providerName: string;
  /** Average nightly rate in cents, before fees. */
  nightlyCents: number;
  /** Total service fees in cents for the whole stay. */
  feesCents: number;
  /** Final price for the whole stay in cents (rates + fees). */
  totalCents: number;
  nights: number;
  currency: "USD";
  refundable: boolean;
  breakfastIncluded: boolean;
  /** Where the user would be sent to book (mock URL). */
  deepLink: string;
}

export interface ProviderAdapter {
  readonly id: string;
  readonly name: string;
  /** Returns null when the provider has no availability for the request. */
  quote(request: StayRequest): Promise<ProviderQuote | null>;
}

/** Supplies the provider's current base nightly rate for a hotel (cents). */
export type RateSource = (hotelId: string, providerId: string) => number | undefined;
