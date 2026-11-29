"use client";

import { BellRing, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n/client";
import { unwatchHotel, watchHotel } from "@/server/actions/watchlist";

export function WatchButton({
  hotelId,
  signedIn,
  watching,
  defaultTarget,
  defaultThreshold = 0.05,
  callbackUrl,
}: {
  hotelId: string;
  signedIn: boolean;
  watching: boolean;
  defaultTarget?: number;
  defaultThreshold?: number;
  callbackUrl: string;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!signedIn) {
    return (
      <Button asChild variant="outline" className="w-full">
        <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}>
          <Star /> {t.watch.signInToWatch}
        </Link>
      </Button>
    );
  }

  function save(formData: FormData) {
    startTransition(async () => {
      const res = await watchHotel({
        hotelId,
        targetPrice: String(formData.get("targetPrice") ?? ""),
        dropThreshold: String(formData.get("dropThreshold") ?? "0.05"),
      });
      if (res.ok) {
        toast.success(t.watch.saved);
        setOpen(false);
        router.refresh();
      } else toast.error(t.watch.error);
    });
  }

  function remove() {
    startTransition(async () => {
      const res = await unwatchHotel(hotelId);
      if (res.ok) {
        toast.success(t.watch.removed);
        router.refresh();
      } else toast.error(t.watch.error);
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Button
          className="flex-1"
          variant={watching ? "secondary" : "default"}
          onClick={() => setOpen((o) => !o)}
          data-testid="watch-button"
          aria-expanded={open}
        >
          {watching ? <BellRing /> : <Star />}
          {watching ? t.watch.watching : t.watch.watch}
        </Button>
        {watching && (
          <Button
            variant="outline"
            size="icon"
            className="size-10"
            onClick={remove}
            disabled={pending}
            aria-label={t.watch.remove}
          >
            <Trash2 />
          </Button>
        )}
      </div>
      {open && (
        <form
          action={save}
          className="bg-muted/40 space-y-3 rounded-xl border p-3"
          data-testid="watch-form"
        >
          <label className="text-muted-foreground block space-y-1 text-xs font-medium">
            {t.watch.target}
            <Input
              name="targetPrice"
              type="number"
              min={1}
              step={1}
              defaultValue={defaultTarget}
              placeholder="e.g. 150"
            />
          </label>
          <label className="text-muted-foreground block space-y-1 text-xs font-medium">
            {t.watch.threshold}
            <NativeSelect name="dropThreshold" defaultValue={String(defaultThreshold)}>
              {[0.03, 0.05, 0.1, 0.15].map((v) => (
                <option key={v} value={v}>
                  {Math.round(v * 100)}%
                </option>
              ))}
            </NativeSelect>
          </label>
          <Button type="submit" className="w-full" disabled={pending} data-testid="save-watch">
            {t.watch.save}
          </Button>
        </form>
      )}
    </div>
  );
}
