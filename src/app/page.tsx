import { ArrowRight, BellRing, Layers, Search, Sparkles } from "lucide-react";
import Link from "next/link";
import { HotelCard } from "@/components/hotels/hotel-card";
import { SearchForm } from "@/components/search/search-form";
import { Badge } from "@/components/ui/badge";
import { defaultStay } from "@/lib/dates";
import { format } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { parseSearchParams } from "@/lib/validation";
import { MOCK_PROVIDERS } from "@/server/providers/registry";
import { listCities, platformStats, searchHotels } from "@/server/services/search";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { t, locale } = await getI18n();
  const filters = parseSearchParams({ sort: "deal" });
  const [cities, stats, deals] = await Promise.all([
    listCities(),
    platformStats(),
    searchHotels(filters),
  ]);
  const stay = defaultStay();
  const howIcons = [Search, Layers, BellRing];

  return (
    <>
      <section className="relative overflow-hidden border-b">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
        <div className="absolute -top-40 left-1/2 h-96 w-[56rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500/25 via-fuchsia-500/20 to-amber-400/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 pt-20 pb-16 sm:px-6 lg:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <Badge
              variant="outline"
              className="bg-background/60 mb-6 gap-1.5 px-3 py-1 backdrop-blur"
            >
              <Sparkles className="text-primary" /> {t.home.badge}
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-6xl">
              {t.home.title}{" "}
              <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
                {t.home.titleAccent}
              </span>
            </h1>
            <p className="text-muted-foreground mx-auto mt-6 max-w-2xl text-lg text-pretty">
              {t.home.subtitle}
            </p>
          </div>
          <div className="mx-auto mt-10 max-w-5xl">
            <SearchForm
              t={t}
              cities={cities.map((c) => c.city)}
              defaults={{ ...stay, guests: 2 }}
            />
          </div>
          <dl className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-6 text-center sm:grid-cols-4">
            {[
              { v: stats.hotels, l: t.home.statsHotels },
              { v: stats.cities, l: t.home.statsCities },
              { v: stats.providers, l: t.home.statsProviders },
              { v: stats.snapshots.toLocaleString(locale), l: t.home.statsSnapshots },
            ].map((s) => (
              <div key={s.l}>
                <dt className="text-3xl font-bold tracking-tight">{s.v}</dt>
                <dd className="text-muted-foreground text-sm">{s.l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">{t.home.topDeals}</h2>
            <p className="text-muted-foreground mt-1 text-sm">{t.home.topDealsHint}</p>
          </div>
          <Link
            href="/search"
            className="text-primary flex items-center gap-1 text-sm font-medium hover:underline"
          >
            {t.home.viewAll} <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {deals.results.slice(0, 6).map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} t={t} locale={locale} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h2 className="mb-8 text-2xl font-bold tracking-tight">{t.home.howTitle}</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {t.home.how.map((step, i) => {
            const Icon = howIcons[i] ?? Search;
            return (
              <div key={step.title} className="bg-card relative rounded-2xl border p-6">
                <span className="text-muted/80 absolute top-6 right-6 font-mono text-5xl font-bold">
                  0{i + 1}
                </span>
                <span className="bg-primary/10 text-primary grid size-11 place-items-center rounded-xl">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 font-semibold">{step.title}</h3>
                <p className="text-muted-foreground mt-1 text-sm">{step.body}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {MOCK_PROVIDERS.map((p) => (
            <span
              key={p.id}
              className="bg-card flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium"
            >
              <span className="size-2.5 rounded-full" style={{ background: p.color }} /> {p.name}
            </span>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="mb-6 text-2xl font-bold tracking-tight">{t.home.popular}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {cities.map((c, i) => (
            <Link
              key={c.city}
              href={`/search?city=${encodeURIComponent(c.city)}`}
              className="group relative overflow-hidden rounded-xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div
                className="absolute inset-0 opacity-15 transition-opacity group-hover:opacity-25"
                style={{
                  background: `linear-gradient(135deg, hsl(${(i * 37) % 360} 80% 60%), transparent)`,
                }}
              />
              <p className="relative font-semibold">{c.city}</p>
              <p className="text-muted-foreground relative text-xs">
                {c.country} · {format(t.home.hotelsCount, { count: c.count })}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
