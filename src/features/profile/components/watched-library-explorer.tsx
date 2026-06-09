"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useMutation, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";

import {
  FeaturedWatchedCard,
  toWatchedTimestamp,
  WatchedLibraryCard
} from "@/features/profile/components/watched-library-cards";
import { useWatchedLibrary } from "@/features/profile/hooks/use-watched-library";
import { libraryService } from "@/features/watchlist/services/library-service";
import type { OffsetPaginatedResult } from "@/lib/pagination/offset-pagination";
import { removeItemFromOffsetPaginatedData } from "@/lib/pagination/offset-pagination";
import { Button } from "@/shared/components/button";
import { EmptyState } from "@/shared/components/empty-state";
import { SearchInput } from "@/shared/components/search-input";
import { SectionHeading } from "@/shared/components/section-heading";
import { WatchedLibrarySkeleton } from "@/shared/components/skeletons";
import { queryKeys } from "@/shared/constants/query-keys";
import { cn } from "@/shared/lib/utils";
import type { WatchedLibraryEntry } from "@/shared/types";
import { useToastStore } from "@/stores/toast-store";

type WatchedLibraryExplorerProps = {
  userId: string;
  title?: string;
  description?: string;
  allowRemove?: boolean;
};

type FilterDefinition = {
  id: string;
  label: string;
};

function sortByRecent(entries: WatchedLibraryEntry[]) {
  return [...entries].sort((left, right) => toWatchedTimestamp(right) - toWatchedTimestamp(left));
}

function sortByRating(entries: WatchedLibraryEntry[]) {
  return [...entries].sort((left, right) => {
    const ratingDelta = (right.rating ?? -1) - (left.rating ?? -1);

    if (ratingDelta !== 0) {
      return ratingDelta;
    }

    return toWatchedTimestamp(right) - toWatchedTimestamp(left);
  });
}

function applyFilter(entries: WatchedLibraryEntry[], filterId: string) {
  if (filterId === "movies") {
    return sortByRecent(entries.filter((entry) => entry.mediaType === "MOVIE"));
  }

  if (filterId === "tv") {
    return sortByRecent(entries.filter((entry) => entry.mediaType === "TV"));
  }

  if (filterId === "recent") {
    return sortByRecent(entries);
  }

  if (filterId === "top-rated") {
    return sortByRating(entries.filter((entry) => entry.rating !== null));
  }

  return sortByRecent(
    entries.filter((entry) => (filterId === "all" ? true : entry.title?.genres.includes(filterId)))
  );
}

function pickFeaturedEntry(entries: WatchedLibraryEntry[], filterId: string) {
  if (entries.length === 0) {
    return null;
  }

  if (filterId === "top-rated") {
    return sortByRating(entries).find((entry) => Boolean(entry.title?.backdropUrl)) ?? sortByRating(entries)[0];
  }

  return sortByRecent(entries).find((entry) => Boolean(entry.title?.backdropUrl)) ?? sortByRecent(entries)[0];
}

