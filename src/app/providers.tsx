"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { LazyMotion, domAnimation, MotionConfig } from "framer-motion";
import { type ReactNode, useEffect, useState } from "react";

import { ToastViewport } from "@/shared/components/toast-viewport";
import { makeQueryClient } from "@/shared/lib/query-client";
import { useAuthStore } from "@/stores/auth-store";

function AuthProvider({ children }: { children: ReactNode }) {
  const init = useAuthStore((s) => s.init);

  useEffect(() => {
    const unsubscribe = init();
    return unsubscribe;
  }, [init]);

  return <>{children}</>;
}

type ProvidersProps = {
  children: ReactNode;
};

export function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(makeQueryClient);

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            {children}
            <ToastViewport />
          </AuthProvider>
        </QueryClientProvider>
      </MotionConfig>
    </LazyMotion>
  );
}
