import { Flame, Minus, ThumbsUp, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { DealLabel } from "@/lib/price-stats";

const VARIANT = {
  great: { variant: "success", Icon: Flame },
  good: { variant: "default", Icon: ThumbsUp },
  fair: { variant: "secondary", Icon: Minus },
  high: { variant: "warning", Icon: TrendingUp },
} as const;

export function DealBadge({
  label,
  t,
  score,
}: {
  label: DealLabel;
  t: Dictionary;
  score?: number;
}) {
  const { variant, Icon } = VARIANT[label];
  return (
    <Badge variant={variant} data-testid="deal-badge">
      <Icon />
      {t.deal[label]}
      {score !== undefined && <span className="opacity-70">· {score}</span>}
    </Badge>
  );
}
