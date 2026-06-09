import type { ReactNode } from "react";

/**
 * Auth pages get a minimal shell (no header/bottom-nav) so the
 * sign-in / sign-up / onboarding screens can use the full viewport.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-background text-onBackground">
      {/* Subtle ambient orbs matching the main app shell */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-[-8rem] top-[-4rem] h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute right-[-10rem] top-24 h-96 w-96 rounded-full bg-surfaceContainerHigh/70 blur-3xl" />
        <div className="absolute bottom-[-9rem] left-1/2 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-surfaceContainer/85 blur-3xl" />
      </div>
      {children}
    </div>
  );
}
