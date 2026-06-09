import { apiClient } from "@/lib/api/client";
import type { FavoriteDto, OffsetPaginationMeta, TopPickDto, UserDto, UserStatsDto, UserWatchedDto } from "@/lib/api/contracts";
import { endpoints } from "@/lib/api/endpoints";
import type { OffsetPaginatedResult } from "@/lib/pagination/offset-pagination";
import { buildOffsetPaginationMeta } from "@/lib/pagination/offset-pagination";
import { moviesService } from "@/features/movies/services/movie-service";
import type { MediaType, ProfileSettings, TopPick, TitleReference, UserProfile, UserSummary, WatchedLibraryEntry } from "@/shared/types";

function toDisplayName(username: string) {
  return username
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function mapUserSummary(user: UserDto): UserSummary {
  return {
    id: user.id,
    username: user.username,
    displayName: toDisplayName(user.username),
    avatarUrl: user.profile?.avatarUrl ?? null,
    bio: user.profile?.bio ?? null
  };
}

function mapUserProfile(user: UserDto, stats: UserStatsDto): UserProfile {
  return {
    ...mapUserSummary(user),
    joinedAt: user.createdAt,
    favoriteGenres: user.profile?.favGenres ?? [],
    isPrivate: user.profile?.isPrivate ?? false,
    stats: {
      watched: stats.watchedCount,
      reviews: stats.reviewCount,
      lists: stats.watchlistCount,
      averageRating: stats.averageRating,
      followers: stats.followerCount,
      following: stats.followingCount,
      diaryEntries: stats.diaryCount
    }
  };
}

function mapTitleReference(reference: FavoriteDto | TopPickDto): TitleReference {
  return {
    tmdbId: reference.tmdbId,
    mediaType: reference.mediaType as MediaType
  };
}

export const userService = {
  async getCurrentUser(signal?: AbortSignal) {
    const response = await apiClient.get<UserDto>(endpoints.users.me, { signal });
    const statsResponse = await apiClient.get<UserStatsDto>(endpoints.users.stats(response.data.id), { signal });
    return mapUserProfile(response.data, statsResponse.data);
  },

  async getUserProfile(userId: string, signal?: AbortSignal) {
    const [userResponse, statsResponse] = await Promise.all([
      apiClient.get<UserDto>(endpoints.users.byId(userId), { signal }),
      apiClient.get<UserStatsDto>(endpoints.users.stats(userId), { signal })
    ]);

    return mapUserProfile(userResponse.data, statsResponse.data);
  },

  async getFavoriteRefs(userId: string, signal?: AbortSignal) {
    const response = await apiClient.get<FavoriteDto[]>(endpoints.users.favorites(userId), { signal });
    return response.data.map(mapTitleReference);
  },

  async getMyFavoriteRefs(signal?: AbortSignal) {
    const response = await apiClient.get<FavoriteDto[]>(endpoints.users.myFavorites, { signal });
    return response.data.map(mapTitleReference);
  },

  async addFavorite(tmdbId: number, mediaType: MediaType, signal?: AbortSignal) {
    return apiClient.post<FavoriteDto>(endpoints.users.favoritesBase, {
      body: {
        tmdbId,
        mediaType
      },
      signal
    });
  },

  async removeFavorite(tmdbId: number, mediaType: MediaType, signal?: AbortSignal) {
    return apiClient.delete<void>(`${endpoints.users.favoritesBase}/${tmdbId}`, {
      params: { mediaType },
      signal
    });
  },

  async getTopPicks(userId: string, signal?: AbortSignal): Promise<TopPick[]> {
    const response = await apiClient.get<TopPickDto[]>(endpoints.users.topPicks(userId), { signal });
    const titles = await moviesService.resolveTitleRefs(response.data.map(mapTitleReference), signal);
    const titleByKey = new Map(
      titles.map((title) => [`${title.kind === "movie" ? "MOVIE" : "TV"}:${title.tmdbId}`, title] as const)
    );

    return response.data.map((pick) => ({
      id: pick.id,
      tmdbId: pick.tmdbId,
      mediaType: pick.mediaType as MediaType,
      position: pick.position,
      createdAt: pick.createdAt,
      updatedAt: pick.updatedAt,
      title: titleByKey.get(`${pick.mediaType}:${pick.tmdbId}`) ?? null
    }));
  },

  async getMyTopPicks(signal?: AbortSignal) {
    return this.getTopPicks("me", signal);
  },

  async replaceTopPicks(picks: TitleReference[], signal?: AbortSignal) {
    const response = await apiClient.patch<TopPickDto[]>(endpoints.users.myTopPicks, {
      body: { picks },
      signal
    });

    const titles = await moviesService.resolveTitleRefs(response.data.map(mapTitleReference), signal);
    const titleByKey = new Map(
      titles.map((title) => [`${title.kind === "movie" ? "MOVIE" : "TV"}:${title.tmdbId}`, title] as const)
    );

    return response.data.map((pick) => ({
      id: pick.id,
      tmdbId: pick.tmdbId,
      mediaType: pick.mediaType as MediaType,
      position: pick.position,
      createdAt: pick.createdAt,
      updatedAt: pick.updatedAt,
      title: titleByKey.get(`${pick.mediaType}:${pick.tmdbId}`) ?? null
    }));
  },

  async getWatchedLibraryPage(
    userId: string,
    options: { page: number; limit: number },
    signal?: AbortSignal
  ): Promise<OffsetPaginatedResult<WatchedLibraryEntry>> {
    const response = await apiClient.get<UserWatchedDto[], OffsetPaginationMeta>(endpoints.users.watched(userId), {
      params: { page: options.page, limit: options.limit },
      signal
    });
    const meta =
      response.meta ??
      buildOffsetPaginationMeta({
        page: options.page,
        limit: options.limit,
        total: response.data.length
      });

    if (!response.data.length) {
      return {
        items: [],
        meta
      };
    }

    const titles = await moviesService.resolveTitleRefs(
      response.data.map((entry) => ({
        tmdbId: entry.tmdbId,
        mediaType: entry.mediaType as MediaType
      })),
      signal
    );

    const titleByKey = new Map(
      titles.map((title) => [`${title.kind === "movie" ? "MOVIE" : "TV"}:${title.tmdbId}`, title] as const)
    );

    return {
      items: response.data.map((entry) => ({
        id: entry.id,
        tmdbId: entry.tmdbId,
        mediaType: entry.mediaType as MediaType,
        watchCount: entry.watchCount,
        createdAt: entry.createdAt,
        updatedAt: entry.updatedAt,
        watchedAt: entry.watchedAt,
        rating: entry.rating,
        title: titleByKey.get(`${entry.mediaType}:${entry.tmdbId}`) ?? null
      })),
      meta
    };
  },

  async getProfileSettings(signal?: AbortSignal): Promise<ProfileSettings> {
    const response = await apiClient.get<UserDto>(endpoints.users.me, { signal });
    const prefs = (response.data.profile?.notifyPrefs ?? {}) as Record<string, unknown>;

    return {
      bio: response.data.profile?.bio ?? "",
      favoriteGenres: response.data.profile?.favGenres ?? [],
      isPrivate: response.data.profile?.isPrivate ?? false,
      hideSpoilers: Boolean(prefs.hideSpoilers ?? true),
      emailNotifications: Boolean(prefs.emailNotifications ?? true),
      pushNotifications: Boolean(prefs.pushNotifications ?? true)
    };
  },

  async updateProfileSettings(settings: ProfileSettings, signal?: AbortSignal) {
    const response = await apiClient.patch<UserDto>(endpoints.users.me, {
      body: {
        bio: settings.bio,
        favGenres: settings.favoriteGenres,
        isPrivate: settings.isPrivate,
        notifyPrefs: {
          hideSpoilers: settings.hideSpoilers,
          emailNotifications: settings.emailNotifications,
          pushNotifications: settings.pushNotifications
        }
      },
      signal
    });

    return response.data;
  }
};
