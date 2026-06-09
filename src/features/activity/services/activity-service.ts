import { apiClient } from "@/lib/api/client";
import type { SocialFeedDto } from "@/lib/api/contracts";
import { endpoints } from "@/lib/api/endpoints";
import type { ActivityItem } from "@/shared/types";

function toDisplayName(username: string) {
  return username
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function mapFeedItem(item: SocialFeedDto): ActivityItem {
  return {
    id: item.id,
    type: item.type,
    user: {
      id: item.user.id,
      username: item.user.username,
      displayName: toDisplayName(item.user.username),
      avatarUrl: item.user.profile?.avatarUrl ?? null
    },
    tmdbId: item.tmdbId,
    mediaType: item.mediaType,
    text: item.type === "REVIEW" ? item.content ?? "Posted a review." : item.notes ?? "Logged a diary entry.",
    createdAt: item.timestamp,
    rating: item.rating ?? null
  };
}

export const activityService = {
  async getFeed(signal?: AbortSignal) {
    const response = await apiClient.get<SocialFeedDto[]>(endpoints.social.feed, {
      params: { page: 1, limit: 20 },
      signal
    });

    return response.data.map(mapFeedItem);
  }
};
