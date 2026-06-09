"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";

import { listService } from "@/features/collections/services/list-service";
import { moviesService } from "@/features/movies/services/movie-service";
import { EmptyState } from "@/shared/components/empty-state";
import { GenrePill } from "@/shared/components/genre-pill";
import { PageHero } from "@/shared/components/page-hero";
import { PosterBlock } from "@/shared/components/poster-block";
import { PosterCard } from "@/shared/components/poster-card";
import { TitleGridSkeleton } from "@/shared/components/skeletons";
import { queryKeys } from "@/shared/constants/query-keys";

type CollectionDetailScreenProps = {
  collectionId: string;
};

export function CollectionDetailScreen({ collectionId }: CollectionDetailScreenProps) {
  const collectionQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.collections.detail(collectionId),
      queryFn: ({ signal }) => listService.getList(collectionId, signal)
    })
  );
  const itemsQuery = useQuery(
    queryOptions({
      queryKey: ["collections", collectionId, "titles"],
      queryFn: ({ signal }) =>
        collectionQuery.data?.items?.length
          ? moviesService.resolveTitleRefs(collectionQuery.data.items, signal)
          : Promise.resolve([]),
      enabled: Boolean(collectionQuery.data)
    })
  );

  if (collectionQuery.isPending) {
    return <TitleGridSkeleton />;
  }

  if (collectionQuery.isError) {
    return (
      <EmptyState
        eyebrow="Collection unavailable"
        title="The collection could not be loaded."
        description="The backend list endpoint returned an error or invalid response."
      />
    );
  }

  if (!collectionQuery.data) {
    return (
      <EmptyState
        eyebrow="Missing collection"
        title="This collection is unavailable."
        description="The backend returned no list for this identifier."
      />
    );
  }

  const collection = collectionQuery.data;

  return (
    <div className="space-y-8">
      <PageHero eyebrow="Collection" title={collection.title} description={collection.description} />
      <section className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
        <PosterBlock
          aspect="backdrop"
          title={collection.title}
          subtitle={`${collection.itemCount} title curation`}
          badge={collection.visibility}
        />
        <div className="surface-card space-y-5 p-6 sm:p-7">
          <div className="space-y-2">
            <p className="eyebrow">Curator note</p>
            <p className="text-[15px] leading-7 text-onSurfaceVariant">{collection.description}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              collection.visibility,
              collection.isRanked ? "ranked" : "editorial",
              `${collection.itemCount} items`
            ].map((tag) => (
              <GenrePill key={tag} label={tag} />
            ))}
          </div>
          <p className="text-sm text-onSurfaceVariant">
            Curated by {collection.curator?.displayName ?? "Unknown member"}
          </p>
        </div>
      </section>
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {itemsQuery.data?.map((title) => <PosterCard key={title.id} title={title} />)}
      </section>
    </div>
  );
}
