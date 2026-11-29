"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/client";
import { format } from "@/lib/i18n/config";
import { triggerPriceCheck } from "@/server/actions/watchlist";

export function RunCheckButton() {
  const { t } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="outline"
      disabled={pending}
      data-testid="run-check"
      onClick={() =>
        startTransition(async () => {
          const res = await triggerPriceCheck();
          if (res.ok)
            toast.success(format(t.dashboard.ranResult, { count: res.alertsCreated ?? 0 }));
          else if (res.error === "rate_limited") toast.warning(t.dashboard.rateLimited);
          else toast.error(t.watch.error);
          router.refresh();
        })
      }
    >
      {pending ? <Loader2 className="animate-spin" /> : <RefreshCw />}
      {pending ? t.dashboard.running : t.dashboard.runNow}
    </Button>
  );
}
