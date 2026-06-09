export const endpoints = {
  movies: {
    trending: "/movies/trending",
    popular: "/movies/popular",
    topRated: "/movies/top-rated",
    upcoming: "/movies/upcoming",
    nowPlaying: "/movies/now-playing",
    search: "/movies/search",
    genres: "/movies/genres",
    details: (id: string | number) => `/movies/${id}`,
    cast: (id: string | number) => `/movies/${id}/cast`,
    similar: (id: string | number) => `/movies/${id}/similar`,
    recommendations: (id: string | number) => `/movies/${id}/recommendations`,
    videos: (id: string | number) => `/movies/${id}/videos`
  },
  tv: {
    trending: "/tv/trending",
    popular: "/tv/popular",
    topRated: "/tv/top-rated",
    search: "/tv/search",
    details: (id: string | number) => `/tv/${id}`,
    cast: (id: string | number) => `/tv/${id}/cast`,
    similar: (id: string | number) => `/tv/${id}/similar`
  },
  users: {
    me: "/users/me",
    myFavorites: "/users/me/favorites",
    myTopPicks: "/users/me/top-picks",
    favoritesBase: "/users/favorites",
    byId: (id: string) => `/users/${id}`,
    stats: (id: string) => `/users/${id}/stats`,
    favorites: (id: string) => `/users/${id}/favorites`,
    topPicks: (id: string) => `/users/${id}/top-picks`,
    watched: (id: string) => `/users/${id}/watched`
  },
  reviews: {
    base: "/reviews",
    byId: (id: string) => `/reviews/${id}`,
    like: (id: string) => `/reviews/${id}/like`,
    comments: (id: string) => `/reviews/${id}/comments`,
    report: (id: string) => `/reviews/${id}/report`
  },
  watchlists: {
    base: "/watchlists",
    byId: (id: string) => `/watchlists/${id}`,
    items: (id: string) => `/watchlists/${id}/items`,
    item: (id: string, itemId: string) => `/watchlists/${id}/items/${itemId}`,
    reorder: (id: string) => `/watchlists/${id}/items/reorder`
  },
  watched: {
    base: "/watched",
    byId: (id: string) => `/watched/${id}`,
    check: (tmdbId: string | number) => `/watched/check/${tmdbId}`
  },
  lists: {
    base: "/lists",
    byId: (id: string) => `/lists/${id}`,
    items: (id: string) => `/lists/${id}/items`,
    item: (id: string, itemId: string) => `/lists/${id}/items/${itemId}`,
    reorder: (id: string) => `/lists/${id}/items/reorder`
  },
  social: {
    feed: "/social/feed",
    followers: (userId: string) => `/social/${userId}/followers`,
    following: (userId: string) => `/social/${userId}/following`,
    follow: (userId: string) => `/social/${userId}/follow`,
    followStatus: (userId: string) => `/social/${userId}/follow-status`
  },
  notifications: {
    base: "/notifications",
    unreadCount: "/notifications/unread-count",
    markAllRead: "/notifications/mark-all-read",
    markRead: (id: string) => `/notifications/${id}/read`
  },
  diary: {
    base: "/diary",
    stats: "/diary/stats",
    byId: (id: string) => `/diary/${id}`
  }
} as const;
