import { WatchedHistoryScreen } from "@/features/profile/components/watched-history-screen";

export default async function UserWatchedHistoryPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <WatchedHistoryScreen userId={id} />;
}
