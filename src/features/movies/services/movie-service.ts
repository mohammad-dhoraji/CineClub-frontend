import { apiClient } from "@/lib/api/client";
import type {
  CreditsDto,
  GenreDto,
  NormalizedMovieDto,
  NormalizedTvDto,
  VideoDto
} from "@/lib/api/contracts";
import { endpoints } from "@/lib/api/endpoints";
import type {
  DiscoverFilters,
  MediaType,
  SearchResultGroup,
  Title,
  TitleCreditPerson,
  TitleDetail,
  TitleKind
} from "@/shared/types";

function yearFromDate(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const year = new Date(value).getFullYear();
  return Number.isNaN(year) ? null : year;
}

function formatMovieRuntime(runtime: number | null) {
  if (!runtime) {
    return "Runtime unavailable";
  }

  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;

  if (!hours) {
    return `${minutes}m`;
  }

  return `${hours}h ${minutes}m`;
}

function formatTvRuntime(seasons: number, episodes: number) {
  if (!seasons && !episodes) {
    return "Series details unavailable";
  }

  return `${seasons} season${seasons === 1 ? "" : "s"} · ${episodes} episodes`;
}

function mapCastCredits(credits: CreditsDto): TitleCreditPerson[] {
  return credits.cast.slice(0, 8).map((member) => ({
    id: member.id,
    name: member.name,
    role: member.character,
    profileUrl: member.profileUrl
  }));
}

function mapCrewCredits(credits: CreditsDto): TitleCreditPerson[] {
  return credits.crew.slice(0, 5).map((member) => ({
    id: member.id,
    name: member.name,
    role: member.job,
    profileUrl: member.profileUrl
  }));
}

function toTitleFromMovie(movie: NormalizedMovieDto): Title {
  return {
    id: String(movie.id),
    tmdbId: movie.id,
    kind: "movie",
    title: movie.title,
    year: yearFromDate(movie.releaseDate),
    overview: movie.overview,
    posterUrl: movie.posterUrl,
    backdropUrl: movie.backdropUrl,
    genres: movie.genres,
    rating: {
      community: movie.rating,
      votes: movie.voteCount
    },
    metaLine: [yearFromDate(movie.releaseDate), ...movie.genres.slice(0, 2)].filter(Boolean).join(" · "),
    releaseDate: movie.releaseDate,
    runtimeLabel: formatMovieRuntime(movie.runtime)
  };
}

function toTitleFromTv(show: NormalizedTvDto): Title {
  return {
    id: String(show.id),
    tmdbId: show.id,
    kind: "tv",
    title: show.title,
    year: yearFromDate(show.firstAirDate),
    overview: show.overview,
    posterUrl: show.posterUrl,
    backdropUrl: show.backdropUrl,
    genres: show.genres,
    rating: {
      community: show.rating,
      votes: show.voteCount
    },
    metaLine: [yearFromDate(show.firstAirDate), ...show.genres.slice(0, 2)].filter(Boolean).join(" · "),
    releaseDate: show.firstAirDate,
    runtimeLabel: formatTvRuntime(show.numberOfSeasons, show.numberOfEpisodes)
  };
}

function filterTitles(titles: Title[], filters: DiscoverFilters) {
  const normalizedQuery = filters.query?.trim().toLowerCase() ?? "";

  return titles.filter((title) => {
    const matchesQuery =
      normalizedQuery.length === 0 ||
      [title.title, title.overview, title.genres.join(" ")].join(" ").toLowerCase().includes(normalizedQuery);

    const matchesGenre = filters.genre === "All genres" || title.genres.includes(filters.genre);
    const matchesType = filters.type === "all" || title.kind === filters.type;
    const matchesYear = filters.year === "Any year" || String(title.year ?? "") === filters.year;

    return matchesQuery && matchesGenre && matchesType && matchesYear;
  });
}

async function getMovieList(path: string, signal?: AbortSignal) {
  const response = await apiClient.get<NormalizedMovieDto[]>(path, {
    params: { page: 1 },
    signal
  });

  return response.data.map(toTitleFromMovie);
}

async function getTvList(path: string, signal?: AbortSignal) {
  const response = await apiClient.get<NormalizedTvDto[]>(path, {
    params: { page: 1 },
    signal
  });

  return response.data.map(toTitleFromTv);
}

