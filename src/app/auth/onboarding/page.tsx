"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronRight, Loader2, UserCircle2 } from "lucide-react";

import { apiClient } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { supabase } from "@/lib/supabase/client";
import { Button } from "@/shared/components/button";
import { cn } from "@/shared/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const GENRE_OPTIONS = [
  "Action", "Adventure", "Animation", "Comedy", "Crime",
  "Documentary", "Drama", "Fantasy", "Horror", "Music",
  "Mystery", "Romance", "Science Fiction", "Thriller", "War",
  "Western", "Biography", "History", "Family", "Sport",
];

const TOTAL_STEPS = 3;

// ─────────────────────────────────────────────────────────────────────────────
// Step components
// ─────────────────────────────────────────────────────────────────────────────

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center gap-2">
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-1.5 rounded-full transition-all duration-300",
            i < current ? "w-6 bg-accent" : i === current ? "w-6 bg-onSurface" : "w-1.5 bg-outline"
          )}
        />
      ))}
    </div>
  );
}

interface UsernameStepProps {
  value: string;
  onChange: (v: string) => void;
  onNext: () => void;
}

function UsernameStep({ value, onChange, onNext }: UsernameStepProps) {
  const [checking, setChecking] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isValid = /^[a-zA-Z0-9_]{3,20}$/.test(value);

  async function checkAvailability() {
    if (!isValid) return;
    setChecking(true);
    setError(null);
    try {
      // Hit the backend — 404 means username is free
      await apiClient.get(endpoints.users.byId(value));
      setAvailable(false);
    } catch {
      setAvailable(true);
    } finally {
      setChecking(false);
    }
  }

  function handleNext() {
    if (!isValid) { setError("3–20 characters, letters, numbers and underscores only"); return; }
    if (available === false) { setError("That username is taken"); return; }
    onNext();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-[24px] font-semibold tracking-tight text-onSurface">
          Pick your username
        </h2>
        <p className="mt-2 text-sm text-onSurfaceVariant">
          This is how others will find you. You can change it later.
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex gap-2">
          <input
            id="onboarding-username"
            type="text"
            value={value}
            onChange={(e) => { onChange(e.target.value); setAvailable(null); }}
            onBlur={checkAvailability}
            placeholder="e.g. cinephile_99"
            maxLength={20}
            className={cn(
              "flex-1 rounded-[14px] border bg-surfaceContainerLow px-4 py-3 text-sm text-onSurface placeholder-onSurfaceVariant/50 outline-none transition-[border-color] duration-150 focus:border-accent",
              available === true ? "border-green-500/60" : available === false ? "border-[#FF6B6B]/60" : "border-outline"
            )}
          />
          {checking && <Loader2 className="mt-3 h-5 w-5 animate-spin text-onSurfaceVariant" />}
          {available === true && !checking && <Check className="mt-3 h-5 w-5 text-green-400" />}
        </div>
        {available === false && <p className="text-[12px] text-[#FF6B6B]">That username is already taken</p>}
        {available === true && <p className="text-[12px] text-green-400">Username is available!</p>}
        {error && <p className="text-[12px] text-[#FF6B6B]">{error}</p>}
        <p className="text-[11px] text-onSurfaceVariant/60">3–20 characters · letters, numbers and underscores</p>
      </div>

      <Button variant="primary" size="lg" className="w-full" onClick={handleNext}>
        Continue <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    </div>
  );
}

interface GenreStepProps {
  selected: string[];
  onChange: (genres: string[]) => void;
  onNext: () => void;
  onBack: () => void;
}

