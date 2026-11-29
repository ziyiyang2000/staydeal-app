import { CalendarDays, MapPin, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { toIsoDate } from "@/lib/dates";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

/**
 * Plain GET form: works without JavaScript and produces shareable URLs.
 */
export function SearchForm({
  t,
  cities,
  defaults,
  variant = "hero",
  action = "/search",
}: {
  t: Dictionary;
  cities: string[];
  defaults: { city?: string; checkIn: Date; checkOut: Date; guests: number };
  variant?: "hero" | "compact";
  action?: string;
}) {
  const hero = variant === "hero";
  return (
    <form
      action={action}
      method="get"
      role="search"
      data-testid="search-form"
      className={cn(
        "bg-card grid gap-3 rounded-2xl border p-3 shadow-sm",
        hero
          ? "shadow-xl shadow-indigo-500/5 md:grid-cols-[1.6fr_1fr_1fr_0.7fr_auto]"
          : "md:grid-cols-[1.6fr_1fr_1fr_0.7fr_auto]",
      )}
    >
      <Field icon={<MapPin />} label={t.search.destination} htmlFor="city">
        <Input
          id="city"
          name="city"
          list="city-options"
          placeholder={t.search.destinationPlaceholder}
          defaultValue={defaults.city}
          className="border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
          autoComplete="off"
        />
        <datalist id="city-options">
          {cities.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </Field>
      <Field icon={<CalendarDays />} label={t.search.checkIn} htmlFor="checkIn">
        <Input
          id="checkIn"
          name="checkIn"
          type="date"
          defaultValue={toIsoDate(defaults.checkIn)}
          className="border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
        />
      </Field>
      <Field icon={<CalendarDays />} label={t.search.checkOut} htmlFor="checkOut">
        <Input
          id="checkOut"
          name="checkOut"
          type="date"
          defaultValue={toIsoDate(defaults.checkOut)}
          className="border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
        />
      </Field>
      <Field icon={<Users />} label={t.search.guests} htmlFor="guests">
        <NativeSelect
          id="guests"
          name="guests"
          defaultValue={defaults.guests}
          className="border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
        >
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Button type="submit" size="lg" className="h-auto min-h-12 md:self-stretch">
        <Search /> {t.search.submit}
      </Button>
    </form>
  );
}

function Field({
  icon,
  label,
  htmlFor,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="focus-within:bg-muted/60 hover:bg-muted/40 [&>svg]:text-muted-foreground flex items-center gap-3 rounded-xl px-3 py-1 transition-colors [&>svg]:size-4 [&>svg]:shrink-0">
      {icon}
      <div className="flex min-w-0 flex-1 flex-col">
        <label
          htmlFor={htmlFor}
          className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase"
        >
          {label}
        </label>
        {children}
      </div>
    </div>
  );
}
