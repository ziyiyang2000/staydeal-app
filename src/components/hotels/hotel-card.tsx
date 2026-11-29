import { MapPin } from "lucide-react";
import Link from "next/link";
import { Sparkline } from "@/components/charts/sparkline";
import { Card } from "@/components/ui/card";
import { format } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { formatMoney } from "@/lib/money";
import type { HotelResult } from "@/server/services/search";
import { DealBadge } from "./deal-badge";
import { HotelCover } from "./hotel-cover";
import { RatingPill, StarRating } from "./star-rating";

export function HotelCard({
  hotel,
  t,
  locale,
  query,
  layout = "grid",
}: {
  hotel: HotelResult;
  t: Dictionary;
  locale: string;
  query?: string;
  layout?: "grid" | "list";
}) {
  const href = `/hotels/${hotel.slug}${query ? `?${query}` : ""}`;
  const list = layout === "list";

  return (
    <Card
      data-testid="hotel-card"
      className={`group overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lg ${list ? "flex flex-col sm:flex-row" : "flex flex-col"}`}
    >
      <Link href={href} className={list ? "sm:w-64 sm:shrink-0" : ""}>
        <HotelCover
          hue={hotel.coverHue}
          label={hotel.city}
          className={list ? "h-44 sm:h-full" : "h-40"}
        />
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <StarRating stars={hotel.stars} />
            <Link
              href={href}
              className="group-hover:text-primary mt-1 block truncate font-semibold"
            >
              {hotel.name}
            </Link>
            <p className="text-muted-foreground mt-0.5 flex items-center gap-1 text-xs">
              <MapPin className="size-3" /> {hotel.city}, {hotel.country}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <RatingPill rating={hotel.rating} />
            <span className="text-muted-foreground text-[11px]">
              {format(t.search.reviews, { count: hotel.reviewCount.toLocaleString(locale) })}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <DealBadge label={hotel.dealLabel} t={t} />
          {hotel.amenities.slice(0, list ? 4 : 2).map((a) => (
            <span
              key={a}
              className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[11px]"
            >
              {t.amenities[a]}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t pt-3">
          <div>
            <p className="text-muted-foreground text-[11px]">{t.search.trend30}</p>
            <Sparkline values={hotel.sparkline} width={96} height={28} />
          </div>
          <div className="text-right">
            <p className="text-muted-foreground text-xs">
              {hotel.best.providerName} ·{" "}
              {format(t.search.providers, { count: hotel.providerCount })}
            </p>
            <p className="text-2xl font-bold tracking-tight" data-testid="best-price">
              {formatMoney(hotel.best.nightlyCents, locale)}
              <span className="text-muted-foreground text-sm font-normal">
                {" "}
                {t.search.perNight}
              </span>
            </p>
            {hotel.savingsCents > 0 && (
              <p className="text-success text-xs font-medium">
                {format(t.search.save, { amount: formatMoney(hotel.savingsCents, locale) })}
              </p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
