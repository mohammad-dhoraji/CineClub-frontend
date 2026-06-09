export type TitleKind = "movie" | "tv";
export type MediaType = "MOVIE" | "TV";
export type WatchStatus = "wishlist" | "watching" | "watched" | "dropped" | "none";

export interface TitleReference {
  tmdbId: number;
  mediaType: MediaType;
}

export interface Title {
  id: string;
  tmdbId: number;
  kind: TitleKind;
  title: string;
  year: number | null;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  genres: string[];
  rating: {
    community: number;
    votes: number;
  };
  metaLine: string;
  releaseDate: string | null;
  runtimeLabel: string;
}

export interface TitleDetail extends Title {
  tagline: string | null;
  credits: {
    cast: TitleCreditPerson[];
    crew: TitleCreditPerson[];
  };
  videos: Array<{
    id: string;
    name: string;
    type: string;
    url: string;
  }>;
  secondaryFacts: string[];
}

export interface TitleCreditPerson {
  id: number;
  name: string;
  role: string;
  profileUrl: string | null;
}

export interface UserSummary {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio?: string | null;
}

export interface UserProfile extends UserSummary {
  joinedAt: string;
  favoriteGenres: string[];
  isPrivate: boolean;
  stats: {
    watched: number;
    reviews: number;
    lists: number;
    averageRating: number;
    followers: number;
    following: number;
    diaryEntries: number;
  };
}

export interface Review {
  id: string;
  userId: string;
  tmdbId: number;
  mediaType: MediaType;
  headline: string;
  body: string;
  rating: number;
  containsSpoilers: boolean;
  createdAt: string;
  likes: number;
  commentsCount: number;
  user: UserSummary;
}

export interface CollectionItemReference {
  itemId: string;
  tmdbId: number;
  mediaType: MediaType;
  sortOrder: number;
  notes?: string | null;
}

export interface Collection {
  id: string;
  userId: string;
  title: string;
  description: string;
  visibility: "public" | "private";
  likes: number;
  updatedAt: string;
  itemCount: number;
  isRanked: boolean;
  items?: CollectionItemReference[];
  curator?: UserSummary;
}

export interface ActivityItem {
  id: string;
  type: "REVIEW" | "DIARY_ENTRY";
  user: UserSummary;
  tmdbId: number;
  mediaType: MediaType;
  text: string;
  createdAt: string;
  rating?: number | null;
}

export interface DiscoverFilters {
  genre: string;
  type: "all" | TitleKind;
  year: string;
  query?: string;
}

export interface SearchResultGroup {
  label: string;
  items: Title[];
}

export interface ReviewDraft {
  rating: number;
  content: string;
  isSpoiler: boolean;
}

export interface Watchlist {
  id: string;
  name: string;
  description: string;
  isDefault: boolean;
  itemCount: number;
  items: CollectionItemReference[];
}

export interface WatchedEntry {
  id: string;
  tmdbId: number;
  mediaType: MediaType;
  watchCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface WatchedLibraryEntry extends WatchedEntry {
  watchedAt: string | null;
  rating: number | null;
  title: Title | null;
}

export interface LibraryStatusState {
  status: WatchStatus;
  watchlistId: string | null;
  watchlistItemId: string | null;
  watchedId: string | null;
  watchCount: number;
}

export interface TopPick extends TitleReference {
  id: string;
  position: number;
  createdAt: string;
  updatedAt: string;
  title: Title | null;
}

export interface ProfileSettings {
  bio: string;
  favoriteGenres: string[];
  isPrivate: boolean;
  hideSpoilers: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
}
