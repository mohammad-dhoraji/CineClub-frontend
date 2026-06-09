"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";

import { useAuthStore } from "@/stores/auth-store";

export default function ProfileWatchedRedirectPage() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);

  useEffect(() => {
    if (loading) {
      return;
    }

    if (user) {
      router.replace(`/users/${user.id}/watched` as Route);
      return;
    }

    router.replace("/auth/login" as Route);
  }, [loading, router, user]);

  return null;
}
