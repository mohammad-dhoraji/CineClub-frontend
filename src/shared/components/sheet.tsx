"use client";

import { AnimatePresence, m } from "framer-motion";
import type { ReactNode } from "react";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
};

export function Sheet({ open, onClose, title, children }: SheetProps) {
  return (
    <AnimatePresence>
      {open ? (
        <>
          <m.button
            type="button"
            aria-label="Close sheet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm"
          />
          <m.div
            initial={{ y: "100%", opacity: 0.96 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed inset-x-0 bottom-0 z-50 rounded-t-[28px] border border-outline bg-glass/90 p-5 backdrop-blur-3xl sm:inset-x-4 sm:bottom-4 sm:mx-auto sm:max-w-2xl sm:rounded-[28px]"
          >
            <div className="mx-auto max-w-xl">
              <div className="mb-4 flex justify-center">
                <div className="h-1.5 w-12 rounded-full bg-white/14" />
              </div>
              <div className="mb-6 flex items-center justify-between gap-4">
                <h2 className="font-display text-[1.375rem] font-semibold text-onSurface">{title}</h2>
                <button
                  type="button"
                  onClick={onClose}
                  className="touch-target rounded-full px-3 py-2 text-sm text-onSurfaceVariant transition-colors duration-200 hover:text-onSurface"
                >
                  Close
                </button>
              </div>
              {children}
            </div>
          </m.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
