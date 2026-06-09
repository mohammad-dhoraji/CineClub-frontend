import type { Title } from "@/shared/types";

export function getTitleHref(title: Title) {
  return title.kind === "movie" ? `/movies/${title.id}` : `/tv/${title.id}`;
}

export function findRelatedTitles(titles: Title[], target: Title) {
  return titles
    .filter((item) => item.id !== target.id && item.genres.some((genre) => target.genres.includes(genre)))
    .slice(0, 4);
}

