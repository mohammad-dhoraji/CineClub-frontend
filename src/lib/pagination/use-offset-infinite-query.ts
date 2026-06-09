"use client";

import { infiniteQueryOptions, useInfiniteQuery, type QueryKey } from "@tanstack/react-query";
import { useMemo } from "react";

import type { OffsetPaginatedResult } from "@/lib/pagination/offset-pagination";
import { mergeOffsetPaginatedItems } from "@/lib/pagination/offset-pagination";

type UseOffsetInfiniteQueryOptions<TItem> = {
  queryKey: QueryKey;
  limit: number;
  initialPage?: number;
  enabled?: boolean;
  queryFn: (params: { page: number; limit: number; signal?: AbortSignal }) => Promise<OffsetPaginatedResult<TItem>>;
  getItemKey: (item: TItem) => string;
};

export function useOffsetInfiniteQuery<TItem>({
  queryKey,
  limit,
  initialPage = 1,
  enabled = true,
  queryFn,
  getItemKey
}: UseOffsetInfiniteQueryOptions<TItem>) {
  const query = useInfiniteQuery(
    infiniteQueryOptions({
      queryKey,
      initialPageParam: initialPage,
      enabled,
      queryFn: ({ pageParam, signal }) => queryFn({ page: Number(pageParam), limit, signal }),
      getNextPageParam: (lastPage) => (lastPage.meta.hasNextPage ? lastPage.meta.page + 1 : undefined)
    })
  );

  const items = useMemo(
    () => mergeOffsetPaginatedItems(query.data?.pages ?? [], getItemKey),
    [getItemKey, query.data?.pages]
  );

  const latestPage = query.data?.pages.at(-1);

  return {
    query,
    items,
    meta: latestPage?.meta ?? null,
    total: query.data?.pages[0]?.meta.total ?? items.length,
    loadedCount: items.length,
    canLoadMore: Boolean(query.hasNextPage),
    loadMore: async () => {
      if (!query.hasNextPage || query.isFetchingNextPage) {
        return;
      }

      await query.fetchNextPage();
    }
  };
}
