import { ProfileScreen } from "@/features/profile/components/profile-screen";

export default async function UserProfilePage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProfileScreen userId={id} />;
}

