import { cn } from "@/shared/lib/utils";

type PosterBlockProps = {
  title: string;
  subtitle: string;
  badge?: string;
  imageUrl?: string | null;
  aspect?: "poster" | "backdrop" | "cinematic";
  showBadge?: boolean;
  showOverlay?: boolean;
  className?: string;
};

export function PosterBlock({
  title,
  subtitle,
  badge,
  imageUrl,
  aspect = "poster",
  showBadge = true,
  showOverlay = true,
  className
}: PosterBlockProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[18px] border border-outline bg-surfaceContainerHigh shadow-ambient",
        aspect === "poster"
          ? "aspect-[3/4]"
          : aspect === "cinematic"
            ? "aspect-[2/3]"
            : "aspect-[16/7]",
        className
      )}
    >
      {imageUrl ? (
        <>
          <div
            className={cn(
              "absolute inset-0 bg-cover bg-center",
              showBadge || showOverlay ? "opacity-55" : "opacity-100"
            )}
            style={{ backgroundImage: `url(${imageUrl})` }}
          />
          {showBadge || showOverlay ? <div className="absolute inset-0 bg-black/45" /> : null}
        </>
      ) : (
        <div className="absolute inset-0 bg-surfaceContainerHighest" />
      )}
      <div className="absolute inset-0 rounded-[18px] ring-1 ring-white/5" />
      {showBadge ? (
        <div className="absolute inset-x-4 top-4 flex justify-start">
          <span className="inline-flex rounded-full border border-white/8 bg-black/20 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.24em] text-white/78 backdrop-blur-sm">
            {badge ?? "CineClub"}
          </span>
        </div>
      ) : null}
      {showOverlay ? (
        <div className="absolute inset-x-4 bottom-4 rounded-[16px] border border-white/8 bg-black/18 p-4 backdrop-blur-md">
          <p className="max-w-[16ch] font-display text-[1.45rem] font-semibold leading-tight text-onSurface">
            {title}
          </p>
          <p className="mt-2 text-[11px] uppercase tracking-[0.22em] text-white/68">{subtitle}</p>
        </div>
      ) : null}
    </div>
  );
}
