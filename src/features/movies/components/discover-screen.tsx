"use client";

import { useState } from "react";
import { queryOptions, useQuery } from "@tanstack/react-query";

import { useDiscoverTitles } from "@/features/movies/hooks/use-discover-titles";
import { moviesService } from "@/features/movies/services/movie-service";
import { EmptyState } from "@/shared/components/empty-state";
import { FilterSheet } from "@/shared/components/filter-sheet";
import { PageHero } from "@/shared/components/page-hero";
import { PosterCard } from "@/shared/components/poster-card";
import { SearchInput } from "@/shared/components/search-input";
import { TitleGridSkeleton } from "@/shared/components/skeletons";
import { queryKeys } from "@/shared/constants/query-keys";
import type { DiscoverFilters } from "@/shared/types";

const defaultFilters: DiscoverFilters = {
  genre: "All genres",
  type: "all",
  year: "Any year",
  query: ""
};

export function DiscoverScreen() {
  const [filters, setFilters] = useState<DiscoverFilters>(defaultFilters);
  const titlesQuery = useDiscoverTitles(filters);
  const genresQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.titles.genres,
      queryFn: ({ signal }) => moviesService.getGenreOptions(signal)
    })
  );

  return (
    <div className="space-y-8">
        <PageHero
        eyebrow="Discover"
        title="Browse by genre, format, and release year."
        description="Find something new with filters that make sense movies and series, neatly grouped."
        action={
          <FilterSheet
            filters={filters}
            onChange={setFilters}
            genreOptions={genresQuery.data ?? ["All genres"]}
          />
        }
      />
      <SearchInput
        value={filters.query ?? ""}
        onChange={(query) => setFilters((current) => ({ ...current, query }))}
        placeholder="Filter by title, synopsis, or mood"
      />
      {titlesQuery.isLoading ? (
        <TitleGridSkeleton />
      ) : titlesQuery.isError ? (
        <EmptyState
          eyebrow="Discover unavailable"
          title="We couldn’t load discover results right now."
          description="Please try again in a moment."
        />
      ) : titlesQuery.data && titlesQuery.data.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {titlesQuery.data.map((title) => (
            <PosterCard key={title.id} title={title} />
          ))}
        </div>
      ) : (
        <EmptyState
          eyebrow="No match"
          title="No titles match these filters."
          description="Try a broader year or genre—or clear your search."
        />
      )}
    </div>
  );
}
