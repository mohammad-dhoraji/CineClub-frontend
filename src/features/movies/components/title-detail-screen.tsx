"use client";

import { Clock3, Film, Play, Star, Tv2, UserRound } from "lucide-react";
import Image from "next/image";

import { useTitleDetails } from "@/features/movies/hooks/use-title-details";
import { ReviewForm } from "@/features/reviews/forms/review-form";
import { Button } from "@/shared/components/button";
import { EmptyState } from "@/shared/components/empty-state";
import { FavoriteButton } from "@/shared/components/favorite-button";
import { GenrePill } from "@/shared/components/genre-pill";
import { PosterBlock } from "@/shared/components/poster-block";
import { PosterCard } from "@/shared/components/poster-card";
import { RatingBadge } from "@/shared/components/rating-badge";
import { ReviewCard } from "@/shared/components/review-card";
import { SectionHeading } from "@/shared/components/section-heading";
import { StatusSelector } from "@/shared/components/status-selector";
import { FeedSkeleton, TitleGridSkeleton } from "@/shared/components/skeletons";
import type { TitleCreditPerson, TitleKind } from "@/shared/types";

type TitleDetailScreenProps = {
  kind: TitleKind;
  id: string;
};

type CreditCardProps = {
  person: TitleCreditPerson;
  label: string;
};

const factCardClass = "surface-card-subtle p-4";
const factIconClass = "mb-3 h-4 w-4 text-onSurfaceVariant";

