import { describe, expect, it } from "vitest";
import { format, isLocale, negotiateLocale } from "@/lib/i18n/config";
import en from "@/lib/i18n/dictionaries/en";
import zh from "@/lib/i18n/dictionaries/zh";

function keys(obj: unknown, prefix = ""): string[] {
  if (typeof obj !== "object" || obj === null) return [prefix];
  return Object.entries(obj).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
}

function placeholders(s: string) {
  return [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
}

describe("i18n", () => {
  it("zh dictionary has exactly the same keys as en", () => {
    expect(keys(zh).sort()).toEqual(keys(en).sort());
  });

  it("translations keep the same interpolation placeholders", () => {
    const get = (obj: unknown, path: string) =>
      path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], obj);
    for (const key of keys(en)) {
      const a = get(en, key);
      const b = get(zh, key);
      if (typeof a === "string" && typeof b === "string") {
        expect(placeholders(b), key).toEqual(placeholders(a));
      }
    }
  });

  it("negotiates locales from Accept-Language", () => {
    expect(negotiateLocale("zh-CN,zh;q=0.9,en;q=0.8")).toBe("zh");
    expect(negotiateLocale("fr-FR,en;q=0.5")).toBe("en");
    expect(negotiateLocale("fr-FR")).toBe("en");
    expect(negotiateLocale(null)).toBe("en");
    expect(negotiateLocale("en;q=0.2,zh;q=0.8")).toBe("zh");
  });

  it("interpolates values and leaves unknown placeholders", () => {
    expect(format("Hi {name}, {n} new", { name: "Ziyi", n: 3 })).toBe("Hi Ziyi, 3 new");
    expect(format("{missing}")).toBe("{missing}");
    expect(isLocale("zh")).toBe(true);
    expect(isLocale("de")).toBe(false);
  });
});
