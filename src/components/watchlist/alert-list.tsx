import { BellRing, Target, TrendingDown } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { format } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { formatMoney } from "@/lib/money";

export interface AlertItem {
  id: string;
  reason: string;
  previousCents: number;
  currentCents: number;
  createdAt: Date;
  readAt: Date | null;
  hotel: { name: string; slug: string; city: string };
  provider: { name: string };
}

export function AlertList({
  alerts,
  t,
  locale,
}: {
  alerts: AlertItem[];
  t: Dictionary;
  locale: string;
}) {
  if (alerts.length === 0) {
    return (
      <div className="text-muted-foreground flex flex-col items-center py-10 text-center text-sm">
        <BellRing className="mb-3 size-8 opacity-50" />
        {t.watchlist.noAlerts}
      </div>
    );
  }
  const rtf = new Intl.RelativeTimeFormat(locale === "zh" ? "zh-CN" : "en", { numeric: "auto" });

  return (
    <ul className="divide-y" data-testid="alert-list">
      {alerts.map((a) => {
        const target = a.reason === "target_reached";
        const drop = (a.previousCents - a.currentCents) / a.previousCents;
        const days = Math.round((a.createdAt.getTime() - Date.now()) / 86_400_000);
        const values = {
          from: formatMoney(a.previousCents, locale),
          to: formatMoney(a.currentCents, locale),
          provider: a.provider.name,
        };
        return (
          <li key={a.id} className="flex items-start gap-3 py-3">
            <span
              className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full ${target ? "bg-primary/10 text-primary" : "bg-success/10 text-success"}`}
            >
              {target ? <Target className="size-4" /> : <TrendingDown className="size-4" />}
            </span>
            <div className="min-w-0 flex-1 text-sm">
              <p>
                <Link href={`/hotels/${a.hotel.slug}`} className="hover:text-primary font-medium">
                  {a.hotel.name}
                </Link>{" "}
                <span className="text-muted-foreground">
                  {format(target ? t.watchlist.alertTarget : t.watchlist.alertDrop, values)}
                </span>
              </p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {rtf.format(days, "day")} · -{Math.round(drop * 100)}%
              </p>
            </div>
            {!a.readAt && <Badge variant="destructive">{t.watchlist.new}</Badge>}
          </li>
        );
      })}
    </ul>
  );
}
