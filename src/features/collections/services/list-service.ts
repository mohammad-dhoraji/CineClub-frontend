import { apiClient } from "@/lib/api/client";
import type { Collection, CollectionItemReference } from "@/shared/types";
import type { CustomListDto } from "@/lib/api/contracts";
import { endpoints } from "@/lib/api/endpoints";

function toDisplayName(username: string) {
  return username
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function mapListItem(item: NonNullable<CustomListDto["items"]>[number]): CollectionItemReference {
  return {
    itemId: item.id,
    tmdbId: item.tmdbId,
    mediaType: item.mediaType,
    sortOrder: item.sortOrder,
    notes: item.notes ?? null
  };
}

function mapList(list: CustomListDto): Collection {
  return {
    id: list.id,
    userId: list.userId,
    title: list.name,
    description: list.description ?? "No description added yet.",
    visibility: list.isPrivate ? "private" : "public",
    likes: 0,
    updatedAt: list.updatedAt,
    itemCount: list._count?.items ?? list.items?.length ?? 0,
    isRanked: list.isRanked,
    items: list.items?.map(mapListItem) ?? [],
    curator: list.user
      ? {
          id: list.user.id,
          username: list.user.username,
          displayName: toDisplayName(list.user.username),
          avatarUrl: list.user.profile?.avatarUrl ?? null
        }
      : undefined
  };
}

export const listService = {
  async getMyLists(signal?: AbortSignal) {
    const response = await apiClient.get<CustomListDto[]>(endpoints.lists.base, { signal });
    return response.data.map(mapList);
  },

  async getList(id: string, signal?: AbortSignal) {
    const response = await apiClient.get<CustomListDto>(endpoints.lists.byId(id), { signal });
    return mapList(response.data);
  }
};
