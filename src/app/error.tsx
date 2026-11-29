"use client";

import { AlertTriangle } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/client";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useI18n();
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <AlertTriangle className="text-destructive size-12" />
      <h1 className="mt-6 text-2xl font-bold">{t.common.error}</h1>
      {error.digest && (
        <p className="text-muted-foreground mt-2 font-mono text-xs">{error.digest}</p>
      )}
      <Button className="mt-6" onClick={reset}>
        {t.common.retry}
      </Button>
    </div>
  );
}
