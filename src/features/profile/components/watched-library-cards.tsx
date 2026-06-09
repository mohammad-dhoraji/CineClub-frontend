"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { motion } from "framer-motion";
import { Trash2, UserRound } from "lucide-react";

import { Button } from "@/shared/components/button";
import { GenrePill } from "@/shared/components/genre-pill";
import { titleKindLabel } from "@/shared/lib/utils";
import type { WatchedLibraryEntry } from "@/shared/types";

export function toTitleHref(entry: WatchedLibraryEntry): Route {
  if (!entry.title) {
    return "/discover";
  }

  return (entry.title.kind === "movie" ? `/movies/${entry.title.id}` : `/tv/${entry.title.id}`) as Route;
}

export function toWatchedTimestamp(entry: WatchedLibraryEntry) {
  return new Date(entry.watchedAt ?? entry.updatedAt).getTime();
}

export function formatWatchedDate(value: string | null) {
  if (!value) {
    return "Date unavailable";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

type WatchedCardProps = {
  entry: WatchedLibraryEntry;
  onRemove?: (entry: WatchedLibraryEntry) => void;
  removePending?: boolean;
};

export function WatchedLibraryCard({ entry, onRemove, removePending = false }: WatchedCardProps) {
  if (!entry.title) {
    return null;
  }

  return (
    <motion.div layout initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }}>
      <article className="surface-card-subtle overflow-hidden rounded-[26px] border border-outline/70 transition-transform duration-300 hover:-translate-y-1">
        <Link href={toTitleHref(entry)} className="group block">
          <div className="relative aspect-[3/4] overflow-hidden bg-surfaceContainerHigh">
            {entry.title.posterUrl ? (
              <Image
                src={entry.title.posterUrl}
                alt={entry.title.title}
                fill
                sizes="(max-width: 640px) 46vw, (max-width: 1280px) 30vw, 22vw"
                className="object-cover transition duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <UserRound className="h-10 w-10 text-onSurfaceVariant" aria-hidden="true" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/18 to-transparent" />
            <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-3">
              <span className="rounded-full border border-white/10 bg-black/30 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-white/78 backdrop-blur-md">
                {titleKindLabel(entry.title.kind)}
              </span>
              <span className="rounded-full border border-white/10 bg-black/30 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-md">
                {entry.title.rating.community.toFixed(1)}
              </span>
            </div>
            <div className="absolute inset-x-4 bottom-4 space-y-2">
              <p className="line-clamp-2 font-display text-[1.3rem] font-semibold leading-tight text-white">
                {entry.title.title}
              </p>
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/68">
                {[entry.title.year, `Watched ${formatWatchedDate(entry.watchedAt)}`].filter(Boolean).join(" / ")}
              </p>
            </div>
          </div>
        </Link>

        <div className="space-y-4 p-4">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-outline bg-surfaceContainerLow px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-onSurfaceVariant">
              {entry.watchCount > 1 ? `${entry.watchCount} watches` : "First watch"}
            </span>
            {entry.rating !== null ? (
              <span className="rounded-full border border-outline bg-surfaceContainerLow px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-onSurfaceVariant">
                Your rating {entry.rating.toFixed(1)}
              </span>
            ) : null}
          </div>

          <p className="line-clamp-3 text-[14px] leading-6 text-onSurfaceVariant">
            {entry.title.overview || "No overview available for this title yet."}
          </p>

          <div className="flex flex-wrap gap-2">
            {entry.title.genres.slice(0, 3).map((genre) => (
              <GenrePill key={`${entry.id}-${genre}`} label={genre} />
            ))}
          </div>

          {onRemove ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full justify-center"
              onClick={() => onRemove(entry)}
              disabled={removePending}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Remove watched
            </Button>
          ) : null}
        </div>
      </article>
    </motion.div>
  );
}

export function FeaturedWatchedCard({ entry, onRemove, removePending = false }: WatchedCardProps) {
  if (!entry.title) {
    return null;
  }

  const backdrop = entry.title.backdropUrl ?? entry.title.posterUrl;

  return (
    <motion.div
      key={entry.id}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
    >
      <article className="relative overflow-hidden rounded-[30px] border border-outline/70 bg-surfaceContainer shadow-ambient">
        <Link href={toTitleHref(entry)} className="group block">
          <div className="absolute inset-0">
            {backdrop ? (
              <Image
                src={backdrop}
                alt={entry.title.title}
                fill
                sizes="(max-width: 1280px) 100vw, 72vw"
                className="object-cover transition duration-700 group-hover:scale-[1.02]"
              />
            ) : null}
            <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(7,10,16,0.92)_12%,rgba(7,10,16,0.78)_48%,rgba(7,10,16,0.48)_100%)]" />
          </div>

          <div className="relative grid gap-6 p-6 sm:p-8 xl:grid-cols-[1.3fr_0.7fr]">
            <div className="space-y-5">
              <p className="eyebrow">Featured watch</p>
              <div className="space-y-3">
                <h3 className="max-w-3xl font-display text-[2rem] font-semibold leading-tight text-white sm:text-[2.6rem]">
                  {entry.title.title}
                </h3>
                <p className="max-w-2xl text-[15px] leading-7 text-white/72">
                  {entry.title.overview || "A recent favorite from this member's watch history."}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <GenrePill label={titleKindLabel(entry.title.kind)} active />
                {entry.title.year ? <GenrePill label={String(entry.title.year)} /> : null}
                <GenrePill label={`Watched ${formatWatchedDate(entry.watchedAt)}`} />
                {entry.rating !== null ? <GenrePill label={`Rated ${entry.rating.toFixed(1)}`} /> : null}
                {entry.watchCount > 1 ? <GenrePill label={`${entry.watchCount} watches`} /> : null}
              </div>
            </div>

            <div className="grid gap-3 self-end sm:grid-cols-3 xl:grid-cols-1">
              <div className="rounded-[22px] border border-white/10 bg-black/22 p-4 backdrop-blur-md">
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/55">Community</p>
                <p className="mt-3 font-display text-[1.8rem] font-semibold text-white">
                  {entry.title.rating.community.toFixed(1)}
                </p>
              </div>
              <div className="rounded-[22px] border border-white/10 bg-black/22 p-4 backdrop-blur-md">
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/55">Watch count</p>
                <p className="mt-3 font-display text-[1.8rem] font-semibold text-white">{entry.watchCount}</p>
              </div>
              <div className="rounded-[22px] border border-white/10 bg-black/22 p-4 backdrop-blur-md">
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/55">Genres</p>
                <p className="mt-3 text-[14px] leading-6 text-white/74">
                  {entry.title.genres.slice(0, 3).join(" / ") || "Unknown"}
                </p>
              </div>
            </div>
          </div>
        </Link>

        {onRemove ? (
          <div className="relative z-10 border-t border-white/10 bg-black/18 p-4 backdrop-blur-md">
            <Button type="button" variant="ghost" size="sm" onClick={() => onRemove(entry)} disabled={removePending}>
              <Trash2 className="mr-2 h-4 w-4" />
              Remove watched
            </Button>
          </div>
        ) : null}
      </article>
    </motion.div>
  );
}
