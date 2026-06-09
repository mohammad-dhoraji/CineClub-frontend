"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";
import { usePathname, useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";

import { moviesService } from "@/features/movies/services/movie-service";
import { useSearchTitles } from "@/features/search/hooks/use-search-titles";
import { EmptyState } from "@/shared/components/empty-state";
import { PosterCard } from "@/shared/components/poster-card";
import { SearchInput } from "@/shared/components/search-input";
import { SectionHeading } from "@/shared/components/section-heading";
import { TitleGridSkeleton } from "@/shared/components/skeletons";
import { queryKeys } from "@/shared/constants/query-keys";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";

export function SearchScreen() {
  const [query, setQuery] = useState("");
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const deferredQuery = useDeferredValue(query);
  const debouncedQuery = useDebouncedValue(deferredQuery, 250);
  const shouldFocusInput = searchParams.get("focus") === "1";
  const searchQuery = useSearchTitles(debouncedQuery);
  const trendingQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.titles.trending,
      queryFn: ({ signal }) => moviesService.getTrending(signal)
    })
  );

  const flatResults = useMemo(
    () => searchQuery.data?.flatMap((group) => group.items) ?? [],
    [searchQuery.data]
  );

  useEffect(() => {
    if (!shouldFocusInput) {
      return;
    }

    inputRef.current?.focus({ preventScroll: true });
    inputRef.current?.select();
  }, [pathname, shouldFocusInput]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <SearchInput
          ref={inputRef}
          value={query}
          onChange={setQuery}
          placeholder="Search by title, genre, or synopsis"
          autoFocus={shouldFocusInput}
        />
        {debouncedQuery.trim().length > 0 && searchQuery.data?.length ? (
          <div className="surface-card space-y-5 p-5 sm:p-6">
            {searchQuery.data.map((group) => (
              <div key={group.label} className="space-y-3">
                <p className="eyebrow">{group.label}</p>
                <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                  {group.items.map((title) => (
                    <PosterCard key={`${group.label}-${title.id}`} title={title} compact />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {debouncedQuery.trim().length > 0 ? (
        searchQuery.isLoading ? (
          <TitleGridSkeleton />
        ) : searchQuery.isError ? (
          <EmptyState
            eyebrow="Search unavailable"
            title="We couldn't search right now."
            description="Please try again in a moment."
          />
        ) : flatResults.length ? null : (
          <EmptyState
            eyebrow="No results"
            title="Nothing matched."
            description="Try a shorter keyword or a different genre."
          />
        )
      ) : (
        <section className="space-y-5">
          <SectionHeading
            title="Trending shortcuts"
            caption="A few popular picks while you decide what to search."
          />
          {trendingQuery.isError ? (
            <EmptyState
              eyebrow="Trending unavailable"
              title="Suggestions aren't available right now."
              description="Please try again later."
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
              {trendingQuery.data?.map((title) => <PosterCard key={title.id} title={title} />)}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
