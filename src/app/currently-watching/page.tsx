import { LibraryScreen } from "@/features/watchlist/components/library-screen";

export default function CurrentlyWatchingPage() {
  return (
    <LibraryScreen
      status="watching"
      title="Currently watching"
      description="Titles you’re in the middle of right now."
    />
  );
}

