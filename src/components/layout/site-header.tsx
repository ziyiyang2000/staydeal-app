import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n/server";
import { getSession } from "@/server/auth";
import { unreadAlertCount } from "@/server/services/watchlist";
import { LocaleSwitcher } from "./locale-switcher";
import { Logo } from "./logo";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

export async function SiteHeader() {
  const [{ t }, session] = await Promise.all([getI18n(), getSession()]);
  const user = session?.user;
  const unread = user?.id ? await unreadAlertCount(user.id) : 0;
  const links = [
    { href: "/search", label: t.nav.search },
    { href: "/watchlist", label: t.nav.watchlist },
    { href: "/dashboard", label: t.nav.dashboard },
  ];

  return (
    <header className="bg-background/80 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40 border-b backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        <NavLinks links={links} />
        <div className="ml-auto flex items-center gap-1">
          <LocaleSwitcher />
          <ThemeToggle />
          {user ? (
            <UserMenu
              name={user.name ?? user.email ?? "User"}
              email={user.email ?? ""}
              unread={unread}
            />
          ) : (
            <Button asChild size="sm" className="ml-1">
              <Link href="/login">{t.nav.signIn}</Link>
            </Button>
          )}
        </div>
      </div>
      <NavLinks links={links} className="ml-0 flex justify-center border-t px-4 py-1.5 md:hidden" />
    </header>
  );
}
