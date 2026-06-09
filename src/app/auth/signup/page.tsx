"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Route } from "next";
import { Eye, EyeOff, Film, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { supabase } from "@/lib/supabase/client";
import { Button } from "@/shared/components/button";
import { cn } from "@/shared/lib/utils";

const schema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number"),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});
type FormValues = z.infer<typeof schema>;

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [verifyPrompt, setVerifyPrompt] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setServerError(null);
    const { error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
    });
    if (error) {
      setServerError(error.message);
      return;
    }
    // After email-confirmed signup Supabase auto-signs them in; route to onboarding
    // If email confirmation is required, show a prompt instead
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      router.push("/auth/onboarding" as Route);
    } else {
      setVerifyPrompt(true);
    }
  }

  if (verifyPrompt) {
    return (
      <div className="flex min-h-screen items-center justify-center px-5 py-16">
        <div className="w-full max-w-[400px] space-y-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[22px] bg-surfaceContainerHigh ring-1 ring-white/8">
            <Film className="h-7 w-7 text-onSurface" />
          </div>
          <h1 className="font-display text-[26px] font-semibold tracking-tight text-onSurface">
            Check your inbox
          </h1>
          <p className="text-sm text-onSurfaceVariant">
            We&apos;ve sent a confirmation link to your email. Click it to activate your account,
            then{" "}
            <Link href={"/auth/login" as Route} className="text-onSurface underline-offset-2 hover:underline">
              sign in
            </Link>
            .
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-[400px] space-y-8">
        {/* Brand mark */}
        <div className="text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-[22px] bg-surfaceContainerHigh ring-1 ring-white/8">
            <Film className="h-7 w-7 text-onSurface" />
          </div>
          <h1 className="font-display text-[28px] font-semibold tracking-tight text-onSurface">
            Join CineClub
          </h1>
          <p className="mt-2 text-sm text-onSurfaceVariant">
            Your personal cinematic logbook
          </p>
        </div>

        {/* Form card */}
        <div className="glass-card rounded-[22px] p-6 ring-1 ring-white/6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="signup-email" className="block text-[13px] font-medium text-onSurfaceVariant">
                Email
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register("email")}
                className={cn(
                  "w-full rounded-[14px] border bg-surfaceContainerLow px-4 py-3 text-sm text-onSurface placeholder-onSurfaceVariant/50 outline-none transition-[border-color] duration-150 focus:border-accent",
                  errors.email ? "border-[#FF6B6B]/60" : "border-outline"
                )}
              />
              {errors.email && (
                <p className="text-[12px] text-[#FF6B6B]">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="signup-password" className="block text-[13px] font-medium text-onSurfaceVariant">
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  {...register("password")}
                  className={cn(
                    "w-full rounded-[14px] border bg-surfaceContainerLow px-4 py-3 pr-11 text-sm text-onSurface placeholder-onSurfaceVariant/50 outline-none transition-[border-color] duration-150 focus:border-accent",
                    errors.password ? "border-[#FF6B6B]/60" : "border-outline"
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-onSurfaceVariant hover:text-onSurface"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[12px] text-[#FF6B6B]">{errors.password.message}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label htmlFor="signup-confirm" className="block text-[13px] font-medium text-onSurfaceVariant">
                Confirm password
              </label>
              <input
                id="signup-confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="••••••••"
                {...register("confirmPassword")}
                className={cn(
                  "w-full rounded-[14px] border bg-surfaceContainerLow px-4 py-3 text-sm text-onSurface placeholder-onSurfaceVariant/50 outline-none transition-[border-color] duration-150 focus:border-accent",
                  errors.confirmPassword ? "border-[#FF6B6B]/60" : "border-outline"
                )}
              />
              {errors.confirmPassword && (
                <p className="text-[12px] text-[#FF6B6B]">{errors.confirmPassword.message}</p>
              )}
            </div>

            {serverError && (
              <p className="rounded-[10px] bg-[#FF6B6B]/10 px-4 py-3 text-[13px] text-[#FF6B6B]">
                {serverError}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Create Account
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-onSurfaceVariant">
          Already have an account?{" "}
          <Link href={"/auth/login" as Route} className="text-onSurface underline-offset-2 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
