import type { Route } from "next";
import Link from "next/link";

import { RatingBadge } from "@/shared/components/rating-badge";
import { formatCompactNumber } from "@/shared/lib/utils";
import type { Review, Title } from "@/shared/types";

type ReviewCardProps = {
  review: Review;
  title?: Title;
};

export function ReviewCard({ review, title }: ReviewCardProps) {
  const titleHref = title
    ? ((title.kind === "movie" ? `/movies/${title.id}` : `/tv/${title.id}`) as Route)
    : null;

  return (
    <article className="surface-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[13px] text-onSurfaceVariant">{review.user.displayName}</p>
          <h3 className="font-display text-[1.25rem] font-semibold text-onSurface">
            {review.headline}
          </h3>
        </div>
        <RatingBadge label="Personal" value={review.rating} />
      </div>
      {title && titleHref ? (
        <Link
          href={titleHref}
          className="mt-4 inline-flex text-sm text-accent transition-colors duration-200 hover:text-onAccentContainer"
        >
          {title.title}
        </Link>
      ) : null}
      <p className="mt-4 text-[15px] leading-7 text-onSurfaceVariant">{review.body}</p>
      <div className="mt-5 flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.18em] text-onSurfaceVariant">
        <span>
          {new Date(review.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric"
          })}
        </span>
        <span>
          {formatCompactNumber(review.likes)} likes Â· {review.commentsCount} comments
        </span>
      </div>
    </article>
  );
}