function CreditCard({ person, label }: CreditCardProps) {
  return (
    <article className="surface-card-subtle flex items-center gap-4 p-4">
      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-outline bg-surfaceContainerHigh">
        {person.profileUrl ? (
          <Image
            src={person.profileUrl}
            alt={person.name}
            fill
            sizes="64px"
            className="object-cover"
          />
        ) : (
          <UserRound className="h-7 w-7 text-onSurfaceVariant" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0">
        <p className="truncate text-[15px] font-medium text-onSurface">{person.name}</p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-onSurfaceVariant">
          {label}
        </p>
        <p className="mt-1 line-clamp-2 text-sm text-onSurfaceVariant">
          {person.role || "Details unavailable"}
        </p>
      </div>
    </article>
  );
}

export function TitleDetailScreen({ kind, id }: TitleDetailScreenProps) {
  const { titleQuery, reviewsQuery, relatedTitlesQuery } = useTitleDetails(kind, id);

  if (titleQuery.isPending) {
    return <TitleGridSkeleton />;
  }

  if (titleQuery.isError) {
    return (
      <EmptyState
        eyebrow="Something went wrong"
        title="We couldn’t load this title."
        description="Please try again in a moment."
      />
    );
  }

  if (!titleQuery.data) {
    return (
      <EmptyState
        eyebrow="Not found"
        title="This title isn’t available."
        description="It may have been removed or the link may be incorrect."
      />
    );
  }

  const title = titleQuery.data;
  const hasCredits = title.credits.cast.length > 0 || title.credits.crew.length > 0;
  const hasVideos = title.videos.length > 0;

  return (
    <div className="space-y-10">
      <section className="grid gap-6 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <PosterBlock
          aspect="cinematic"
          title={title.title}
          subtitle={title.tagline ?? title.metaLine}
          imageUrl={title.posterUrl}
          badge={title.kind === "movie" ? "Movie" : "Series"}
          showOverlay={false}
          className="mx-auto w-full max-w-[22rem]"
        />

        <div className="space-y-6">
          <div className="space-y-3">
            <p className="eyebrow">{title.kind === "movie" ? "Movie" : "Series"}</p>

            <h1 className="font-display text-[2.25rem] font-semibold leading-[1.02] text-onSurface sm:text-[3.25rem]">
              {title.title}
            </h1>

            {title.metaLine ? (
              <p className="text-sm uppercase tracking-[0.2em] text-onSurfaceVariant">
                {title.metaLine}
              </p>
            ) : null}

            {title.tagline ? (
              <p className="text-[16px] italic text-onSurfaceVariant sm:text-[17px]">
                {title.tagline}
              </p>
            ) : null}

            <p className="max-w-3xl text-[15px] leading-7 text-onSurfaceVariant sm:text-[17px]">
              {title.overview}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {title.genres.map((genre) => (
              <GenrePill key={genre} label={genre} active />
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <RatingBadge label="Community rating" value={title.rating.community} />
            <RatingBadge label="Votes" value={Math.min(title.rating.votes / 100, 10)} />
            <RatingBadge label="Format" value={title.kind === "movie" ? 10 : 9} />
          </div>

          <div className="flex flex-wrap gap-3">
            <FavoriteButton title={title} size="md" showLabel />

            {hasVideos ? (
              <Button asChild>
                <a href={title.videos[0].url} target="_blank" rel="noreferrer">
                  <Play className="mr-2 h-4 w-4" />
                  Watch trailer
                </a>
              </Button>
            ) : null}

            {hasCredits ? (
              <Button asChild variant="secondary">
                <a href="#credits">
                  <Star className="mr-2 h-4 w-4" />
                  Cast & crew
                </a>
              </Button>
            ) : null}

            <Button asChild variant="secondary">
              <a href="#reviews">Read reviews</a>
            </Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className={factCardClass}>
              <Clock3 className={factIconClass} />
              <p className="text-sm font-medium text-onSurface">{title.runtimeLabel}</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-onSurfaceVariant">
                Runtime
              </p>
            </div>

            <div className={factCardClass}>
              <Film className={factIconClass} />
              <p className="text-sm font-medium text-onSurface">
                {title.secondaryFacts[1] ?? "Not available"}
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-onSurfaceVariant">
                Genre
              </p>
            </div>

            <div className={factCardClass}>
              <Tv2 className={factIconClass} />
              <p className="text-sm font-medium text-onSurface">
                {title.secondaryFacts[2] ?? "Not available"}
              </p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-onSurfaceVariant">
                Release
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.72fr_1.28fr]">
        <StatusSelector title={title} />
        <ReviewForm title={title} />
      </section>

      {hasCredits ? (
        <section id="credits" className="space-y-5">
          <SectionHeading
            title="Cast & crew"
            caption="The people behind this title"
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="surface-card p-5 sm:p-6">
              <SectionHeading title="Cast" caption="Featured cast" />

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {title.credits.cast.map((member) => (
                  <CreditCard key={`cast-${member.id}`} person={member} label="Character" />
                ))}
              </div>
            </div>

            <div className="surface-card p-5 sm:p-6">
              <SectionHeading title="Crew" caption="Creative team" />

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {title.credits.crew.map((member) => (
                  <CreditCard key={`crew-${member.id}-${member.role}`} person={member} label="Role" />
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section id="reviews" className="space-y-5">
        <SectionHeading
          title="Reviews"
          caption="See what others thought"
        />

        {reviewsQuery.isPending ? (
          <FeedSkeleton />
        ) : reviewsQuery.isError ? (
          <EmptyState
            eyebrow="Reviews unavailable"
            title="We couldn’t load reviews right now."
            description="Please try again shortly."
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {reviewsQuery.data?.map((review) => (
              <ReviewCard key={review.id} review={review} title={title} />
            ))}
          </div>
        )}
      </section>

      {hasVideos ? (
        <section className="space-y-5">
          <SectionHeading
            title="Trailers"
            caption="Watch official trailers"
          />

          <div className="grid gap-4 lg:grid-cols-2">
            {title.videos.slice(0, 2).map((video) => (
              <a
                key={video.id}
                href={video.url}
                target="_blank"
                rel="noreferrer"
                className="surface-card block p-5 transition-[background-color,border-color] duration-200 hover:bg-surfaceContainerHigh"
              >
                <p className="eyebrow">{video.type}</p>
                <p className="mt-3 font-display text-[1.25rem] font-semibold text-onSurface">
                  {video.name}
                </p>
              </a>
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-5">
        <SectionHeading
          title="More like this"
          caption="Discover similar titles"
        />

        {relatedTitlesQuery.isPending ? (
          <TitleGridSkeleton />
        ) : relatedTitlesQuery.isError ? (
          <EmptyState
            eyebrow="Recommendations unavailable"
            title="We couldn’t load recommendations."
            description="Please try again in a moment."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
            {relatedTitlesQuery.data?.map((relatedTitle) => (
              <PosterCard key={relatedTitle.id} title={relatedTitle} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
