import type { InfiniteData } from "@tanstack/react-query";

import type { OffsetPaginationMeta } from "@/lib/api/contracts";

export interface OffsetPaginatedResult<TItem> {
  items: TItem[];
  meta: OffsetPaginationMeta;
}

export function buildOffsetPaginationMeta(params: {
  page: number;
  limit: number;
  total: number;
}): OffsetPaginationMeta {
  const { page, limit, total } = params;
  const totalPages = total > 0 ? Math.ceil(total / limit) : 0;

  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1
  };
}

export function mergeOffsetPaginatedItems<TItem>(
  pages: ReadonlyArray<OffsetPaginatedResult<TItem>>,
  getItemKey: (item: TItem) => string
) {
  const mergedItems: TItem[] = [];
  const seenKeys = new Set<string>();

  pages.forEach((page) => {
    page.items.forEach((item) => {
      const itemKey = getItemKey(item);

      if (seenKeys.has(itemKey)) {
        return;
      }

      seenKeys.add(itemKey);
      mergedItems.push(item);
    });
  });

  return mergedItems;
}

export function removeItemFromOffsetPaginatedData<TItem extends { id: string }>(
  data: InfiniteData<OffsetPaginatedResult<TItem>> | undefined,
  itemId: string
) {
  if (!data) {
    return data;
  }

  let removed = false;

  const pages = data.pages.map((page) => {
    const items = page.items.filter((item) => item.id !== itemId);

    if (items.length !== page.items.length) {
      removed = true;
    }

    return {
      ...page,
      items
    };
  });

  if (!removed) {
    return data;
  }

  const nextTotal = Math.max(0, (data.pages[0]?.meta.total ?? 0) - 1);

  return {
    ...data,
    pages: pages.map((page) => {
      const nextMeta = buildOffsetPaginationMeta({
        page: page.meta.page,
        limit: page.meta.limit,
        total: nextTotal
      });

      return {
        ...page,
        meta: {
          ...nextMeta,
          totalPages: Math.max(page.meta.page, nextMeta.totalPages),
          hasNextPage: page.meta.page < Math.max(page.meta.page, nextMeta.totalPages)
        }
      };
    })
  };
}
