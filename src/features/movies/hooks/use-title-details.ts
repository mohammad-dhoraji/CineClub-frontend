"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import { moviesService } from "@/features/movies/services/movie-service";
import { reviewsService } from "@/features/reviews/services/review-service";
import { queryKeys } from "@/shared/constants/query-keys";
import type { MediaType, TitleKind } from "@/shared/types";

export function useTitleDetails(kind: TitleKind, id: string) {
  const mediaType: MediaType = kind === "movie" ? "MOVIE" : "TV";
  const titleQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.titles.detail(kind, id),
      queryFn: ({ signal }) => moviesService.getTitleDetail(kind, id, signal)
    })
  );
  const reviewsQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.reviews.byTitle(Number(id), mediaType),
      queryFn: ({ signal }) =>
        reviewsService.listReviews(
          {
            tmdbId: Number(id),
            mediaType,
            page: 1,
            limit: 8
          },
          signal
        ),
      select: (response) => response.items
    })
  );
  const relatedTitlesQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.titles.related(kind, id),
      queryFn: ({ signal }) => moviesService.getRelatedTitles(kind, id, signal)
    })
  );

  return {
    titleQuery,
    reviewsQuery,
    relatedTitlesQuery
  };
}
