"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Download, Ellipsis, LogIn, Search, UserCircle2 } from "lucide-react";
import type { Route } from "next";

import { Button } from "@/shared/components/button";
import { Sheet } from "@/shared/components/sheet";
import { desktopNavItems, overflowNavItems } from "@/shared/constants/navigation";
import { useInstallPrompt } from "@/shared/hooks/use-install-prompt";
import { cn } from "@/shared/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export function AppHeader() {
  const pathname = usePathname();
  const { canInstall, install } = useInstallPrompt();
  const { user, loading } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const profileHref = (user ? `/users/${user.id}` : "/auth/login") as Route;
  const profileActive = user
    ? pathname === profileHref || pathname.startsWith(`${profileHref}/`) || pathname === "/profile"
    : pathname.startsWith("/auth/login");

  return (
    <>
      <header className="safe-top sticky top-0 z-40 px-3 pb-3 sm:px-5 lg:px-6">
        <div className="glass-card mx-auto flex max-w-content items-center justify-between gap-3 px-3 py-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="min-w-0 rounded-[18px] px-2 py-1 transition-opacity duration-200 hover:opacity-90"
            >
              <span className="block truncate font-display text-[1.375rem] font-semibold leading-none text-onSurface">
                CineClub
              </span>
              <span className="mt-1 block truncate text-[11px] tracking-[0.24em] text-onSurfaceVariant">
                Movie logbook
              </span>
            </Link>

            <nav className="hidden items-center gap-1.5 md:flex">
              {desktopNavItems.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(`${item.href}/`));
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "touch-target inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm text-onSurfaceVariant transition-[background-color,color] duration-200 hover:bg-white/4 hover:text-onSurface",
                      active && "bg-accentContainer text-onAccentContainer"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {!loading && !user ? (
              <Button asChild variant="secondary" size="sm" className="hidden lg:inline-flex">
                <Link href={"/auth/login" as Route}>
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign In
                </Link>
              </Button>
            ) : null}

            {!loading && user ? (
              <Button
                asChild
                variant={profileActive ? "secondary" : "ghost"}
                size="sm"
                className="hidden lg:inline-flex"
              >
                <Link href={profileHref}>
                  <UserCircle2 className="mr-2 h-4 w-4" />
                  Profile
                </Link>
              </Button>
            ) : null}

            <Button asChild variant="ghost" size="sm" className="hidden lg:inline-flex">
              <Link href={{ pathname: "/search", query: { focus: "1" } }}>
                <Search className="mr-2 h-4 w-4" />
                Search
              </Link>
            </Button>

            {canInstall ? (
              <Button variant="secondary" size="sm" onClick={install}>
                <Download className="mr-2 h-4 w-4" />
                Install
              </Button>
            ) : null}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="px-0 sm:w-10 sm:px-0"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Ellipsis className="h-5 w-5" />
              <span className="px-3 sm:hidden">More</span>
            </Button>
          </div>
        </div>
      </header>

      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Quick access">
        <div className="space-y-3">
          <div className="grid gap-2">
            {overflowNavItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "touch-target flex items-center gap-3 rounded-[22px] border border-outline bg-surfaceContainerLow px-4 py-3 text-sm text-onSurfaceVariant transition-[border-color,color,background-color] duration-200 hover:border-white/10 hover:text-onSurface",
                    item.href === "/activity" && "lg:hidden",
                    active && "border-accent/30 bg-accentContainer text-onAccentContainer"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>

          {canInstall ? (
            <Button
              type="button"
              variant="secondary"
              size="md"
              className="w-full justify-center lg:hidden"
              onClick={() => {
                setMenuOpen(false);
                install();
              }}
            >
              <Download className="mr-2 h-4 w-4" />
              Install app
            </Button>
          ) : null}
        </div>
      </Sheet>
    </>
  );
}
