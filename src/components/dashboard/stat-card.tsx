import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint?: string;
  accent: string;
}) {
  return (
    <Card className="relative overflow-hidden p-5" data-testid="stat-card">
      <div
        className={`absolute -top-8 -right-8 size-28 rounded-full opacity-15 blur-2xl ${accent}`}
      />
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-sm">{label}</p>
        <span className={`grid size-9 place-items-center rounded-lg text-white ${accent}`}>
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums">{value}</p>
      {hint && <p className="text-muted-foreground mt-1 text-xs">{hint}</p>}
    </Card>
  );
}