export function WatchedLibraryExplorer({
  userId,
  title = "Watched History",
  description = "Every logged watch, with filtering, title search, and quick state management.",
  allowRemove = false
}: WatchedLibraryExplorerProps) {
  const { watchedQuery, resolvedEntries, total, loadedCount, canLoadMore, loadMore } = useWatchedLibrary(userId, {
    pageSize: 24
  });
  const queryClient = useQueryClient();
  const pushToast = useToastStore((state) => state.pushToast);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const removeMutation = useMutation({
    mutationFn: async (entry: WatchedLibraryEntry) => {
      await libraryService.removeWatched(entry.id);
      return entry;
    },
    onSuccess: async (entry) => {
      queryClient.setQueriesData<InfiniteData<OffsetPaginatedResult<WatchedLibraryEntry>> | undefined>(
        { queryKey: queryKeys.users.watched(userId) },
        (current) => removeItemFromOffsetPaginatedData(current, entry.id)
      );

      pushToast({
        title: "Removed from watched",
        description: "The title was removed from your watched history.",
        variant: "success"
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.library.watched }),
        queryClient.invalidateQueries({ queryKey: queryKeys.library.status(entry.tmdbId, entry.mediaType) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.users.current }),
        queryClient.invalidateQueries({ queryKey: queryKeys.users.profile(userId) })
      ]);
    },
    onError: () => {
      pushToast({
        title: "Remove failed",
        description: "This watched entry could not be removed. Please try again.",
        variant: "error"
      });
    }
  });

  const filters = useMemo<FilterDefinition[]>(() => {
    const definitions: FilterDefinition[] = [
      { id: "all", label: "All" },
      { id: "movies", label: "Movies" },
      { id: "tv", label: "TV Shows" }
    ];

    if (resolvedEntries.some((entry) => entry.watchedAt)) {
      definitions.push({ id: "recent", label: "Recently Watched" });
    }

    if (resolvedEntries.some((entry) => entry.rating !== null)) {
      definitions.push({ id: "top-rated", label: "Highest Rated" });
    }

    const genreCounts = new Map<string, number>();

    resolvedEntries.forEach((entry) => {
      entry.title?.genres.forEach((genre) => {
        genreCounts.set(genre, (genreCounts.get(genre) ?? 0) + 1);
      });
    });

    const topGenres = [...genreCounts.entries()]
      .sort((left, right) => right[1] - left[1])
      .map(([genre]) => genre)
      .slice(0, Math.max(0, 6 - definitions.length));

    topGenres.forEach((genre) => {
      definitions.push({ id: genre, label: genre });
    });

    return definitions;
  }, [resolvedEntries]);

  const safeActiveFilter = filters.some((filter) => filter.id === activeFilter) ? activeFilter : "all";
  const normalizedSearchQuery = deferredSearchQuery.trim().toLowerCase();
  const searchedEntries = useMemo(
    () =>
      normalizedSearchQuery
        ? resolvedEntries.filter((entry) => entry.title?.title.toLowerCase().includes(normalizedSearchQuery))
        : resolvedEntries,
    [normalizedSearchQuery, resolvedEntries]
  );
  const filteredEntries = useMemo(
    () => applyFilter(searchedEntries, safeActiveFilter),
    [safeActiveFilter, searchedEntries]
  );
  const featuredEntry = useMemo(
    () => pickFeaturedEntry(filteredEntries, safeActiveFilter),
    [filteredEntries, safeActiveFilter]
  );
  const gridEntries = useMemo(
    () => filteredEntries.filter((entry) => entry.id !== featuredEntry?.id),
    [featuredEntry, filteredEntries]
  );

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus({ preventScroll: true });
      searchInputRef.current?.select();
    }
  }, [searchOpen]);

  if (watchedQuery.isPending) {
    return <WatchedLibrarySkeleton />;
  }

  if (watchedQuery.isError) {
    return (
      <EmptyState
        eyebrow="Watched library unavailable"
        title="This watch history could not be loaded."
        description="The watched-library endpoint failed while loading these logged titles."
      />
    );
  }

  if (loadedCount && !resolvedEntries.length) {
    return (
      <EmptyState
        eyebrow="Metadata unavailable"
        title="Watched titles were found, but their details could not be resolved."
        description="The watch history exists, but title enrichment from the metadata service failed for these entries."
      />
    );
  }

  if (!resolvedEntries.length) {
    return (
      <EmptyState
        eyebrow="Nothing watched yet"
        title="No logged watches are available."
        description="Once this member starts marking titles as watched, their library will appear here."
      />
    );
  }

  return (
    <section className="space-y-6">
      <SectionHeading
        title={title}
        caption={description}
        action={
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Button
              type="button"
              variant={searchOpen ? "secondary" : "ghost"}
              size="sm"
              className="w-10 px-0"
              aria-label={searchOpen ? "Hide watched titles search" : "Search watched titles"}
              aria-pressed={searchOpen}
              onClick={() => {
                if (searchOpen && searchQuery) {
                  setSearchQuery("");
                }

                setSearchOpen((current) => !current);
              }}
            >
              <Search className="h-4 w-4" />
            </Button>
            <span className="rounded-full border border-outline bg-surfaceContainerLow px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-onSurfaceVariant">
              {total} logged
            </span>
          </div>
        }
      />

      <AnimatePresence initial={false}>
        {searchOpen ? (
          <motion.div
            key="watched-search"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <SearchInput
              ref={searchInputRef}
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search watched titles"
              ariaLabel="Search watched titles"
              className="h-12 flex-1 rounded-[18px]"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="sm:w-10 sm:px-0"
              aria-label="Close watched titles search"
              onClick={() => {
                setSearchQuery("");
                setSearchOpen(false);
              }}
            >
              <X className="h-4 w-4" />
              <span className="px-1 sm:hidden">Close</span>
            </Button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="-mx-1 overflow-x-auto px-1 pb-2">
        <div className="flex min-w-max gap-2">
          {filters.map((filter) => {
            const active = filter.id === safeActiveFilter;

            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveFilter(filter.id)}
                className={cn(
                  "rounded-full border px-4 py-2 text-[12px] font-medium uppercase tracking-[0.18em] transition-all duration-200",
                  active
                    ? "border-accent/30 bg-accentContainer text-onAccentContainer shadow-[0_10px_30px_rgba(0,0,0,0.18)]"
                    : "border-outline bg-surfaceContainerLow text-onSurfaceVariant hover:border-white/12 hover:text-onSurface"
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {featuredEntry ? (
          <FeaturedWatchedCard
            key={`featured-${featuredEntry.id}`}
            entry={featuredEntry}
            onRemove={allowRemove ? (entry) => removeMutation.mutate(entry) : undefined}
            removePending={removeMutation.isPending}
          />
        ) : null}
      </AnimatePresence>

      {filteredEntries.length === 0 ? (
        <EmptyState
          eyebrow="No matches"
          title={normalizedSearchQuery ? "Nothing matched that title." : "Nothing fits this view yet."}
          description={
            normalizedSearchQuery
              ? "Try another title keyword or clear the watched search."
              : "Try another filter to browse more of the watched library."
          }
        />
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <AnimatePresence>
              {gridEntries.map((entry) => (
                <WatchedLibraryCard
                  key={entry.id}
                  entry={entry}
                  onRemove={allowRemove ? (item) => removeMutation.mutate(item) : undefined}
                  removePending={removeMutation.isPending}
                />
              ))}
            </AnimatePresence>
          </div>

          {canLoadMore ? (
            <div className="flex flex-col items-center justify-center gap-3">
              {watchedQuery.isFetchNextPageError ? (
                <p className="text-sm text-error">More history could not be loaded. Please try again.</p>
              ) : null}
              <div className="flex items-center justify-center gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={watchedQuery.isFetchingNextPage}
                  onClick={() => {
                    void loadMore();
                  }}
                >
                  {watchedQuery.isFetchingNextPage ? "Loading..." : "Load more history"}
                </Button>
                <Link href="#top" className="text-sm text-onSurfaceVariant transition-colors hover:text-onSurface">
                  Back to top
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
