"use client";

import { useMemo } from "react";

import { userService } from "@/features/profile/services/user-service";
import { useOffsetInfiniteQuery } from "@/lib/pagination/use-offset-infinite-query";
import { queryKeys } from "@/shared/constants/query-keys";
import type { WatchedLibraryEntry } from "@/shared/types";

type UseWatchedLibraryOptions = {
  pageSize?: number;
};

function getWatchedEntryKey(entry: WatchedLibraryEntry) {
  return entry.id;
}

export function useWatchedLibrary(userId: string, options: UseWatchedLibraryOptions = {}) {
  const pageSize = options.pageSize ?? 24;
  const watchedPagination = useOffsetInfiniteQuery({
    queryKey: [...queryKeys.users.watched(userId), "infinite", pageSize],
    limit: pageSize,
    queryFn: ({ page, limit, signal }) => userService.getWatchedLibraryPage(userId, { page, limit }, signal),
    getItemKey: getWatchedEntryKey
  });

  const resolvedEntries = useMemo(
    () => watchedPagination.items.filter((entry) => entry.title !== null),
    [watchedPagination.items]
  );

  return {
    watchedQuery: watchedPagination.query,
    resolvedEntries,
    total: watchedPagination.total,
    loadedCount: watchedPagination.loadedCount,
    pageSize,
    canLoadMore: watchedPagination.canLoadMore,
    loadMore: watchedPagination.loadMore
  };
}
