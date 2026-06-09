import type { Route } from "next";
import Link from "next/link";

import { FavoriteButton } from "@/shared/components/favorite-button";
import { GenrePill } from "@/shared/components/genre-pill";
import { PosterBlock } from "@/shared/components/poster-block";
import { cn, titleKindLabel } from "@/shared/lib/utils";
import type { Title } from "@/shared/types";

type PosterCardProps = {
  title: Title;
  compact?: boolean;
};

export function PosterCard({ title, compact = false }: PosterCardProps) {
  const href = (title.kind === "movie" ? `/movies/${title.id}` : `/tv/${title.id}`) as Route;
  const metaLine = title.metaLine || title.runtimeLabel;

  return (
    <article className="group space-y-3 rounded-[22px]">
      <div className="relative">
        <Link href={href} className="block rounded-[22px]">
          <PosterBlock
            title={title.title}
            subtitle={[title.year, titleKindLabel(title.kind)].filter(Boolean).join(" · ")}
            imageUrl={title.posterUrl}
            badge={title.kind === "movie" ? "Movie" : "Series"}
          />
        </Link>
        <div className="absolute right-3 top-3 z-10">
          <FavoriteButton title={title} />
        </div>
      </div>

      <Link href={href} className={cn("block space-y-2 rounded-[22px]", compact && "space-y-1")}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="line-clamp-2 text-[1rem] font-medium text-onSurface transition-colors duration-200 group-hover:text-white">
              {title.title}
            </p>
            <p className="line-clamp-1 text-[13px] text-onSurfaceVariant">{metaLine}</p>
          </div>
          <span className="shrink-0 rounded-full border border-outline bg-surfaceContainerLow px-2.5 py-1 text-[12px] font-medium text-onSurface">
            {title.rating.community.toFixed(1)}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {title.genres.slice(0, 2).map((genre) => (
            <GenrePill key={genre} label={genre} />
          ))}
        </div>
      </Link>
    </article>
  );
}
