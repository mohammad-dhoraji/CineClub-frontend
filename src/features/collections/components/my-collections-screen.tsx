"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import { listService } from "@/features/collections/services/list-service";
import { CollectionCard } from "@/shared/components/collection-card";
import { EmptyState } from "@/shared/components/empty-state";
import { PageHero } from "@/shared/components/page-hero";
import { FeedSkeleton } from "@/shared/components/skeletons";
import { queryKeys } from "@/shared/constants/query-keys";

export function MyCollectionsScreen() {
  const collectionsQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.collections.mine,
      queryFn: ({ signal }) => listService.getMyLists(signal)
    })
  );

  return (
    <div className="space-y-8">
      <PageHero
        eyebrow="My collections"
        title="Custom lists, grouped like polished shelves."
        description="Collections are loaded from the custom list endpoints, keeping list metadata and title membership in a dedicated feature slice."
      />
      {collectionsQuery.isPending ? (
        <FeedSkeleton />
      ) : collectionsQuery.isError ? (
        <EmptyState
          eyebrow="Collections unavailable"
          title="Your lists could not be loaded."
          description="The backend list query failed for the current user."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {collectionsQuery.data?.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      )}
    </div>
  );
}
