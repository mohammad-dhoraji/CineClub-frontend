"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Route } from "next";

import { useAuthStore } from "@/stores/auth-store";

/**
 * /profile — convenience redirect.
 * Sends authenticated users to their own /users/[id] page,
 * or to sign-in if not authenticated.
 */
export default function ProfileRedirect() {
  const router = useRouter();
  const { user, loading } = useAuthStore();

  useEffect(() => {
    if (loading) return;
    if (user) {
      router.replace(`/users/${user.id}` as Route);
    } else {
      router.replace("/auth/login" as Route);
    }
  }, [user, loading, router]);

  return null;
}
