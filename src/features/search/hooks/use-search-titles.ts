"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import { moviesService } from "@/features/movies/services/movie-service";
import { queryKeys } from "@/shared/constants/query-keys";

export function useSearchTitles(query: string) {
  return useQuery(
    queryOptions({
      queryKey: queryKeys.titles.search(query),
      queryFn: ({ signal }) => moviesService.searchTitles(query, signal),
      enabled: query.trim().length > 0
    })
  );
}
