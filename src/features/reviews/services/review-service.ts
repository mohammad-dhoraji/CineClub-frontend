import { apiClient } from "@/lib/api/client";
import type { PaginatedMeta, ReviewDto } from "@/lib/api/contracts";
import { endpoints } from "@/lib/api/endpoints";
import type { MediaType, Review, ReviewDraft, TitleKind } from "@/shared/types";

function buildHeadline(content: string) {
  const trimmed = content.trim();

  if (trimmed.length <= 52) {
    return trimmed;
  }

  return `${trimmed.slice(0, 49).trimEnd()}...`;
}

function toDisplayName(username: string) {
  return username
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function mapReview(review: ReviewDto): Review {
  return {
    id: review.id,
    userId: review.userId,
    tmdbId: review.tmdbId,
    mediaType: review.mediaType,
    headline: buildHeadline(review.content),
    body: review.content,
    rating: review.rating,
    containsSpoilers: review.isSpoiler,
    createdAt: review.createdAt,
    likes: review._count?.likes ?? 0,
    commentsCount: review._count?.comments ?? 0,
    user: {
      id: review.user?.id ?? review.userId,
      username: review.user?.username ?? "member",
      displayName: review.user?.username ? toDisplayName(review.user.username) : "Member",
      avatarUrl: review.user?.profile?.avatarUrl ?? null
    }
  };
}

function kindToMediaType(kind: TitleKind): MediaType {
  return kind === "movie" ? "MOVIE" : "TV";
}

export const reviewsService = {
  mapReview,

  async listReviews(
    filters: {
      tmdbId?: number;
      mediaType?: MediaType;
      userId?: string;
      page?: number;
      limit?: number;
    },
    signal?: AbortSignal
  ) {
    const response = await apiClient.get<ReviewDto[]>(endpoints.reviews.base, {
      params: {
        tmdbId: filters.tmdbId,
        mediaType: filters.mediaType,
        userId: filters.userId,
        page: filters.page ?? 1,
        limit: filters.limit ?? 20
      },
      signal
    });

    return {
      items: response.data.map(mapReview),
      meta: (response.meta ?? null) as PaginatedMeta | null
    };
  },

  async createReview(
    input: {
      tmdbId: number;
      kind: TitleKind;
      draft: ReviewDraft;
    },
    signal?: AbortSignal
  ) {
    const response = await apiClient.post<ReviewDto>(endpoints.reviews.base, {
      body: {
        tmdbId: input.tmdbId,
        mediaType: kindToMediaType(input.kind),
        rating: input.draft.rating,
        content: input.draft.content,
        isSpoiler: input.draft.isSpoiler
      },
      signal
    });

    return mapReview(response.data);
  }
};
