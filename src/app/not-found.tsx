import { Compass } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <Compass className="text-muted-foreground size-12" />
      <h1 className="mt-6 text-2xl font-bold">{t.common.notFound}</h1>
      <p className="text-muted-foreground mt-2">{t.common.notFoundHint}</p>
      <Button asChild className="mt-6">
        <Link href="/">{t.common.goHome}</Link>
      </Button>
    </div>
  );
}
