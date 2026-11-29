import { Bell, Percent, PiggyBank, Star } from "lucide-react";
import type { Metadata } from "next";
import { PriceIndexChart } from "@/components/charts/price-index-chart";
import { RunCheckButton } from "@/components/dashboard/run-check-button";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertList } from "@/components/watchlist/alert-list";
import { format } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import { formatMoney, formatPercent } from "@/lib/money";
import { getSession, requireUserId } from "@/server/auth";
import { getDashboard } from "@/server/services/dashboard";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const userId = await requireUserId("/dashboard");
  const [{ t, locale }, session, data] = await Promise.all([
    getI18n(),
    getSession(),
    getDashboard(userId),
  ]);
  const name = session?.user?.name ?? session?.user?.email ?? "";
  const dateFmt = new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-muted-foreground text-sm">{format(t.dashboard.welcome, { name })}</p>
          <h1 className="text-3xl font-bold tracking-tight">{t.dashboard.title}</h1>
        </div>
        <RunCheckButton />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Star}
          label={t.dashboard.watched}
          value={data.stats.watched}
          hint={format(t.dashboard.belowTarget, { count: data.stats.belowTarget })}
          accent="bg-indigo-500"
        />
        <StatCard
          icon={Bell}
          label={t.dashboard.unread}
          value={data.stats.unread}
          accent="bg-rose-500"
        />
        <StatCard
          icon={PiggyBank}
          label={t.dashboard.savings}
          value={formatMoney(data.stats.savingsCents, locale)}
          hint={format(t.dashboard.fromAlerts, { count: data.stats.alertCount })}
          accent="bg-emerald-500"
        />
        <StatCard
          icon={Percent}
          label={t.dashboard.avgDrop}
          value={formatPercent(-data.stats.avgDrop, locale, 1)}
          accent="bg-amber-500"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader>
            <CardTitle>{t.dashboard.indexTitle}</CardTitle>
            <CardDescription>{t.dashboard.indexHint}</CardDescription>
          </CardHeader>
          <CardContent>
            <PriceIndexChart data={data.chart} series={data.chartSeries} />
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs">
              {data.chartSeries.map((s) => (
                <span key={s.key} className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full" style={{ background: s.color }} />
                  {s.name}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.dashboard.recentAlerts}</CardTitle>
          </CardHeader>
          <CardContent>
            <AlertList alerts={data.alerts} t={t} locale={locale} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t.dashboard.cronTitle}</CardTitle>
          <CardDescription>{t.dashboard.cronHint}</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="cron-table">
            <thead>
              <tr className="text-muted-foreground border-b text-left text-xs uppercase">
                <th className="py-2 font-medium">{t.dashboard.when}</th>
                <th className="py-2 text-right font-medium">{t.dashboard.snapshots}</th>
                <th className="py-2 text-right font-medium">{t.dashboard.watches}</th>
                <th className="py-2 text-right font-medium">{t.dashboard.alertsCol}</th>
                <th className="py-2 text-right font-medium">{t.dashboard.duration}</th>
              </tr>
            </thead>
            <tbody>
              {data.cronRuns.map((run) => (
                <tr key={run.id} className="border-b last:border-0">
                  <td className="py-2.5">{dateFmt.format(run.startedAt)}</td>
                  <td className="py-2.5 text-right tabular-nums">{run.snapshotsAdded}</td>
                  <td className="py-2.5 text-right tabular-nums">{run.watchesChecked}</td>
                  <td className="py-2.5 text-right tabular-nums">{run.alertsCreated}</td>
                  <td className="text-muted-foreground py-2.5 text-right tabular-nums">
                    {run.durationMs} ms
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
