"use client";

import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, GripVertical, Plus, Search, Share2, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { useSearchTitles } from "@/features/search/hooks/use-search-titles";
import { userService } from "@/features/profile/services/user-service";
import { ShareSheet } from "./share-sheet";
import { Button } from "@/shared/components/button";
import { EmptyState } from "@/shared/components/empty-state";
import { SearchInput } from "@/shared/components/search-input";
import { SectionHeading } from "@/shared/components/section-heading";
import { Sheet } from "@/shared/components/sheet";
import { queryKeys } from "@/shared/constants/query-keys";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { cn, titleKindLabel } from "@/shared/lib/utils";
import type { MediaType, Title, TopPick } from "@/shared/types";
import { useAuthStore } from "@/stores/auth-store";
import { useToastStore } from "@/stores/toast-store";

type EditableTopPick = {
  tmdbId: number;
  mediaType: MediaType;
  title: Title | null;
};

function toTitleHref(title: Title): Route {
  return (title.kind === "movie" ? `/movies/${title.id}` : `/tv/${title.id}`) as Route;
}

function normalizeDraft(picks: EditableTopPick[]) {
  return picks.slice(0, 5);
}

function reorderItems<T>(items: T[], fromIndex: number, toIndex: number) {
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

function toEditablePick(pick: TopPick): EditableTopPick {
  return {
    tmdbId: pick.tmdbId,
    mediaType: pick.mediaType,
    title: pick.title
  };
}

function isSamePick(left: EditableTopPick, right: EditableTopPick) {
  return left.tmdbId === right.tmdbId && left.mediaType === right.mediaType;
}

function TopPickDisplayCard({ pick, position }: { pick: TopPick; position: number }) {
  if (!pick.title) {
    return null;
  }

  return (
    <Link href={toTitleHref(pick.title)} className="group block">
      <article className="relative overflow-hidden rounded-[26px] border border-outline/70 bg-surfaceContainer shadow-ambient transition-transform duration-300 group-hover:-translate-y-1">
        <div className="absolute left-4 top-4 z-10 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-white backdrop-blur-md">
          #{position}
        </div>
        <div className="relative aspect-[4/5] overflow-hidden">
          {pick.title.posterUrl ? (
            <Image
              src={pick.title.posterUrl}
              alt={pick.title.title}
              fill
              sizes="(max-width: 640px) 46vw, (max-width: 1280px) 24vw, 18vw"
              className="object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
          <div className="absolute inset-x-4 bottom-4 space-y-2">
            <p className="line-clamp-2 font-display text-[1.25rem] font-semibold leading-tight text-white">
              {pick.title.title}
            </p>
            <p className="text-[11px] uppercase tracking-[0.2em] text-white/70">
              {[pick.title.year, titleKindLabel(pick.title.kind)].filter(Boolean).join(" / ")}
            </p>
          </div>
        </div>
      </article>
    </Link>
  );
}

type EditorProps = {
  open: boolean;
  onClose: () => void;
  initialPicks: TopPick[];
  userId: string;
};

function TopPicksEditorSheet({ open, onClose, initialPicks, userId }: EditorProps) {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((state) => state.pushToast);
  const [draft, setDraft] = useState<EditableTopPick[]>(() => initialPicks.map(toEditablePick));
  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebouncedValue(searchQuery, 250);
  const searchResultsQuery = useSearchTitles(debouncedSearchQuery);

  const searchResults = useMemo(() => {
    const seen = new Set<string>();

    return (searchResultsQuery.data ?? [])
      .flatMap((group) => group.items)
      .filter((title) => {
        const key = `${title.kind}:${title.tmdbId}`;

        if (seen.has(key)) {
          return false;
        }

        seen.add(key);
        return true;
      })
      .slice(0, 10);
  }, [searchResultsQuery.data]);

  const saveMutation = useMutation({
    mutationFn: async () =>
      userService.replaceTopPicks(
        draft.map((pick) => ({
          tmdbId: pick.tmdbId,
          mediaType: pick.mediaType
        }))
      ),
    onSuccess: async (savedPicks) => {
      queryClient.setQueryData(queryKeys.users.topPicks(userId), savedPicks);
      queryClient.setQueryData(queryKeys.users.meTopPicks, savedPicks);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.users.topPicks(userId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.users.meTopPicks })
      ]);
      pushToast({
        title: "Top 5 updated",
        description: "Your profile picks are now saved.",
        variant: "success"
      });
      onClose();
    },
    onError: () => {
      pushToast({
        title: "Top 5 save failed",
        description: "Your picks could not be saved. Please try again.",
        variant: "error"
      });
    }
  });

  const applyTitle = (selectedTitle: Title) => {
    const nextPick: EditableTopPick = {
      tmdbId: selectedTitle.tmdbId,
      mediaType: selectedTitle.kind === "movie" ? "MOVIE" : "TV",
      title: selectedTitle
    };

    if (draft.some((pick) => isSamePick(pick, nextPick))) {
      pushToast({
        title: "Duplicate title",
        description: "That movie or series is already in your Top 5.",
        variant: "error"
      });
      return;
    }

    if (activeSlot !== null && activeSlot < draft.length) {
      const next = [...draft];
      next[activeSlot] = nextPick;
      setDraft(normalizeDraft(next));
      return;
    }

    if (draft.length >= 5) {
      pushToast({
        title: "Select a slot to replace",
        description: "Your Top 5 is full. Choose a slot first, then replace it.",
        variant: "error"
      });
      return;
    }

    setDraft((current) => normalizeDraft([...current, nextPick]));
    setActiveSlot(null);
  };

  return (
    <Sheet open={open} onClose={onClose} title="Edit Top 5 Picks">
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-sm text-onSurfaceVariant">
            Build a ranked set of five all-time picks. Drag to reorder, replace any slot, and keep the list duplicate free.
          </p>
          <p className="text-[11px] uppercase tracking-[0.22em] text-onSurfaceVariant">{draft.length} / 5 picks</p>
        </div>

        <div className="grid gap-3">
          {Array.from({ length: 5 }, (_, index) => {
            const pick = draft[index] ?? null;
            const isActive = activeSlot === index;

            return (
              <div
                key={`slot-${index + 1}`}
                draggable={Boolean(pick)}
                onDragStart={() => setDraggedIndex(index)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => {
                  if (draggedIndex === null || draggedIndex === index || !pick) {
                    return;
                  }

                  setDraft((current) => reorderItems(current, draggedIndex, index));
                  setDraggedIndex(null);
                }}
                className={cn(
                  "flex items-center gap-3 rounded-[20px] border p-3 transition-colors duration-200",
                  isActive ? "border-accent/40 bg-accentContainer/40" : "border-outline bg-surfaceContainerLow"
                )}
              >
                <button
                  type="button"
                  onClick={() => setActiveSlot(index)}
                  className="flex flex-1 items-center gap-3 text-left"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] border border-outline bg-surfaceContainerHigh text-sm font-semibold text-onSurface">
                    #{index + 1}
                  </div>
                  {pick?.title ? (
                    <>
                      <div className="relative h-14 w-10 shrink-0 overflow-hidden rounded-[12px]">
                        {pick.title.posterUrl ? (
                          <Image
                            src={pick.title.posterUrl}
                            alt={pick.title.title}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-onSurface">{pick.title.title}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-onSurfaceVariant">
                          {[pick.title.year, titleKindLabel(pick.title.kind)].filter(Boolean).join(" / ")}
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-onSurface">Empty slot</p>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-onSurfaceVariant">
                        Pick a title from search results below
                      </p>
                    </div>
                  )}
                </button>

                {pick ? (
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="w-10 px-0"
                      onClick={() => index > 0 && setDraft((current) => reorderItems(current, index, index - 1))}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="w-10 px-0"
                      onClick={() => index < draft.length - 1 && setDraft((current) => reorderItems(current, index, index + 1))}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="w-10 px-0"
                      onClick={() => {
                        setDraft((current) => current.filter((_, currentIndex) => currentIndex !== index));
                        setActiveSlot(null);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <GripVertical className="h-4 w-4 text-onSurfaceVariant" />
                  </div>
                ) : (
                  <Plus className="h-4 w-4 text-onSurfaceVariant" />
                )}
              </div>
            );
          })}
        </div>

        <div className="space-y-3">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search movies or series to add"
            ariaLabel="Search titles for Top 5 picks"
          />

          {debouncedSearchQuery.trim().length === 0 ? (
            <div className="rounded-[20px] border border-outline bg-surfaceContainerLow p-4 text-sm text-onSurfaceVariant">
              Start typing to search for a title to add or replace.
            </div>
          ) : searchResultsQuery.isLoading ? (
            <div className="rounded-[20px] border border-outline bg-surfaceContainerLow p-4 text-sm text-onSurfaceVariant">
              Searching titles...
            </div>
          ) : searchResults.length ? (
            <div className="grid gap-2">
              {searchResults.map((result) => (
                <button
                  key={`${result.kind}-${result.tmdbId}`}
                  type="button"
                  onClick={() => applyTitle(result)}
                  className="flex items-center gap-3 rounded-[18px] border border-outline bg-surfaceContainerLow p-3 text-left transition-colors duration-200 hover:border-white/12 hover:bg-surfaceContainerHigh"
                >
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-[12px] bg-surfaceContainerHigh">
                    {result.posterUrl ? (
                      <Image src={result.posterUrl} alt={result.title} fill sizes="48px" className="object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-onSurface">{result.title}</p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-onSurfaceVariant">
                      {[result.year, titleKindLabel(result.kind)].filter(Boolean).join(" / ")}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-[20px] border border-outline bg-surfaceContainerLow p-4 text-sm text-onSurfaceVariant">
              No titles matched that search.
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setDraft(initialPicks.map(toEditablePick));
              setActiveSlot(null);
              setSearchQuery("");
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button type="button" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
            {saveMutation.isPending ? "Saving..." : "Save Top 5"}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}

type TopPicksSectionProps = {
  userId: string;
};

export function TopPicksSection({ userId }: TopPicksSectionProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const authUser = useAuthStore((state) => state.user);
  const isOwner = authUser?.id === userId;
  
  const userProfileQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.users.profile(userId),
      queryFn: ({ signal }) => userService.getUserProfile(userId, signal),
      enabled: !!userId
    })
  );
  
  const topPicksQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.users.topPicks(userId),
      queryFn: ({ signal }) => userService.getTopPicks(userId, signal)
    })
  );

  const picks = topPicksQuery.data ?? [];
  const username = userProfileQuery.data?.username ?? "user";

  return (
    <section className="space-y-5">
      <SectionHeading
        title="Top 5 Picks"
        caption="A ranked showcase of the all-time favorites this member wants front and center."
        action={
          <div className="flex items-center gap-2">
            {isOwner && (
              <Button type="button" variant="secondary" size="sm" onClick={() => setEditorOpen(true)}>
                <Search className="mr-2 h-4 w-4" />
                Edit Top 5
              </Button>
            )}
            <Button type="button" variant="secondary" size="sm" onClick={() => setShareOpen(true)}>
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
          </div>
        }
      />

      {topPicksQuery.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={`top-pick-skeleton-${index}`} className="surface-card-subtle aspect-[4/5] animate-pulse rounded-[24px]" />
          ))}
        </div>
      ) : topPicksQuery.isError ? (
        <EmptyState
          eyebrow="Top picks unavailable"
          title="This Top 5 section could not be loaded."
          description="The saved profile picks endpoint failed for this member."
        />
      ) : picks.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {picks.map((pick, index) => (
            <TopPickDisplayCard key={pick.id} pick={pick} position={index + 1} />
          ))}
        </div>
      ) : (
        <EmptyState
          eyebrow="No top picks yet"
          title={isOwner ? "Build your signature five." : "This member has not picked a Top 5 yet."}
          description={
            isOwner
              ? "Add a ranked set of standout movies or series and make your profile feel curated."
              : "Come back later to see which titles define this profile."
          }
        />
      )}

      {isOwner && editorOpen ? (
        <TopPicksEditorSheet
          open={editorOpen}
          onClose={() => setEditorOpen(false)}
          initialPicks={picks}
          userId={userId}
        />
      ) : null}

      <ShareSheet
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        userId={userId}
        username={username}
      />
    </section>
  );
}
