"use client";

import { AnimatePresence, m } from "framer-motion";
import { useEffect } from "react";

import { useToastStore } from "@/stores/toast-store";

export function ToastViewport() {
  const { toasts, dismissToast } = useToastStore();

  useEffect(() => {
    if (toasts.length === 0) {
      return;
    }

    const timers = toasts.map((toast) =>
      window.setTimeout(() => {
        dismissToast(toast.id);
      }, 3200)
    );

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [dismissToast, toasts]);

  return (
    <div className="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col gap-3 sm:left-auto sm:right-6 sm:w-96">
      <AnimatePresence>
        {toasts.map((toast) => (
          <m.div
            key={toast.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`pointer-events-auto rounded-[18px] border bg-glass/86 px-4 py-3 shadow-ambient backdrop-blur-2xl ${
              toast.variant === "error" ? "border-danger/30" : "border-outline"
            }`}
          >
            <p className="text-sm font-medium text-onSurface">{toast.title}</p>
            {toast.description ? (
              <p className="mt-1 text-sm leading-6 text-onSurfaceVariant">{toast.description}</p>
            ) : null}
          </m.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
