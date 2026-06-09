"use client";

import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, Eye } from "lucide-react";

import { libraryService } from "@/features/watchlist/services/library-service";
import { Button } from "@/shared/components/button";
import { queryKeys } from "@/shared/constants/query-keys";
import { cn } from "@/shared/lib/utils";
import type { LibraryStatusState, Title } from "@/shared/types";
import { useAuthStore } from "@/stores/auth-store";
import { useToastStore } from "@/stores/toast-store";

type StatusSelectorProps = {
  title: Title;
};

function getNextStatusFromWatchlistToggle(state: LibraryStatusState): LibraryStatusState {
  const hasWatchlistItem = Boolean(state.watchlistItemId);

  if (hasWatchlistItem) {
    return {
      ...state,
      watchlistItemId: null,
      status: state.watchedId ? "watched" : "none"
    };
  }

  return {
    ...state,
    watchlistItemId: `optimistic-watchlist-${state.watchlistId ?? "default"}`,
    status: state.watchedId ? "watched" : "wishlist"
  };
}

function getNextStatusFromWatchedToggle(state: LibraryStatusState): LibraryStatusState {
  const hasWatchedItem = Boolean(state.watchedId);

  if (hasWatchedItem) {
    return {
      ...state,
      watchedId: null,
      watchCount: 0,
      status: state.watchlistItemId ? "wishlist" : "none"
    };
  }

  return {
    ...state,
    watchedId: `optimistic-watched-${Date.now()}`,
    watchCount: Math.max(1, state.watchCount),
    status: "watched"
  };
}

