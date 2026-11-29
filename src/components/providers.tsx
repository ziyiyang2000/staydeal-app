"use client";

import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { I18nProvider } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export function Providers({
  children,
  session,
  locale,
  dictionary,
}: {
  children: ReactNode;
  session: Session | null;
  locale: Locale;
  dictionary: Dictionary;
}) {
  return (
    <SessionProvider session={session}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        <I18nProvider locale={locale} dictionary={dictionary}>
          {children}
          <Toaster richColors position="bottom-right" />
        </I18nProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
