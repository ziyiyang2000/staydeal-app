import { MockProviderAdapter, type MockProviderProfile } from "./mock-provider";
import type { ProviderAdapter, RateSource } from "./types";

/**
 * Fictional providers used by the demo. Names and domains are invented and
 * deliberately use the reserved `.example` TLD.
 */
export const MOCK_PROVIDERS: readonly (MockProviderProfile & { color: string })[] = [
  {
    id: "voyagio",
    name: "Voyagio",
    website: "https://voyagio.example",
    color: "#6366f1",
    feeRate: 0.08,
    availability: 0.97,
    refundableRate: 0.7,
    breakfastRate: 0.35,
  },
  {
    id: "stayhub",
    name: "StayHub",
    website: "https://stayhub.example",
    color: "#10b981",
    feeRate: 0.05,
    availability: 0.92,
    refundableRate: 0.5,
    breakfastRate: 0.2,
  },
  {
    id: "roomradar",
    name: "RoomRadar",
    website: "https://roomradar.example",
    color: "#f59e0b",
    feeRate: 0.11,
    availability: 0.95,
    refundableRate: 0.85,
    breakfastRate: 0.55,
  },
  {
    id: "nightowl",
    name: "NightOwl Travel",
    website: "https://nightowl.example",
    color: "#ec4899",
    feeRate: 0.03,
    availability: 0.85,
    refundableRate: 0.3,
    breakfastRate: 0.1,
  },
];

export function providerColor(id: string): string {
  return MOCK_PROVIDERS.find((p) => p.id === id)?.color ?? "#64748b";
}

export function createAdapters(rates: RateSource): ProviderAdapter[] {
  return MOCK_PROVIDERS.map((profile) => new MockProviderAdapter(profile, rates));
}
