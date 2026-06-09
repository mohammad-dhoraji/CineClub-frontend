"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import { moviesService } from "@/features/movies/services/movie-service";
import { libraryService } from "@/features/watchlist/services/library-service";
import { EmptyState } from "@/shared/components/empty-state";
import { PageHero } from "@/shared/components/page-hero";
import { PosterCard } from "@/shared/components/poster-card";
import { FeedSkeleton } from "@/shared/components/skeletons";
import { queryKeys } from "@/shared/constants/query-keys";
import type { WatchStatus } from "@/shared/types";

type LibraryScreenProps = {
  status: Exclude<WatchStatus, "none">;
  title: string;
  description: string;
};

export function LibraryScreen({ status, title, description }: LibraryScreenProps) {
  const watchlistQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.library.watchlists,
      queryFn: ({ signal }) => libraryService.getDefaultWatchlist(signal)
    })
  );
  const watchedQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.library.watched,
      queryFn: ({ signal }) => libraryService.getWatchedEntries(signal)
    })
  );
  const referencesQuery = useQuery(
    queryOptions({
      queryKey: ["library", status, "refs"],
      queryFn: () => {
        if (status === "wishlist") {
          return Promise.resolve(watchlistQuery.data?.items ?? []);
        }

        if (status === "watched") {
          return Promise.resolve(
            (watchedQuery.data ?? []).map((entry) => ({
              itemId: entry.id,
              tmdbId: entry.tmdbId,
              mediaType: entry.mediaType,
              sortOrder: 0
            }))
          );
        }

        return Promise.resolve([]);
      },
      enabled:
        status === "watching"
          ? true
          : status === "wishlist"
            ? watchlistQuery.isSuccess
            : watchedQuery.isSuccess
    })
  );
  const titlesQuery = useQuery(
    queryOptions({
      queryKey: ["library", status, "titles"],
      queryFn: ({ signal }) =>
        referencesQuery.data?.length
          ? moviesService.resolveTitleRefs(referencesQuery.data, signal)
          : Promise.resolve([]),
      enabled: Boolean(referencesQuery.data)
    })
  );

  return (
    <div className="space-y-8">
      <PageHero eyebrow="Library" title={title} description={description} />
      {watchlistQuery.isPending || watchedQuery.isPending || titlesQuery.isPending ? (
        <FeedSkeleton />
      ) : status === "watching" ? (
          <EmptyState
            eyebrow="Not available"
            title="In-progress tracking isn’t available yet."
            description="For now, you can use your watchlist for “to watch” and mark titles as watched once you finish."
          />
      ) : titlesQuery.isError ? (
        <EmptyState
          eyebrow="Library unavailable"
          title="We couldn’t load these titles."
          description="Please try again in a moment."
        />
      ) : titlesQuery.data?.length ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {titlesQuery.data.map((item) => (
            <PosterCard key={item.id} title={item} />
          ))}
        </div>
      ) : (
        <EmptyState
          eyebrow="Nothing here yet"
          title={`No ${status} titles yet.`}
          description="When you save or watch a title, it will show up here."
        />
      )}
    </div>
  );
}