export const moviesService = {
  async getTrending(signal?: AbortSignal) {
    const [movies, shows] = await Promise.all([
      getMovieList(endpoints.movies.trending, signal),
      getTvList(endpoints.tv.trending, signal)
    ]);

    return [...movies, ...shows]
      .sort((left, right) => right.rating.community - left.rating.community)
      .slice(0, 8);
  },

  async discoverTitles(filters: DiscoverFilters, signal?: AbortSignal) {
    const hasQuery = Boolean(filters.query?.trim());
    const [movies, shows] = hasQuery
      ? await Promise.all([
          apiClient
            .get<NormalizedMovieDto[]>(endpoints.movies.search, {
              params: { query: filters.query?.trim(), page: 1 },
              signal
            })
            .then((response) => response.data.map(toTitleFromMovie)),
          apiClient
            .get<NormalizedTvDto[]>(endpoints.tv.search, {
              params: { query: filters.query?.trim(), page: 1 },
              signal
            })
            .then((response) => response.data.map(toTitleFromTv))
        ])
      : await Promise.all([
          getMovieList(endpoints.movies.popular, signal),
          getTvList(endpoints.tv.popular, signal)
        ]);

    return filterTitles([...movies, ...shows], filters);
  },

  async searchTitles(query: string, signal?: AbortSignal): Promise<SearchResultGroup[]> {
    const normalized = query.trim();

    if (!normalized) {
      return [];
    }

    const [movieResponse, tvResponse] = await Promise.all([
      apiClient.get<NormalizedMovieDto[]>(endpoints.movies.search, {
        params: { query: normalized, page: 1 },
        signal
      }),
      apiClient.get<NormalizedTvDto[]>(endpoints.tv.search, {
        params: { query: normalized, page: 1 },
        signal
      })
    ]);

    const movies = movieResponse.data.map(toTitleFromMovie);
    const shows = tvResponse.data.map(toTitleFromTv);
    const topResults = [...movies, ...shows]
      .sort((left, right) => right.rating.community - left.rating.community)
      .slice(0, 6);

    return [
      { label: "Top results", items: topResults },
      { label: "Series", items: shows.slice(0, 4) },
      { label: "Movies", items: movies.slice(0, 4) }
    ].filter((group) => group.items.length > 0);
  },

  async getGenreOptions(signal?: AbortSignal) {
    const response = await apiClient.get<GenreDto[]>(endpoints.movies.genres, { signal });
    return ["All genres", ...response.data.map((genre) => genre.name)];
  },

  async getTitle(kind: TitleKind, id: string, signal?: AbortSignal) {
    if (kind === "movie") {
      const response = await apiClient.get<NormalizedMovieDto>(endpoints.movies.details(id), { signal });
      return toTitleFromMovie(response.data);
    }

    const response = await apiClient.get<NormalizedTvDto>(endpoints.tv.details(id), { signal });
    return toTitleFromTv(response.data);
  },

  async getTitleDetail(kind: TitleKind, id: string, signal?: AbortSignal): Promise<TitleDetail> {
    if (kind === "movie") {
      const [details, credits, videos] = await Promise.all([
        apiClient.get<NormalizedMovieDto>(endpoints.movies.details(id), { signal }),
        apiClient.get<CreditsDto>(endpoints.movies.cast(id), { signal }),
        apiClient.get<VideoDto[]>(endpoints.movies.videos(id), { signal })
      ]);

      const title = toTitleFromMovie(details.data);

      return {
        ...title,
        tagline: details.data.tagline,
        credits: {
          cast: mapCastCredits(credits.data),
          crew: mapCrewCredits(credits.data)
        },
        videos: videos.data,
        secondaryFacts: [
          title.runtimeLabel,
          title.genres.slice(0, 3).join(" · "),
          title.releaseDate ? new Date(title.releaseDate).toLocaleDateString("en-US") : "Release date unavailable"
        ].filter(Boolean)
      };
    }

    const [details, credits] = await Promise.all([
      apiClient.get<NormalizedTvDto>(endpoints.tv.details(id), { signal }),
      apiClient.get<CreditsDto>(endpoints.tv.cast(id), { signal })
    ]);

    const title = toTitleFromTv(details.data);

    return {
      ...title,
      tagline: null,
      credits: {
        cast: mapCastCredits(credits.data),
        crew: mapCrewCredits(credits.data)
      },
      videos: [],
      secondaryFacts: [
        title.runtimeLabel,
        title.genres.slice(0, 3).join(" · "),
        title.releaseDate ? new Date(title.releaseDate).toLocaleDateString("en-US") : "First air date unavailable"
      ].filter(Boolean)
    };
  },

  async getRelatedTitles(kind: TitleKind, id: string, signal?: AbortSignal) {
    if (kind === "movie") {
      const [recommendations, similar] = await Promise.all([
        apiClient.get<NormalizedMovieDto[]>(endpoints.movies.recommendations(id), {
          params: { page: 1 },
          signal
        }),
        apiClient.get<NormalizedMovieDto[]>(endpoints.movies.similar(id), {
          params: { page: 1 },
          signal
        })
      ]);

      const merged = [...recommendations.data, ...similar.data];
      const unique = Array.from(new Map(merged.map((title) => [title.id, title])).values());
      return unique.slice(0, 4).map(toTitleFromMovie);
    }

    const similar = await apiClient.get<NormalizedTvDto[]>(endpoints.tv.similar(id), {
      params: { page: 1 },
      signal
    });

    return similar.data.slice(0, 4).map(toTitleFromTv);
  },

  async resolveTitleRef(
    reference: { tmdbId: number; mediaType: MediaType },
    signal?: AbortSignal
  ): Promise<Title> {
    return this.getTitle(reference.mediaType === "MOVIE" ? "movie" : "tv", String(reference.tmdbId), signal);
  },

  async resolveTitleRefs(
    references: Array<{ tmdbId: number; mediaType: MediaType }>,
    signal?: AbortSignal
  ) {
    const unique = Array.from(
      new Map(references.map((reference) => [`${reference.mediaType}:${reference.tmdbId}`, reference])).values()
    );

    const titles = await Promise.all(
      unique.map((reference) => this.resolveTitleRef(reference, signal).catch(() => null))
    );

    return titles.filter((title): title is Title => Boolean(title));
  }
};
