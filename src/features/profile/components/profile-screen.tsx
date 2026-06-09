"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";
import type { Route } from "next";

import { moviesService } from "@/features/movies/services/movie-service";
import { TopPicksSection } from "@/features/profile/components/top-picks-section";
import { userService } from "@/features/profile/services/user-service";
import { WatchedLibraryPreviewSection } from "@/features/profile/components/watched-library-preview-section";
import { reviewsService } from "@/features/reviews/services/review-service";
import { EmptyState } from "@/shared/components/empty-state";
import { PageHero } from "@/shared/components/page-hero";
import { PosterCard } from "@/shared/components/poster-card";
import { ReviewCard } from "@/shared/components/review-card";
import { SectionHeading } from "@/shared/components/section-heading";
import { FeedSkeleton } from "@/shared/components/skeletons";
import { queryKeys } from "@/shared/constants/query-keys";
import { useAuthStore } from "@/stores/auth-store";

type ProfileScreenProps = {
  userId: string;
};

export function ProfileScreen({ userId }: ProfileScreenProps) {
  const authUser = useAuthStore((state) => state.user);
  const watchedHistoryHref = (
    authUser?.id === userId ? "/profile/watched" : `/users/${userId}/watched`
  ) as Route;
  const userQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.users.profile(userId),
      queryFn: ({ signal }) => userService.getUserProfile(userId, signal)
    })
  );
  const reviewsQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.reviews.byUser(userId),
      queryFn: ({ signal }) => reviewsService.listReviews({ userId, page: 1, limit: 6 }, signal),
      select: (response) => response.items
    })
  );
  const favoritesQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.users.favorites(userId),
      queryFn: ({ signal }) => userService.getFavoriteRefs(userId, signal)
    })
  );
  const favoriteTitlesQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.users.favoriteTitles(userId),
      queryFn: ({ signal }) =>
        favoritesQuery.data?.length
          ? moviesService.resolveTitleRefs(favoritesQuery.data, signal)
          : Promise.resolve([]),
      enabled: Boolean(favoritesQuery.data)
    })
  );

  if (userQuery.isPending) {
    return <FeedSkeleton />;
  }

  if (userQuery.isError) {
    return (
      <EmptyState
        eyebrow="Profile unavailable"
        title="The profile could not be loaded."
        description="The user or stats endpoint failed for this profile route."
      />
    );
  }

  if (!userQuery.data) {
    return (
      <EmptyState
        eyebrow="Unknown member"
        title="That profile does not exist."
        description="The backend returned no profile for this user identifier."
      />
    );
  }

  const user = userQuery.data;

  return (
    <div className="space-y-10">
      <PageHero
        eyebrow={`@${user.username}`}
        title={user.displayName}
        description={user.bio ?? "No bio added yet."}
      />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Watched", value: user.stats.watched },
          { label: "Reviews", value: user.stats.reviews },
          { label: "Lists", value: user.stats.lists },
          { label: "Followers", value: user.stats.followers }
        ].map((item) => (
          <div key={item.label} className="surface-card-subtle p-5">
            <p className="font-display text-[1.75rem] font-semibold text-onSurface">{item.value}</p>
            <p className="mt-2 text-[11px] uppercase tracking-[0.24em] text-onSurfaceVariant">
              {item.label}
            </p>
          </div>
        ))}
      </section>
      <WatchedLibraryPreviewSection userId={userId} viewAllHref={watchedHistoryHref} />
      <TopPicksSection userId={userId} />
      <section className="space-y-5">
        <SectionHeading
          title="Favorites"
          caption="Favorite titles exposed by the user favorites endpoint."
        />
        {favoriteTitlesQuery.isError ? (
          <EmptyState
            eyebrow="Favorites unavailable"
            title="Favorite titles could not be loaded."
            description="The favorites endpoint failed for this profile."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {favoriteTitlesQuery.data?.map((title) => (
              <PosterCard key={title.id} title={title} />
            ))}
          </div>
        )}
      </section>
      <section className="space-y-5">
        <SectionHeading
          title="Recent reviews"
          caption="Short-form member activity from the persisted reviews feature."
        />
        {reviewsQuery.isError ? (
          <EmptyState
            eyebrow="Reviews unavailable"
            title="Profile reviews could not be loaded."
            description="The reviews query for this profile failed."
          />
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {reviewsQuery.data?.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
