import type { Route } from "next";
import type { LucideIcon } from "lucide-react";
import { Activity, Compass, Home, Library, Search, Settings } from "lucide-react";

export type NavItem = {
  href: Route;
  label: string;
  icon: LucideIcon;
};

export const desktopNavItems: NavItem[] = [
  { href: "/" as Route, label: "Home", icon: Home },
  { href: "/discover" as Route, label: "Discover", icon: Compass },
  { href: "/watchlist" as Route, label: "Watchlist", icon: Library },
  { href: "/activity" as Route, label: "Activity", icon: Activity }
];

export const mobileNavItems: NavItem[] = [
  { href: "/" as Route, label: "Home", icon: Home },
  { href: "/discover" as Route, label: "Discover", icon: Compass },
  { href: "/search" as Route, label: "Search", icon: Search },
  { href: "/watchlist" as Route, label: "Watchlist", icon: Library }
];

export const overflowNavItems: NavItem[] = [
  { href: "/activity" as Route, label: "Activity", icon: Activity },
  { href: "/settings" as Route, label: "Settings", icon: Settings }
];
