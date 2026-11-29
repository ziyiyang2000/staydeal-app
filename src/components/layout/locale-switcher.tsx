"use client";

import { Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/client";
import { setLocale } from "@/server/actions/locale";

export function LocaleSwitcher() {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next = locale === "en" ? "zh" : "en";

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={t.nav.language}
      data-testid="locale-switcher"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await setLocale(next);
          router.refresh();
        })
      }
    >
      <Languages />
      {next === "zh" ? "中文" : "EN"}
    </Button>
  );
}
