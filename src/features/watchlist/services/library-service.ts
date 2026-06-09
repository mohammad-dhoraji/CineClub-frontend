import { apiClient } from "@/lib/api/client";
import type { WatchedDto, WatchedStatusDto, WatchlistDto } from "@/lib/api/contracts";
import { endpoints } from "@/lib/api/endpoints";
import type {
  CollectionItemReference,
  LibraryStatusState,
  MediaType,
  WatchedEntry,
  Watchlist
} from "@/shared/types";

function mapWatchlistItem(item: NonNullable<WatchlistDto["items"]>[number]): CollectionItemReference {
  return {
    itemId: item.id,
    tmdbId: item.tmdbId,
    mediaType: item.mediaType,
    sortOrder: item.sortOrder
  };
}

function mapWatchlist(list: WatchlistDto): Watchlist {
  return {
    id: list.id,
    name: list.name,
    description: list.description ?? "",
    isDefault: list.isDefault,
    itemCount: list._count?.items ?? list.items?.length ?? 0,
    items: list.items?.map(mapWatchlistItem) ?? []
  };
}

function mapWatched(entry: WatchedDto): WatchedEntry {
  return {
    id: entry.id,
    tmdbId: entry.tmdbId,
    mediaType: entry.mediaType,
    watchCount: entry.watchCount,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt
  };
}

function titleKindToMediaType(statusKind: "movie" | "tv"): MediaType {
  return statusKind === "movie" ? "MOVIE" : "TV";
}

export const libraryService = {
  async getWatchlists(signal?: AbortSignal) {
    const response = await apiClient.get<WatchlistDto[]>(endpoints.watchlists.base, { signal });
    return response.data.map(mapWatchlist);
  },

  async getWatchlist(watchlistId: string, signal?: AbortSignal) {
    const response = await apiClient.get<WatchlistDto>(endpoints.watchlists.byId(watchlistId), { signal });
    return mapWatchlist(response.data);
  },

  async getDefaultWatchlist(signal?: AbortSignal) {
    const watchlists = await this.getWatchlists(signal);
    const defaultWatchlist = watchlists.find((watchlist) => watchlist.isDefault) ?? watchlists[0] ?? null;

    if (!defaultWatchlist) {
      return null;
    }

    return this.getWatchlist(defaultWatchlist.id, signal);
  },

  async getWatchedEntries(signal?: AbortSignal) {
    const response = await apiClient.get<WatchedDto[]>(endpoints.watched.base, {
      params: { page: 1, limit: 50 },
      signal
    });

    return response.data.map(mapWatched);
  },

  async getWatchedStatus(tmdbId: number, mediaType: MediaType, signal?: AbortSignal) {
    const response = await apiClient.get<WatchedStatusDto>(endpoints.watched.check(tmdbId), {
      params: { mediaType },
      signal
    });

    return response.data;
  },

  async addToWatchlist(watchlistId: string, tmdbId: number, mediaType: MediaType, signal?: AbortSignal) {
    return apiClient.post(endpoints.watchlists.items(watchlistId), {
      body: {
        tmdbId,
        mediaType,
        sortOrder: 0
      },
      signal
    });
  },

  async removeFromWatchlist(watchlistId: string, itemId: string, signal?: AbortSignal) {
    return apiClient.delete(endpoints.watchlists.item(watchlistId, itemId), { signal });
  },

  async markWatched(tmdbId: number, mediaType: MediaType, signal?: AbortSignal) {
    return apiClient.post(endpoints.watched.base, {
      body: {
        tmdbId,
        mediaType,
        watchCount: 1
      },
      signal
    });
  },

  async removeWatched(id: string, signal?: AbortSignal) {
    return apiClient.delete(endpoints.watched.byId(id), { signal });
  },

  async resolveLibraryStatus(
    tmdbId: number,
    kind: "movie" | "tv",
    signal?: AbortSignal
  ): Promise<LibraryStatusState> {
    const mediaType = titleKindToMediaType(kind);
    const [watchlist, watched] = await Promise.all([
      this.getDefaultWatchlist(signal),
      this.getWatchedStatus(tmdbId, mediaType, signal)
    ]);

    const watchlistItem = watchlist?.items.find(
      (item) => item.tmdbId === tmdbId && item.mediaType === mediaType
    );

    if (watched.watched) {
      return {
        status: "watched",
        watchlistId: watchlist?.id ?? null,
        watchlistItemId: watchlistItem?.itemId ?? null,
        watchedId: watched.watchedId,
        watchCount: watched.watchCount
      };
    }

    return {
      status: watchlistItem ? "wishlist" : "none",
      watchlistId: watchlist?.id ?? null,
      watchlistItemId: watchlistItem?.itemId ?? null,
      watchedId: null,
      watchCount: watched.watchCount
    };
  }
};