function GenreStep({ selected, onChange, onNext, onBack }: GenreStepProps) {
  const [error, setError] = useState<string | null>(null);

  function toggle(genre: string) {
    onChange(
      selected.includes(genre) ? selected.filter((g) => g !== genre) : [...selected, genre]
    );
  }

  function handleNext() {
    if (selected.length < 3) { setError("Pick at least 3 genres to personalise your feed"); return; }
    onNext();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-[24px] font-semibold tracking-tight text-onSurface">
          What do you love?
        </h2>
        <p className="mt-2 text-sm text-onSurfaceVariant">
          Select at least 3 genres to personalise your experience.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {GENRE_OPTIONS.map((genre) => {
          const active = selected.includes(genre);
          return (
            <button
              key={genre}
              onClick={() => toggle(genre)}
              className={cn(
                "rounded-full border px-4 py-2 text-[13px] font-medium transition-[background-color,border-color,color] duration-150",
                active
                  ? "border-accent bg-accentContainer text-onAccentContainer"
                  : "border-outline bg-surfaceContainerLow text-onSurfaceVariant hover:border-white/20 hover:text-onSurface"
              )}
            >
              {genre}
            </button>
          );
        })}
      </div>

      {error && <p className="text-[12px] text-[#FF6B6B]">{error}</p>}

      <div className="flex gap-3">
        <Button variant="ghost" size="lg" className="flex-1" onClick={onBack}>Back</Button>
        <Button variant="primary" size="lg" className="flex-1" onClick={handleNext}>
          Continue <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

interface NotifStepProps {
  prefs: { emailNotifications: boolean; pushNotifications: boolean; hideSpoilers: boolean };
  onChange: (key: string, val: boolean) => void;
  onSubmit: () => void;
  onBack: () => void;
  submitting: boolean;
}

function NotifStep({ prefs, onChange, onSubmit, onBack, submitting }: NotifStepProps) {
  const toggles: { key: keyof typeof prefs; label: string; description: string }[] = [
    { key: "emailNotifications", label: "Email notifications", description: "New followers, likes and comments" },
    { key: "pushNotifications", label: "Push notifications", description: "Real-time alerts in your browser" },
    { key: "hideSpoilers", label: "Hide spoilers by default", description: "Blur spoiler-tagged reviews" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-[24px] font-semibold tracking-tight text-onSurface">
          Your preferences
        </h2>
        <p className="mt-2 text-sm text-onSurfaceVariant">
          You can always change these in Settings.
        </p>
      </div>

      <div className="space-y-3">
        {toggles.map(({ key, label, description }) => (
          <button
            key={key}
            onClick={() => onChange(key, !prefs[key])}
            className="flex w-full items-center justify-between rounded-[16px] border border-outline bg-surfaceContainerLow px-4 py-4 text-left transition-[border-color] duration-150 hover:border-white/12"
          >
            <div>
              <p className="text-sm font-medium text-onSurface">{label}</p>
              <p className="mt-0.5 text-[12px] text-onSurfaceVariant">{description}</p>
            </div>
            <div
              className={cn(
                "relative h-6 w-10 rounded-full border transition-colors duration-200",
                prefs[key] ? "border-accent bg-accent" : "border-outline bg-surfaceContainerHigh"
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200",
                  prefs[key] ? "translate-x-4" : "translate-x-0.5"
                )}
              />
            </div>
          </button>
        ))}
      </div>

      <div className="flex gap-3">
        <Button variant="ghost" size="lg" className="flex-1" onClick={onBack} disabled={submitting}>
          Back
        </Button>
        <Button variant="primary" size="lg" className="flex-1" onClick={onSubmit} disabled={submitting}>
          {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Finish setup
        </Button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [username, setUsername] = useState("");
  const [genres, setGenres] = useState<string[]>([]);
  const [notifPrefs, setNotifPrefs] = useState({
    emailNotifications: true,
    pushNotifications: true,
    hideSpoilers: true,
  });

  function updatePref(key: string, val: boolean) {
    setNotifPrefs((p) => ({ ...p, [key]: val }));
  }

  async function handleFinish() {
    setSubmitting(true);
    try {
      // Update auth metadata with chosen username
      await supabase.auth.updateUser({ data: { username } });

      // Patch the profile that the DB trigger auto-created
      await apiClient.patch(endpoints.users.me, {
        body: {
          bio: "",
          favGenres: genres,
          isPrivate: false,
          notifyPrefs: {
            emailNotifications: notifPrefs.emailNotifications,
            pushNotifications: notifPrefs.pushNotifications,
            hideSpoilers: notifPrefs.hideSpoilers,
          },
        },
      });

      router.push("/");
    } finally {
      setSubmitting(false);
    }
  }

  const slides = [
    <UsernameStep
      key="username"
      value={username}
      onChange={setUsername}
      onNext={() => setStep(1)}
    />,
    <GenreStep
      key="genres"
      selected={genres}
      onChange={setGenres}
      onNext={() => setStep(2)}
      onBack={() => setStep(0)}
    />,
    <NotifStep
      key="notif"
      prefs={notifPrefs}
      onChange={updatePref}
      onSubmit={handleFinish}
      onBack={() => setStep(1)}
      submitting={submitting}
    />,
  ];

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-[440px] space-y-8">
        {/* Brand mark */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-[22px] bg-surfaceContainerHigh ring-1 ring-white/8">
            <UserCircle2 className="h-7 w-7 text-onSurface" />
          </div>
          <StepIndicator current={step} />
        </div>

        {/* Step card */}
        <div className="glass-card rounded-[24px] p-7 ring-1 ring-white/6">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {slides[step]}
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="text-center text-[12px] text-onSurfaceVariant">
          Step {step + 1} of {TOTAL_STEPS}
        </p>
      </div>
    </div>
  );
}
