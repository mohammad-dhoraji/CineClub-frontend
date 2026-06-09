"use client";

import { motion } from "framer-motion";
import { Heart, Loader2 } from "lucide-react";
import type { MouseEvent } from "react";

import { useFavoriteToggle } from "@/features/movies/hooks/use-favorite-titles";
import { cn } from "@/shared/lib/utils";
import type { Title } from "@/shared/types";

type FavoriteButtonProps = {
  title: Pick<Title, "tmdbId" | "kind" | "title">;
  className?: string;
  size?: "sm" | "md";
  showLabel?: boolean;
};

const sizeClasses = {
  sm: "h-9 min-w-9 px-2.5 text-[11px]",
  md: "h-11 min-w-11 px-3.5 text-[12px]"
} as const;

export function FavoriteButton({
  title,
  className,
  size = "sm",
  showLabel = false
}: FavoriteButtonProps) {
  const { isFavorited, isPending, isAuthLoading, toggleFavorite } = useFavoriteToggle(title);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isAuthLoading) {
      toggleFavorite();
    }
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={handleClick}
      aria-label={isFavorited ? `Remove ${title.title} from favorites` : `Add ${title.title} to favorites`}
      aria-pressed={isFavorited}
      disabled={isAuthLoading || isPending}
      className={cn(
        "touch-target inline-flex items-center justify-center gap-2 rounded-full border backdrop-blur-xl transition-all duration-200",
        "border-white/10 bg-black/32 text-white shadow-[0_12px_30px_rgba(0,0,0,0.28)] hover:border-white/20 hover:bg-black/46",
        isFavorited && "border-[#84d7a6]/28 bg-[#1d3d2b]/88 text-[#dff7e6]",
        isPending && "cursor-wait",
        sizeClasses[size],
        className
      )}
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Heart
          className={cn("h-4 w-4 transition-transform duration-200", isFavorited && "fill-current")}
          aria-hidden="true"
        />
      )}
      {showLabel ? <span className="font-medium uppercase tracking-[0.18em]">{isFavorited ? "Favorited" : "Favorite"}</span> : null}
    </motion.button>
  );
}
