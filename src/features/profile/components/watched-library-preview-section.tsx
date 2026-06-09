"use client";

import Link from "next/link";
import type { Route } from "next";

import { FeaturedWatchedCard } from "@/features/profile/components/watched-library-cards";
import { useWatchedLibrary } from "@/features/profile/hooks/use-watched-library";
import { Button } from "@/shared/components/button";
import { EmptyState } from "@/shared/components/empty-state";
import { SectionHeading } from "@/shared/components/section-heading";

type WatchedLibraryPreviewSectionProps = {
  userId: string;
  viewAllHref: Route;
};

export function WatchedLibraryPreviewSection({
  userId,
  viewAllHref
}: WatchedLibraryPreviewSectionProps) {
  const { watchedQuery, resolvedEntries, total } = useWatchedLibrary(userId, {
    pageSize: 1
  });

  if (watchedQuery.isPending) {
    return (
      <section className="space-y-4">
        <SectionHeading
          title="Watched"
          caption="A single recent watch from this member's history."
          action={
            <Button asChild size="sm" variant="secondary">
              <Link href={viewAllHref}>View all</Link>
            </Button>
          }
        />
        <div className="surface-card-subtle p-5 text-sm text-onSurfaceVariant">Loading watched history...</div>
      </section>
    );
  }

  if (watchedQuery.isError || !resolvedEntries.length) {
    return (
      <section className="space-y-4">
        <SectionHeading
          title="Watched"
          caption="A single recent watch from this member's history."
          action={
            <Button asChild size="sm" variant="secondary">
              <Link href={viewAllHref}>View all</Link>
            </Button>
          }
        />
        <EmptyState
          eyebrow="Nothing watched yet"
          title="No logged watches are available."
          description="Once this member starts marking titles as watched, their library will appear here."
        />
      </section>
    );
  }

  const featuredEntry = resolvedEntries[0];

  return (
    <section className="space-y-4">
      <SectionHeading
        title="Watched"
        caption={`A cleaner profile preview with the latest logged title. ${total} total logged.`}
        action={
          <Button asChild size="sm" variant="secondary">
            <Link href={viewAllHref}>View all</Link>
          </Button>
        }
      />
      <FeaturedWatchedCard entry={featuredEntry} />
    </section>
  );
}
