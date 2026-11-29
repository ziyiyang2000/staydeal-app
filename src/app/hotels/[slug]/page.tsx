import { ArrowDownRight, ArrowLeft, ArrowUpRight, Info, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PriceHistoryChart } from "@/components/charts/price-history-chart";
import { DealBadge } from "@/components/hotels/deal-badge";
import { HotelCover } from "@/components/hotels/hotel-cover";
import { ProviderComparison } from "@/components/hotels/provider-comparison";
import { RatingPill, StarRating } from "@/components/hotels/star-rating";
import { SearchForm } from "@/components/search/search-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { WatchButton } from "@/components/watchlist/watch-button";
import { format } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { formatMoney, formatPercent } from "@/lib/money";
import { filtersToQuery, parseSearchParams } from "@/lib/validation";
import { getSession } from "@/server/auth";
import { db } from "@/server/db";
import { getHotelDetail } from "@/server/services/hotels";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const hotel = await db.hotel.findUnique({
    where: { slug },
    select: { name: true, city: true, description: true },
  });
  if (!hotel) return { title: "Hotel not found" };
  return { title: `${hotel.name}, ${hotel.city}`, description: hotel.description };
}

export default async function HotelPage({ params, searchParams }: Props) {
  const [{ slug }, sp, session, { t, locale }] = await Promise.all([
    params,
    searchParams,
    getSession(),
    getI18n(),
  ]);
  const filters = parseSearchParams(sp);
  const detail = await getHotelDetail(
    slug,
    { checkIn: filters.checkIn, checkOut: filters.checkOut, guests: filters.guests },
    session?.user?.id,
  );
  if (!detail) notFound();

  const { hotel, comparison, series, stats, deal, providers, watch, similar } = detail;
  const stayQuery = filtersToQuery({
    checkIn: filters.checkIn,
    checkOut: filters.checkOut,
    guests: filters.guests,
  });
  const nights = comparison.best?.nights ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link
        href={`/search?${filtersToQuery({ city: hotel.city, checkIn: filters.checkIn, checkOut: filters.checkOut, guests: filters.guests })}`}
        className="text-muted-foreground hover:text-foreground mb-4 inline-flex items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-4" /> {t.hotel.back}
      </Link>

      <div className="overflow-hidden rounded-2xl border">
        <HotelCover
          hue={hotel.coverHue}
          label={`${hotel.city}, ${hotel.country}`}
          size="lg"
          className="h-56 sm:h-72"
        />
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-8">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <StarRating stars={hotel.stars} />
              <h1 className="mt-1 text-3xl font-bold tracking-tight" data-testid="hotel-name">
                {hotel.name}
              </h1>
              <p className="text-muted-foreground mt-1 flex items-center gap-1 text-sm">
                <MapPin className="size-4" /> {hotel.address}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <DealBadge label={deal.label} t={t} score={deal.score} />
              <div className="flex items-center gap-2">
                <RatingPill rating={hotel.rating} />
                <span className="text-muted-foreground text-xs">
                  {format(t.search.reviews, { count: hotel.reviewCount.toLocaleString(locale) })}
                </span>
              </div>
            </div>
          </header>

          <SearchForm
            t={t}
            variant="compact"
            cities={[]}
            action={`/hotels/${hotel.slug}`}
            defaults={{
              city: hotel.city,
              checkIn: filters.checkIn,
              checkOut: filters.checkOut,
              guests: filters.guests,
            }}
          />

          <Card>
            <CardHeader>
              <CardTitle>{t.hotel.compare}</CardTitle>
              <CardDescription>
                {t.hotel.compareHint} · {format(t.search.nights, { count: nights })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProviderComparison
                comparison={comparison}
                providers={providers}
                t={t}
                locale={locale}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t.hotel.history}</CardTitle>
              <CardDescription>{t.hotel.historyHint}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {stats && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <Stat label={t.hotel.current} value={formatMoney(stats.current, locale)} />
                  <Stat label={t.hotel.lowest} value={formatMoney(stats.min, locale)} />
                  <Stat label={t.hotel.average} value={formatMoney(stats.average, locale)} />
                  <Stat
                    label={t.hotel.trend}
                    value={formatPercent(stats.trend, locale, 1)}
                    tone={stats.trend <= 0 ? "good" : "bad"}
                    icon={
                      stats.trend <= 0 ? (
                        <ArrowDownRight className="size-4" />
                      ) : (
                        <ArrowUpRight className="size-4" />
                      )
                    }
                  />
                </div>
              )}
              <PriceHistoryChart data={series} providers={providers} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t.hotel.about}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <p className="text-muted-foreground leading-relaxed">{hotel.description}</p>
              <div>
                <h3 className="mb-2 text-sm font-semibold">{t.hotel.amenities}</h3>
                <div className="flex flex-wrap gap-2">
                  {hotel.amenities.map((a) => (
                    <span key={a} className="rounded-full border px-3 py-1 text-sm">
                      {t.amenities[a]}
                    </span>
                  ))}
                </div>
              </div>
              <p className="bg-muted text-muted-foreground flex items-start gap-2 rounded-lg px-3 py-2 text-xs">
                <Info className="mt-0.5 size-3.5 shrink-0" /> {t.hotel.mockNotice}
              </p>
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Card className="overflow-hidden">
            <div className="bg-gradient-to-br from-indigo-500/10 to-fuchsia-500/10 p-5">
              <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                {t.hotel.best}
              </p>
              {comparison.best ? (
                <>
                  <p
                    className="mt-1 text-4xl font-bold tracking-tight"
                    data-testid="detail-best-price"
                  >
                    {formatMoney(comparison.best.nightlyCents, locale)}
                    <span className="text-muted-foreground text-base font-normal">
                      {" "}
                      {t.search.perNight}
                    </span>
                  </p>
                  <p className="text-muted-foreground mt-1 text-sm">
                    {format(t.search.total, {
                      amount: formatMoney(comparison.best.totalCents, locale),
                    })}{" "}
                    · {comparison.best.providerName}
                  </p>
                </>
              ) : (
                <p className="text-muted-foreground mt-1 text-sm">—</p>
              )}
            </div>
            <CardContent className="pt-5">
              <WatchButton
                hotelId={hotel.id}
                signedIn={Boolean(session?.user)}
                watching={Boolean(watch)}
                defaultTarget={watch?.targetPriceCents ? watch.targetPriceCents / 100 : undefined}
                defaultThreshold={watch?.dropThreshold}
                callbackUrl={`/hotels/${hotel.slug}`}
              />
            </CardContent>
          </Card>

          {similar.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  {format(t.hotel.similar, { city: hotel.city })}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {similar.map((h) => (
                  <Link
                    key={h.id}
                    href={`/hotels/${h.slug}?${stayQuery}`}
                    className="hover:bg-muted flex items-center gap-3 rounded-lg p-1 transition-colors"
                  >
                    <HotelCover hue={h.coverHue} label="" className="size-12 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{h.name}</p>
                      <StarRating stars={h.stars} />
                    </div>
                    <RatingPill rating={h.rating} />
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
  icon,
}: {
  label: string;
  value: string;
  tone?: "good" | "bad";
  icon?: React.ReactNode;
}) {
  return (
    <div className="bg-muted/30 rounded-xl border p-3">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p
        className={`mt-1 flex items-center gap-1 text-lg font-semibold tabular-nums ${
          tone === "good" ? "text-success" : tone === "bad" ? "text-destructive" : ""
        }`}
      >
        {icon}
        {value}
      </p>
    </div>
  );
}
