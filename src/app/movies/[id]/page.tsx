import { TitleDetailScreen } from "@/features/movies/components/title-detail-screen";

export default async function MovieDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TitleDetailScreen kind="movie" id={id} />;
}

