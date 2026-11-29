"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/client";
import { unwatchHotel } from "@/server/actions/watchlist";

export function RemoveWatchButton({ hotelId }: { hotelId: string }) {
  const { t } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t.watch.remove}
      disabled={pending}
      data-testid="remove-watch"
      onClick={() =>
        startTransition(async () => {
          const res = await unwatchHotel(hotelId);
          if (res.ok) toast.success(t.watch.removed);
          router.refresh();
        })
      }
    >
      <Trash2 />
    </Button>
  );
}
