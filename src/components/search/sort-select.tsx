"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { NativeSelect } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n/client";
import { SORT_OPTIONS } from "@/lib/validation";

export function SortSelect({ value }: { value: string }) {
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  return (
    <label className="text-muted-foreground flex items-center gap-2 text-sm">
      {t.search.sort}
      <NativeSelect
        className="h-9 w-auto"
        value={value}
        data-testid="sort-select"
        onChange={(e) => {
          const next = new URLSearchParams(params.toString());
          next.set("sort", e.target.value);
          next.delete("page");
          router.push(`${pathname}?${next.toString()}`);
        }}
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o} value={o}>
            {t.search.sortOptions[o]}
          </option>
        ))}
      </NativeSelect>
    </label>
  );
}
