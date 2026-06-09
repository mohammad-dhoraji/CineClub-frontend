"use client";

import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";

import { userService } from "@/features/profile/services/user-service";
import { queryKeys } from "@/shared/constants/query-keys";
import type { MediaType, Title, TitleReference } from "@/shared/types";
import { useAuthStore } from "@/stores/auth-store";
import { useToastStore } from "@/stores/toast-store";

function toTitleReference(title: Pick<Title, "tmdbId" | "kind">): TitleReference {
  return {
    tmdbId: title.tmdbId,
    mediaType: title.kind === "movie" ? "MOVIE" : "TV"
  };
}

function toReferenceKey(reference: TitleReference) {
  return `${reference.mediaType}:${reference.tmdbId}`;
}

function withoutReference(references: TitleReference[], target: TitleReference) {
  const targetKey = toReferenceKey(target);
  return references.filter((reference) => toReferenceKey(reference) !== targetKey);
}

export function useFavoriteTitles() {
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const favoritesQuery = useQuery(
    queryOptions({
      queryKey: queryKeys.users.meFavorites,
      queryFn: ({ signal }) => userService.getMyFavoriteRefs(signal),
      enabled: !loading && Boolean(user)
    })
  );

  const favoriteSet = useMemo(
    () => new Set((favoritesQuery.data ?? []).map(toReferenceKey)),
    [favoritesQuery.data]
  );

  return {
    ...favoritesQuery,
    userId: user?.id ?? null,
    isAuthenticated: Boolean(user),
    isAuthLoading: loading,
    favoriteSet
  };
}

export function useFavoriteToggle(title: Pick<Title, "tmdbId" | "kind">) {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((state) => state.pushToast);
  const { userId, isAuthenticated, isAuthLoading, favoriteSet } = useFavoriteTitles();
  const reference = toTitleReference(title);
  const isFavorited = favoriteSet.has(toReferenceKey(reference));

  const mutation = useMutation({
    mutationFn: async () => {
      if (!isAuthenticated) {
        throw new Error("AUTH_REQUIRED");
      }

      if (isFavorited) {
        await userService.removeFavorite(reference.tmdbId, reference.mediaType);
        return false;
      }

      await userService.addFavorite(reference.tmdbId, reference.mediaType);
      return true;
    },
    onMutate: async () => {
      if (!isAuthenticated || !userId) {
        return { previousFavorites: undefined as TitleReference[] | undefined };
      }

      await Promise.all([
        queryClient.cancelQueries({ queryKey: queryKeys.users.meFavorites }),
        queryClient.cancelQueries({ queryKey: queryKeys.users.favorites(userId) })
      ]);

      const previousFavorites = queryClient.getQueryData<TitleReference[]>(queryKeys.users.meFavorites) ?? [];
      const nextFavorites = isFavorited
        ? withoutReference(previousFavorites, reference)
        : [reference, ...withoutReference(previousFavorites, reference)];

      queryClient.setQueryData(queryKeys.users.meFavorites, nextFavorites);
      queryClient.setQueryData(queryKeys.users.favorites(userId), nextFavorites);

      return { previousFavorites };
    },
    onError: (error, _variables, context) => {
      if (context?.previousFavorites && isAuthenticated && userId) {
        queryClient.setQueryData(queryKeys.users.meFavorites, context.previousFavorites);
        queryClient.setQueryData(queryKeys.users.favorites(userId), context.previousFavorites);
      }

      if (error instanceof Error && error.message === "AUTH_REQUIRED") {
        pushToast({
          title: "Sign in required",
          description: "Sign in to save favorite titles.",
          variant: "error"
        });
        return;
      }

      pushToast({
        title: "Favorite update failed",
        description: "The title could not be updated. Please try again.",
        variant: "error"
      });
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.users.meFavorites });

      if (userId) {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: queryKeys.users.favorites(userId) }),
          queryClient.invalidateQueries({ queryKey: queryKeys.users.favoriteTitles(userId) })
        ]);
      }
    }
  });

  return {
    isFavorited,
    isPending: mutation.isPending,
    isAuthLoading,
    isAuthenticated,
    toggleFavorite: () => mutation.mutate()
  };
}

export function titleKindToMediaType(kind: Title["kind"]): MediaType {
  return kind === "movie" ? "MOVIE" : "TV";
}
