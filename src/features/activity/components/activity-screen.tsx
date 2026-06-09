"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import { activityService } from "@/features/activity/services/activity-service";
import { EmptyState } from "@/shared/components/empty-state";
import { PageHero } from "@/shared/components/page-hero";
import { FeedSkeleton } from "@/shared/components/skeletons";
import { queryKeys } from "@/shared/constants/query-keys";

export function ActivityScreen() {
  const activityQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.activity.feed,
      queryFn: ({ signal }) => activityService.getFeed(signal)
    })
  );

  return (
    <div className="space-y-8">
      <PageHero
        eyebrow="Activity"
        title="A clean feed of logging, list updates, and review activity."
        description="The feed reflects live review and diary activity from followed users."
      />
      {activityQuery.isPending ? (
        <FeedSkeleton />
      ) : activityQuery.isError ? (
        <EmptyState
          eyebrow="Feed unavailable"
          title="The social feed could not be loaded."
          description="Make sure the backend is running and the current user follows at least one account."
        />
      ) : !activityQuery.data?.length ? (
        <EmptyState
          eyebrow="No activity"
          title="Your feed is empty."
          description="The current user is not following anyone with recent review or diary activity."
        />
      ) : (
        <div className="space-y-4">
          {activityQuery.data.map((item) => (
            <article key={item.id} className="surface-card p-5 sm:p-6">
              <p className="eyebrow">
                {new Date(item.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric"
                })}
              </p>
              <h2 className="mt-3 font-display text-[1.375rem] font-semibold text-onSurface">
                {item.type === "REVIEW" ? "Published a review" : "Logged a diary entry"}
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-onSurfaceVariant">
                {item.user.displayName} {item.type === "REVIEW" ? "wrote" : "logged"}: {item.text}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
