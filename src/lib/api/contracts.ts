export type ApiMeta = Record<string, unknown> | null | undefined;

export interface ApiEnvelope<TData, TMeta = ApiMeta> {
  success: boolean;
  message?: string;
  data: TData;
  meta?: TMeta;
  error?: {
    message: string;
    code: number;
    details?: unknown;
    stack?: string;
  } | null;
}

export interface PaginatedMeta {
  page: number;
  limit?: number;
  total?: number;
  totalPages: number;
  totalResults?: number;
}

export interface OffsetPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface NormalizedMovieDto {
  id: number;
  title: string;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  releaseDate: string | null;
  rating: number;
  voteCount: number;
  runtime: number | null;
  genres: string[];
  tagline: string | null;
}

export interface NormalizedTvDto {
  id: number;
  title: string;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  firstAirDate: string | null;
  rating: number;
  voteCount: number;
  genres: string[];
  numberOfSeasons: number;
  numberOfEpisodes: number;
}

export interface CreditsDto {
  cast: Array<{
    id: number;
    name: string;
    character: string;
    profileUrl: string | null;
  }>;
  crew: Array<{
    id: number;
    name: string;
    job: string;
    profileUrl: string | null;
  }>;
}

export interface VideoDto {
  id: string;
  key: string;
  name: string;
  type: string;
  url: string;
}

export interface GenreDto {
  id: number;
  name: string;
}

export interface UserDto {
  id: string;
  email: string;
  username: string;
  createdAt: string;
  updatedAt: string;
  profile: {
    avatarUrl: string | null;
    bio: string | null;
    favGenres: string[];
    isPrivate: boolean;
    notifyPrefs: Record<string, unknown> | null;
    createdAt: string;
    updatedAt: string;
  } | null;
}

export interface UserStatsDto {
  reviewCount: number;
  watchlistCount: number;
  diaryCount: number;
  watchedCount: number;
  followerCount: number;
  followingCount: number;
  averageRating: number;
}

export interface FavoriteDto {
  id: string;
  userId: string;
  tmdbId: number;
  mediaType: "MOVIE" | "TV";
  createdAt: string;
}

export interface TopPickDto {
  id: string;
  userId: string;
  tmdbId: number;
  mediaType: "MOVIE" | "TV";
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserWatchedDto {
  id: string;
  userId: string;
  tmdbId: number;
  mediaType: "MOVIE" | "TV";
  watchCount: number;
  createdAt: string;
  updatedAt: string;
  watchedAt: string | null;
  rating: number | null;
}

export interface ReviewDto {
  id: string;
  userId: string;
  tmdbId: number;
  mediaType: "MOVIE" | "TV";
  rating: number;
  content: string;
  isSpoiler: boolean;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    username: string;
    profile?: {
      avatarUrl: string | null;
    } | null;
  };
  _count?: {
    comments: number;
    likes: number;
  };
}

export interface ListItemDto {
  id: string;
  tmdbId: number;
  mediaType: "MOVIE" | "TV";
  sortOrder: number;
  notes?: string | null;
  createdAt?: string;
}

export interface CustomListDto {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  isRanked: boolean;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  items?: ListItemDto[];
  user?: {
    id: string;
    username: string;
    profile?: {
      avatarUrl: string | null;
    } | null;
  };
  _count?: {
    items: number;
  };
}

export interface WatchlistItemDto {
  id: string;
  tmdbId: number;
  mediaType: "MOVIE" | "TV";
  sortOrder: number;
  createdAt: string;
}

export interface WatchlistDto {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  items?: WatchlistItemDto[];
  _count?: {
    items: number;
  };
}

export interface WatchedDto {
  id: string;
  userId: string;
  tmdbId: number;
  mediaType: "MOVIE" | "TV";
  watchCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface WatchedStatusDto {
  watched: boolean;
  watchedId: string | null;
  watchCount: number;
}

export interface SocialFeedDto {
  type: "REVIEW" | "DIARY_ENTRY";
  id: string;
  userId: string;
  user: {
    id: string;
    username: string;
    profile?: {
      avatarUrl: string | null;
    } | null;
  };
  tmdbId: number;
  mediaType: "MOVIE" | "TV";
  rating?: number | null;
  content?: string;
  notes?: string | null;
  timestamp: string;
}
