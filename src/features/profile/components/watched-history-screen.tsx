"use client";

import { WatchedLibraryExplorer } from "@/features/profile/components/watched-library-explorer";
import { useAuthStore } from "@/stores/auth-store";

type WatchedHistoryScreenProps = {
  userId: string;
};

export function WatchedHistoryScreen({ userId }: WatchedHistoryScreenProps) {
  const user = useAuthStore((state) => state.user);
  const isOwner = user?.id === userId;

  return (
    <div id="top" className="space-y-8">
      <WatchedLibraryExplorer
        userId={userId}
        title="Watched History"
        description="Browse the full watched library with search, filters, recent dates, and progressive loading."
        allowRemove={isOwner}
      />
    </div>
  );
}
