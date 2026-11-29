import { Check, Coffee, ExternalLink, Trophy, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { formatMoney } from "@/lib/money";
import type { Comparison } from "@/server/providers/aggregator";
import { cn } from "@/lib/utils";

export function ProviderComparison({
  comparison,
  providers,
  t,
  locale,
}: {
  comparison: Comparison;
  providers: { id: string; name: string; color: string }[];
  t: Dictionary;
  locale: string;
}) {
  const color = (id: string) => providers.find((p) => p.id === id)?.color ?? "#64748b";
  const missing = providers.filter((p) => !comparison.quotes.some((q) => q.providerId === p.id));

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <table className="w-full text-sm" data-testid="provider-table">
          <thead>
            <tr className="text-muted-foreground border-b text-left text-xs uppercase">
              <th className="py-2 pr-4 font-medium">{t.hotel.provider}</th>
              <th className="px-2 py-2 text-right font-medium">{t.hotel.nightly}</th>
              <th className="px-2 py-2 text-right font-medium">{t.hotel.fees}</th>
              <th className="hidden px-2 py-2 font-medium sm:table-cell">{t.hotel.perks}</th>
              <th className="px-2 py-2 text-right font-medium">{t.hotel.total}</th>
              <th className="py-2 pl-2" />
            </tr>
          </thead>
          <tbody>
            {comparison.quotes.map((q, i) => {
              const best = i === 0;
              return (
                <tr
                  key={q.providerId}
                  className={cn("border-b last:border-0", best && "bg-success/5")}
                  data-testid="provider-row"
                >
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2 font-medium">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ background: color(q.providerId) }}
                      />
                      {q.providerName}
                      {best && (
                        <Badge variant="success">
                          <Trophy /> {t.hotel.best}
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-2 py-3 text-right tabular-nums">
                    {formatMoney(q.nightlyCents, locale)}
                  </td>
                  <td className="text-muted-foreground px-2 py-3 text-right tabular-nums">
                    {formatMoney(q.feesCents, locale)}
                  </td>
                  <td className="hidden px-2 py-3 sm:table-cell">
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
                      <span
                        className={cn(
                          "flex items-center gap-1",
                          q.refundable ? "text-success" : "text-muted-foreground",
                        )}
                      >
                        {q.refundable ? <Check className="size-3" /> : <X className="size-3" />}
                        {q.refundable ? t.hotel.refundable : t.hotel.nonRefundable}
                      </span>
                      {q.breakfastIncluded && (
                        <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                          <Coffee className="size-3" /> {t.hotel.breakfast}
                        </span>
                      )}
                    </div>
                  </td>
                  <td
                    className={cn(
                      "px-2 py-3 text-right font-semibold tabular-nums",
                      best && "text-success",
                    )}
                  >
                    {formatMoney(q.totalCents, locale)}
                  </td>
                  <td className="py-3 pl-2 text-right">
                    <Button asChild size="sm" variant={best ? "default" : "outline"}>
                      <a href={q.deepLink} target="_blank" rel="noreferrer nofollow">
                        {t.hotel.book} <ExternalLink />
                      </a>
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {missing.length > 0 && (
        <p className="text-muted-foreground text-xs">
          {format(t.hotel.unavailable, { providers: missing.map((m) => m.name).join(", ") })}
        </p>
      )}
      {comparison.savingsCents > 0 && (
        <p className="bg-success/10 text-success rounded-lg px-3 py-2 text-sm font-medium">
          {format(t.hotel.youSave, { amount: formatMoney(comparison.savingsCents, locale) })}
        </p>
      )}
    </div>
  );
}
