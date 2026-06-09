"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import { userService } from "@/features/profile/services/user-service";
import { reviewsService } from "@/features/reviews/services/review-service";
import { EmptyState } from "@/shared/components/empty-state";
import { PageHero } from "@/shared/components/page-hero";
import { ReviewCard } from "@/shared/components/review-card";
import { FeedSkeleton } from "@/shared/components/skeletons";
import { queryKeys } from "@/shared/constants/query-keys";

export function ReviewsScreen() {
  const currentUserQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.users.current,
      queryFn: ({ signal }) => userService.getCurrentUser(signal)
    })
  );
  const reviewsQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.reviews.byUser(currentUserQuery.data?.id ?? "current"),
      queryFn: ({ signal }) =>
        currentUserQuery.data
          ? reviewsService.listReviews(
              {
                userId: currentUserQuery.data.id,
                page: 1,
                limit: 20
              },
              signal
            )
          : Promise.resolve({ items: [], meta: null }),
      enabled: Boolean(currentUserQuery.data?.id),
      select: (response) => response.items
    })
  );

  return (
    <div className="space-y-8">
      <PageHero
        eyebrow="Reviews"
        title="Your logged writing and ratings."
        description="A dedicated screen for authored reviews, loaded from the persisted review endpoint for the current member."
      />
      {currentUserQuery.isPending || reviewsQuery.isPending ? (
        <FeedSkeleton />
      ) : reviewsQuery.isError ? (
        <EmptyState
          eyebrow="Reviews unavailable"
          title="Your reviews could not be loaded."
          description="The backend review query failed for the current user."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {reviewsQuery.data?.map((review) => <ReviewCard key={review.id} review={review} />)}
        </div>
      )}
    </div>
  );
}
