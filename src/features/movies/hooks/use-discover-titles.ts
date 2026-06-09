"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import { moviesService } from "@/features/movies/services/movie-service";
import { queryKeys } from "@/shared/constants/query-keys";
import type { DiscoverFilters } from "@/shared/types";

export function useDiscoverTitles(filters: DiscoverFilters) {
  return useQuery(
    queryOptions({
      queryKey: queryKeys.titles.discover(JSON.stringify(filters)),
      queryFn: ({ signal }) => moviesService.discoverTitles(filters, signal)
    })
  );
}
