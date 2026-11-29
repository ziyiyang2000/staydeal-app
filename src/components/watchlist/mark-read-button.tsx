"use client";

import { CheckCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/client";
import { markAlertsRead } from "@/server/actions/watchlist";

export function MarkReadButton() {
  const { t } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await markAlertsRead();
          router.refresh();
        })
      }
    >
      <CheckCheck /> {t.watchlist.markRead}
    </Button>
  );
}