export function StatusSelector({ title }: StatusSelectorProps) {
  const user = useAuthStore((state) => state.user);
  const authLoading = useAuthStore((state) => state.loading);
  const pushToast = useToastStore((state) => state.pushToast);
  const queryClient = useQueryClient();
  const mediaType = title.kind === "movie" ? "MOVIE" : "TV";
  const statusQueryKey = queryKeys.library.status(title.tmdbId, mediaType);

  const statusQuery = useQuery(
    queryOptions({
      queryKey: statusQueryKey,
      queryFn: ({ signal }) => libraryService.resolveLibraryStatus(title.tmdbId, title.kind, signal),
      enabled: !authLoading && Boolean(user)
    })
  );

  const readCurrentState = () =>
    queryClient.getQueryData<LibraryStatusState>(statusQueryKey) ?? statusQuery.data ?? null;

  const invalidateLibraryState = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.library.watchlists }),
      queryClient.invalidateQueries({ queryKey: queryKeys.library.watched }),
      queryClient.invalidateQueries({ queryKey: statusQueryKey })
    ]);

    if (user?.id) {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.users.current }),
        queryClient.invalidateQueries({ queryKey: queryKeys.users.profile(user.id) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.users.watched(user.id) })
      ]);
    }
  };

  const watchlistMutation = useMutation({
    mutationFn: async () => {
      const state = readCurrentState();

      if (!state?.watchlistId) {
        throw new Error("WATCHLIST_UNAVAILABLE");
      }

      if (state.watchlistItemId) {
        await libraryService.removeFromWatchlist(state.watchlistId, state.watchlistItemId);
        return false;
      }

      await libraryService.addToWatchlist(state.watchlistId, title.tmdbId, mediaType);
      return true;
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: statusQueryKey });
      const previousState = readCurrentState();

      if (previousState) {
        queryClient.setQueryData(statusQueryKey, getNextStatusFromWatchlistToggle(previousState));
      }

      return { previousState };
    },
    onError: (error, _variables, context) => {
      if (context?.previousState) {
        queryClient.setQueryData(statusQueryKey, context.previousState);
      }

      pushToast({
        title:
          error instanceof Error && error.message === "WATCHLIST_UNAVAILABLE"
            ? "Default watchlist unavailable"
            : "Watchlist update failed",
        description:
          error instanceof Error && error.message === "WATCHLIST_UNAVAILABLE"
            ? "Create or restore a default watchlist, then try again."
            : "The title could not be updated. Please try again.",
        variant: "error"
      });
    },
    onSuccess: (added) => {
      pushToast({
        title: added ? "Added to watchlist" : "Removed from watchlist",
        description: added ? "Saved for later." : "Removed from your saved titles.",
        variant: "success"
      });
    },
    onSettled: invalidateLibraryState
  });

  const watchedMutation = useMutation({
    mutationFn: async () => {
      const state = readCurrentState();

      if (state?.watchedId) {
        await libraryService.removeWatched(state.watchedId);
        return false;
      }

      await libraryService.markWatched(title.tmdbId, mediaType);
      return true;
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: statusQueryKey });
      const previousState = readCurrentState();

      if (previousState) {
        queryClient.setQueryData(statusQueryKey, getNextStatusFromWatchedToggle(previousState));
      }

      return { previousState };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousState) {
        queryClient.setQueryData(statusQueryKey, context.previousState);
      }

      pushToast({
        title: "Watched status update failed",
        description: "The title could not be updated. Please try again.",
        variant: "error"
      });
    },
    onSuccess: (markedWatched) => {
      pushToast({
        title: markedWatched ? "Marked as watched" : "Removed from watched",
        description: markedWatched ? "Added to your watch history." : "Removed from your watch history.",
        variant: "success"
      });
    },
    onSettled: invalidateLibraryState
  });

  if (authLoading) {
    return (
      <div className="surface-card-subtle space-y-4 p-5">
        <p className="text-[15px] font-medium text-onSurface">Library state</p>
        <p className="text-sm text-onSurfaceVariant">Checking your session and saved title state.</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="surface-card-subtle space-y-4 p-5">
        <p className="text-[15px] font-medium text-onSurface">Library state</p>
        <p className="text-sm leading-6 text-onSurfaceVariant">
          Sign in to save titles to your watchlist, mark them as watched, and sync your profile.
        </p>
        <Button asChild size="sm">
          <a href="/auth/login">Sign in</a>
        </Button>
      </div>
    );
  }

  if (statusQuery.isError) {
    return (
      <div className="surface-card-subtle space-y-4 p-5">
        <p className="text-[15px] font-medium text-onSurface">Library state</p>
        <p className="text-sm leading-6 text-onSurfaceVariant">
          Your saved state could not be loaded. Refresh and try again.
        </p>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            void queryClient.invalidateQueries({ queryKey: statusQueryKey });
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  const state = statusQuery.data;

  return (
    <div className="surface-card-subtle space-y-5 p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[15px] font-medium text-onSurface">Library state</p>
          <p className="mt-1 text-sm text-onSurfaceVariant">Save wishlist and watched status.</p>
        </div>
        <span className="rounded-full border border-outline bg-surfaceContainer px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-onSurfaceVariant">
          {statusQuery.isPending ? "Syncing" : state?.status ?? "None"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => watchlistMutation.mutate()}
          disabled={statusQuery.isPending || watchlistMutation.isPending || watchedMutation.isPending}
          className={cn(
            "touch-target rounded-[18px] border px-4 py-4 text-left transition-[background-color,border-color,color] duration-200",
            state?.watchlistItemId
              ? "border-accent/30 bg-accentContainer text-onAccentContainer"
              : "border-outline bg-surfaceContainerLow text-onSurfaceVariant hover:text-onSurface"
          )}
        >
          <Bookmark className="mb-3 h-4 w-4" />
          <span className="block text-sm font-medium">Wishlist</span>
        </button>

        <button
          type="button"
          onClick={() => watchedMutation.mutate()}
          disabled={statusQuery.isPending || watchlistMutation.isPending || watchedMutation.isPending}
          className={cn(
            "touch-target rounded-[18px] border px-4 py-4 text-left transition-[background-color,border-color,color] duration-200",
            state?.watchedId
              ? "border-accent/30 bg-accentContainer text-onAccentContainer"
              : "border-outline bg-surfaceContainerLow text-onSurfaceVariant hover:text-onSurface"
          )}
        >
          <Eye className="mb-3 h-4 w-4" />
          <span className="block text-sm font-medium">Watched</span>
        </button>
      </div>

      <div className="space-y-3">
        <p className="text-sm text-onSurfaceVariant">
          Watch count: <span className="text-onSurface">{state?.watchCount ?? 0}</span>
        </p>
        <p className="text-xs leading-6 text-onSurfaceVariant">
          Keep your watchlist and watched state in sync across your profile and title pages.
        </p>
      </div>

      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() => {
          void queryClient.invalidateQueries({ queryKey: statusQueryKey });
        }}
      >
        Refresh state
      </Button>
    </div>
  );
}
