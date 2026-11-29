import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HotelCard } from "@/components/hotels/hotel-card";
import { FiltersPanel } from "@/components/search/filters-panel";
import { SearchForm } from "@/components/search/search-form";
import { SortSelect } from "@/components/search/sort-select";
import { Button } from "@/components/ui/button";
import { format } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { filtersToQuery, parseSearchParams } from "@/lib/validation";
import { listCities, searchHotels } from "@/server/services/search";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const filters = parseSearchParams(await searchParams);
  return { title: filters.city ? `Hotels in ${filters.city}` : "Search hotels" };
}

export default async function SearchPage({ searchParams }: Props) {
  const filters = parseSearchParams(await searchParams);
  const [{ t, locale }, cities, data] = await Promise.all([
    getI18n(),
    listCities(),
    searchHotels(filters),
  ]);
  const stayQuery = filtersToQuery({
    checkIn: filters.checkIn,
    checkOut: filters.checkOut,
    guests: filters.guests,
  });
  const pageHref = (page: number) => `/search?${filtersToQuery({ ...filters, page })}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <SearchForm
        t={t}
        variant="compact"
        cities={cities.map((c) => c.city)}
        defaults={{
          city: filters.city,
          checkIn: filters.checkIn,
          checkOut: filters.checkOut,
          guests: filters.guests,
        }}
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <FiltersPanel t={t} filters={filters} />
        </aside>

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-xl font-semibold" data-testid="results-count">
              {filters.city
                ? format(t.search.resultsIn, { count: data.total, city: filters.city })
                : format(t.search.results, { count: data.total })}
            </h1>
            <Suspense>
              <SortSelect value={filters.sort} />
            </Suspense>
          </div>

          {data.results.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed py-20 text-center">
              <SearchX className="text-muted-foreground size-10" />
              <p className="mt-4 font-medium">{t.search.noResults}</p>
              <p className="text-muted-foreground mt-1 text-sm">{t.search.noResultsHint}</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {data.results.map((hotel) => (
                <HotelCard
                  key={hotel.id}
                  hotel={hotel}
                  t={t}
                  locale={locale}
                  query={stayQuery}
                  layout="list"
                />
              ))}
            </div>
          )}

          {data.pageCount > 1 && (
            <nav className="mt-8 flex items-center justify-between" aria-label="Pagination">
              <Button
                asChild
                variant="outline"
                size="sm"
                className={data.page <= 1 ? "pointer-events-none opacity-50" : ""}
              >
                <Link href={pageHref(data.page - 1)}>{t.search.prev}</Link>
              </Button>
              <span className="text-muted-foreground text-sm">
                {format(t.search.page, { page: data.page, count: data.pageCount })}
              </span>
              <Button
                asChild
                variant="outline"
                size="sm"
                className={data.page >= data.pageCount ? "pointer-events-none opacity-50" : ""}
              >
                <Link href={pageHref(data.page + 1)}>{t.search.next}</Link>
              </Button>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
