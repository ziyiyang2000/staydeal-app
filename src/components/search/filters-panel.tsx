import { SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { AMENITIES } from "@/lib/amenities";
import { toIsoDate } from "@/lib/dates";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { filtersToQuery, type SearchFilters } from "@/lib/validation";

export function FiltersPanel({ t, filters }: { t: Dictionary; filters: SearchFilters }) {
  const resetHref = `/search?${filtersToQuery({
    city: filters.city,
    checkIn: filters.checkIn,
    checkOut: filters.checkOut,
    guests: filters.guests,
  })}`;

  return (
    <form
      action="/search"
      method="get"
      data-testid="filters"
      className="bg-card space-y-6 rounded-2xl border p-5"
    >
      <input type="hidden" name="city" value={filters.city} />
      <input type="hidden" name="checkIn" value={toIsoDate(filters.checkIn)} />
      <input type="hidden" name="checkOut" value={toIsoDate(filters.checkOut)} />
      <input type="hidden" name="guests" value={filters.guests} />
      <input type="hidden" name="sort" value={filters.sort} />

      <h2 className="flex items-center gap-2 font-semibold">
        <SlidersHorizontal className="size-4" /> {t.search.filters}
      </h2>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">{t.search.price}</legend>
        <div className="grid grid-cols-2 gap-2">
          <Input
            name="minPrice"
            type="number"
            min={0}
            placeholder={t.search.min}
            defaultValue={filters.minPrice}
            aria-label={t.search.min}
          />
          <Input
            name="maxPrice"
            type="number"
            min={0}
            placeholder={t.search.max}
            defaultValue={filters.maxPrice}
            aria-label={t.search.max}
          />
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t.search.rating}</legend>
        <NativeSelect
          name="minRating"
          defaultValue={filters.minRating ?? ""}
          aria-label={t.search.rating}
        >
          <option value="">{t.search.any}</option>
          {[9, 8.5, 8, 7].map((r) => (
            <option key={r} value={r}>
              {r}+
            </option>
          ))}
        </NativeSelect>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t.search.stars}</legend>
        <div className="flex gap-1.5">
          {[
            { v: "", l: t.search.any },
            { v: "3", l: "3★+" },
            { v: "4", l: "4★+" },
            { v: "5", l: "5★" },
          ].map((o) => (
            <label key={o.v} className="flex-1">
              <input
                type="radio"
                name="stars"
                value={o.v}
                defaultChecked={String(filters.stars ?? "") === o.v}
                className="peer sr-only"
              />
              <span className="peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary peer-focus-visible:ring-ring hover:bg-muted flex h-9 cursor-pointer items-center justify-center rounded-lg border text-xs font-medium transition-colors peer-focus-visible:ring-2">
                {o.l}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">{t.search.amenities}</legend>
        <div className="grid grid-cols-2 gap-x-3 gap-y-2">
          {AMENITIES.map((a) => (
            <label key={a} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="amenities"
                value={a}
                defaultChecked={filters.amenities.includes(a)}
                className="border-input size-4 rounded accent-[var(--color-primary)]"
              />
              {t.amenities[a]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex gap-2">
        <Button type="submit" className="flex-1" data-testid="apply-filters">
          {t.search.apply}
        </Button>
        <Button asChild variant="outline">
          <Link href={resetHref}>{t.search.reset}</Link>
        </Button>
      </div>
    </form>
  );
}
