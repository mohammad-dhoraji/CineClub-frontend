export const queryKeys = {
  titles: {
    trending: ["titles", "trending"] as const,
    discover: (filters: string) => ["titles", "discover", filters] as const,
    search: (query: string) => ["titles", "search", query] as const,
    detail: (kind: string, id: string) => ["titles", "detail", kind, id] as const,
    related: (kind: string, id: string) => ["titles", "related", kind, id] as const,
    genres: ["titles", "genres"] as const
  },
  reviews: {
    all: ["reviews"] as const,
    byTitle: (tmdbId: number, mediaType: string) => ["reviews", "title", tmdbId, mediaType] as const,
    byUser: (userId: string) => ["reviews", "user", userId] as const,
    featured: ["reviews", "featured"] as const
  },
  users: {
    current: ["users", "current"] as const,
    meFavorites: ["users", "me", "favorites"] as const,
    meTopPicks: ["users", "me", "top-picks"] as const,
    profile: (id: string) => ["users", "profile", id] as const,
    favorites: (id: string) => ["users", "favorites", id] as const,
    favoriteTitles: (id: string) => ["users", "favorites", id, "titles"] as const,
    topPicks: (id: string) => ["users", "top-picks", id] as const,
    watched: (id: string) => ["users", "watched", id] as const,
    settings: ["users", "settings"] as const
  },
  collections: {
    mine: ["collections", "mine"] as const,
    detail: (id: string) => ["collections", id] as const,
    featured: ["collections", "featured"] as const
  },
  activity: {
    feed: ["activity", "feed"] as const
  },
  library: {
    watchlists: ["library", "watchlists"] as const,
    watched: ["library", "watched"] as const,
    status: (tmdbId: number, mediaType: string) => ["library", "status", tmdbId, mediaType] as const
  }
};
