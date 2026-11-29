import { ArrowDownRight, ArrowUpRight, Search, Target } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Sparkline } from "@/components/charts/sparkline";
import { HotelCover } from "@/components/hotels/hotel-cover";
import { RatingPill } from "@/components/hotels/star-rating";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertList } from "@/components/watchlist/alert-list";
import { MarkReadButton } from "@/components/watchlist/mark-read-button";
import { RemoveWatchButton } from "@/components/watchlist/remove-button";
import { getI18n } from "@/lib/i18n/server";
import { formatMoney, formatPercent } from "@/lib/money";
import { requireUserId } from "@/server/auth";
import { getAlerts, getWatchlist } from "@/server/services/watchlist";

export const metadata: Metadata = { title: "Watchlist" };
export const dynamic = "force-dynamic";

export default async function WatchlistPage() {
  const userId = await requireUserId("/watchlist");
  const [{ t, locale }, items, alerts] = await Promise.all([
    getI18n(),
    getWatchlist(userId),
    getAlerts(userId),
  ]);
  const hasUnread = alerts.some((a) => !a.readAt);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">{t.watchlist.title}</h1>
      <p className="text-muted-foreground mt-1">{t.watchlist.subtitle}</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <section className="space-y-3" data-testid="watchlist">
          {items.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed py-20 text-center">
              <p className="font-medium">{t.watchlist.empty}</p>
              <Button asChild className="mt-4">
                <Link href="/search">
                  <Search /> {t.watchlist.emptyCta}
                </Link>
              </Button>
            </div>
          ) : (
            items.map((item) => (
              <Card key={item.id} className="flex items-center gap-4 p-3" data-testid="watch-item">
                <HotelCover
                  hue={item.hotel.coverHue}
                  label=""
                  className="hidden size-20 shrink-0 rounded-lg sm:block"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/hotels/${item.hotel.slug}`}
                      className="hover:text-primary truncate font-semibold"
                    >
                      {item.hotel.name}
                    </Link>
                    {item.targetReached && (
                      <Badge variant="success">
                        <Target /> {t.watchlist.reached}
                      </Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground text-xs">
                    {item.hotel.city}, {item.hotel.country}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                    <span>
                      <span className="text-muted-foreground">{t.watchlist.current}: </span>
                      <strong>
                        {item.currentCents ? formatMoney(item.currentCents, locale) : "—"}
                      </strong>
                    </span>
                    <span>
                      <span className="text-muted-foreground">{t.watchlist.target}: </span>
                      {item.targetPriceCents
                        ? formatMoney(item.targetPriceCents, locale)
                        : t.watchlist.noTarget}
                    </span>
                    <span
                      className={`flex items-center gap-0.5 ${item.change30d <= 0 ? "text-success" : "text-destructive"}`}
                    >
                      {item.change30d <= 0 ? (
                        <ArrowDownRight className="size-4" />
                      ) : (
                        <ArrowUpRight className="size-4" />
                      )}
                      {formatPercent(item.change30d, locale, 1)}
                      <span className="text-muted-foreground ml-1 text-xs">
                        {t.watchlist.change}
                      </span>
                    </span>
                  </div>
                </div>
                <Sparkline
                  values={item.sparkline}
                  width={110}
                  height={36}
                  className="hidden md:block"
                />
                <RatingPill rating={item.hotel.rating} />
                <RemoveWatchButton hotelId={item.hotelId} />
              </Card>
            ))
          )}
        </section>

        <Card className="self-start">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>{t.watchlist.alerts}</CardTitle>
            {hasUnread && <MarkReadButton />}
          </CardHeader>
          <CardContent>
            <AlertList alerts={alerts} t={t} locale={locale} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
