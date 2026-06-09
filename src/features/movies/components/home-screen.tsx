"use client";

import Link from "next/link";
import { queryOptions, useQuery } from "@tanstack/react-query";

import { listService } from "@/features/collections/services/list-service";
import { moviesService } from "@/features/movies/services/movie-service";
import { userService } from "@/features/profile/services/user-service";
import { reviewsService } from "@/features/reviews/services/review-service";
import { Button } from "@/shared/components/button";
import { CollectionCard } from "@/shared/components/collection-card";
import { EmptyState } from "@/shared/components/empty-state";
import { PageHero } from "@/shared/components/page-hero";
import { PosterCard } from "@/shared/components/poster-card";
import { ReviewCard } from "@/shared/components/review-card";
import { SectionHeading } from "@/shared/components/section-heading";
import { TitleGridSkeleton } from "@/shared/components/skeletons";
import { queryKeys } from "@/shared/constants/query-keys";

export function HomeScreen() {
  const trendingQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.titles.trending,
      queryFn: ({ signal }) => moviesService.getTrending(signal)
    })
  );
  const collectionsQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.collections.featured,
      queryFn: ({ signal }) => listService.getMyLists(signal),
      select: (collections) => collections.slice(0, 3)
    })
  );
  const reviewsQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.reviews.featured,
      queryFn: ({ signal }) => reviewsService.listReviews({ page: 1, limit: 3 }, signal),
      select: (response) => response.items
    })
  );
  const spotlightUserQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.users.current,
      queryFn: ({ signal }) => userService.getCurrentUser(signal)
    })
  );

  return (
    <div className="space-y-14">
        <PageHero
        eyebrow="Now Screening"
        title="Keep track of what you watch."
        description="Discover, rate, review, and save, so your movie journal stays beautifully organized."
        action={
          <Button asChild size="lg">
            <Link href="/discover">Discover</Link>
          </Button>
        }
      />

      <section className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="surface-card space-y-5 p-6 sm:p-8">
          <p className="eyebrow">Your personal film journal</p>
          <div className="space-y-3">
            <h2 className="font-display text-[1.75rem] font-semibold leading-tight text-onSurface sm:text-[2.25rem]">
              Everything you log, in one calm place.
            </h2>
            <p className="max-w-3xl text-[15px] leading-7 text-onSurfaceVariant sm:text-[16px]">
              Find what’s trending, browse curated lists, and keep your reviews close without the clutter.
            </p>
          </div>
        </div>

        {spotlightUserQuery.data ? (
          <div className="glass-card p-6 sm:p-7">
            <p className="eyebrow">Spotlight member</p>
            <h3 className="mt-4 font-display text-[1.75rem] font-semibold text-onSurface">
              {spotlightUserQuery.data.displayName}
            </h3>
            <p className="mt-3 text-[15px] leading-7 text-onSurfaceVariant">
              {spotlightUserQuery.data.bio}
            </p>
            <div className="panel-divider mt-6 pt-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="surface-card-subtle p-4">
                  <p className="font-display text-[1.5rem] font-semibold text-onSurface">
                    {spotlightUserQuery.data.stats.watched}
                  </p>
                  <p className="mt-1 text-sm text-onSurfaceVariant">Watched</p>
                </div>
                <div className="surface-card-subtle p-4">
                  <p className="font-display text-[1.5rem] font-semibold text-onSurface">
                    {spotlightUserQuery.data.stats.lists}
                  </p>
                  <p className="mt-1 text-sm text-onSurfaceVariant">Lists</p>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <section className="space-y-5">
        <SectionHeading
          title="Trending this week"
          caption="A curated mix of movies and series to explore."
        />
        {trendingQuery.isLoading ? (
          <TitleGridSkeleton />
        ) : trendingQuery.isError ? (
          <EmptyState
            eyebrow="Trending unavailable"
            title="We couldn’t load trending titles right now."
            description="Please try again in a moment."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
            {trendingQuery.data?.map((title) => <PosterCard key={title.id} title={title} />)}
          </div>
        )}
      </section>

      <section className="space-y-5">
        <SectionHeading
          title="Featured collections"
          caption="Curated lists from the authenticated member workspace."
        />
        {collectionsQuery.isError ? (
          <EmptyState
            eyebrow="Lists unavailable"
            title="We couldn’t load your collections right now."
            description="Please try again shortly."
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-3">
            {collectionsQuery.data?.map((collection) => (
              <CollectionCard key={collection.id} collection={collection} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-5">
        <SectionHeading
          title="Recent reviews"
          caption="Latest writing pulled directly from the persisted review feed."
        />
        {reviewsQuery.isError ? (
          <EmptyState
            eyebrow="Reviews unavailable"
            title="We couldn’t load recent reviews right now."
            description="Please try again in a moment."
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-3">
            {reviewsQuery.data?.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        )}
      </section>

      {!trendingQuery.data?.length ? (
        <EmptyState
          eyebrow="Nothing new"
          title="No trending titles right now."
          description="Check back later—new picks update regularly."
        />
      ) : null}
    </div>
  );
}
