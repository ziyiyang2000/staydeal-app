"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useI18n } from "@/lib/i18n/client";
import { formatMoney } from "@/lib/money";
import type { DailyRow } from "@/lib/price-stats";
import { cn } from "@/lib/utils";

const RANGES = [30, 60, 90] as const;

export function PriceHistoryChart({
  data,
  providers,
}: {
  data: DailyRow[];
  providers: { id: string; name: string; color: string }[];
}) {
  const { locale, t } = useI18n();
  const [range, setRange] = useState<(typeof RANGES)[number]>(90);
  const sliced = useMemo(() => data.slice(-range), [data, range]);
  const fmtDate = (iso: string) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale === "zh" ? "zh-CN" : "en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });

  return (
    <div data-testid="price-history-chart">
      <div className="mb-3 flex justify-end gap-1">
        {RANGES.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRange(r)}
            className={cn(
              "text-muted-foreground hover:bg-muted rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              range === r && "bg-primary/10 text-primary",
            )}
          >
            {r}d
          </button>
        ))}
      </div>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={sliced} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={fmtDate}
              tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
              tickLine={false}
              axisLine={false}
              minTickGap={32}
            />
            <YAxis
              tickFormatter={(v: number) => formatMoney(v, locale)}
              tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
              tickLine={false}
              axisLine={false}
              width={64}
              domain={["auto", "auto"]}
            />
            <Tooltip
              contentStyle={{
                background: "var(--color-popover)",
                border: "1px solid var(--color-border)",
                borderRadius: 10,
                fontSize: 12,
              }}
              labelFormatter={(label) => fmtDate(String(label))}
              formatter={(value, name) => [formatMoney(Number(value), locale), String(name)]}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
            {providers.map((p) => (
              <Line
                key={p.id}
                type="monotone"
                dataKey={p.id}
                name={p.name}
                stroke={p.color}
                strokeWidth={1.5}
                strokeOpacity={0.75}
                dot={false}
                isAnimationActive={false}
              />
            ))}
            <Line
              type="monotone"
              dataKey="best"
              name={t.hotel.bestLine}
              stroke="var(--color-foreground)"
              strokeWidth={2.5}
              strokeDasharray="5 3"
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
