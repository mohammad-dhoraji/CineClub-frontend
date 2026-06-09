"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn, UserCircle2 } from "lucide-react";
import type { Route } from "next";

import { mobileNavItems } from "@/shared/constants/navigation";
import { cn } from "@/shared/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export function BottomNav() {
  const pathname = usePathname();
  const { user, loading } = useAuthStore();
  const profileHref = (loading ? "/profile" : user ? `/users/${user.id}` : "/auth/login") as Route;
  const navItems = [
    ...mobileNavItems,
    {
      href: profileHref,
      label: loading || user ? "Profile" : "Sign In",
      icon: loading || user ? UserCircle2 : LogIn
    }
  ];

  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 px-4 pb-3 lg:hidden">
      <ul className="glass-card mx-auto grid max-w-md grid-cols-5 gap-1 px-2 py-2">
        {navItems.map((item) => {
          const active =
            item.href === profileHref
              ? pathname === profileHref || pathname.startsWith(`${profileHref}/`) || pathname === "/profile"
              : pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`));
          const Icon = item.icon;

          return (
            <li key={item.href}>
              <Link
                href={item.href === "/search" ? { pathname: "/search", query: { focus: "1" } } : item.href}
                className={cn(
                  "touch-target flex flex-col items-center justify-center gap-1 rounded-[18px] px-2 py-2 text-[10px] font-medium tracking-[0.01em] text-onSurfaceVariant transition-[background-color,color,transform] duration-200 ease-out hover:text-onSurface active:scale-[0.98]",
                  active && "bg-accentContainer text-onAccentContainer"
                )}
              >
                <Icon className="h-[1.15rem] w-[1.15rem]" />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
