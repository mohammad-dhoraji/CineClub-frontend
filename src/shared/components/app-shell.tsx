"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { AppHeader } from "@/shared/components/app-header";
import { BottomNav } from "@/shared/components/bottom-nav";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isSharePage = pathname?.startsWith("/share/");

  if (isSharePage) {
    return (
      <div className="relative min-h-screen overflow-x-clip bg-[#0B0B0C] text-onBackground">
        <main className="relative">{children}</main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-background text-onBackground">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-[-8rem] top-[-4rem] h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute right-[-10rem] top-24 h-96 w-96 rounded-full bg-surfaceContainerHigh/70 blur-3xl" />
        <div className="absolute bottom-[-9rem] left-1/2 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-surfaceContainer/85 blur-3xl" />
      </div>
      <AppHeader />
      <main className="app-frame relative">{children}</main>
      <BottomNav />
    </div>
  );
}

