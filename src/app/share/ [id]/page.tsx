import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { userService } from "@/features/profile/services/user-service";
import { ShareScreen } from "@/features/profile/components/share-screen";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const user = await userService.getUserProfile(id);
    const title = `${user.displayName}'s CineClub Top 5`;
    const description = user.bio
      ? `"${user.bio}" — Check out my 5 favorite films of all time on CineClub.`
      : `Check out ${user.displayName}'s 5 favorite films of all time on CineClub.`;

    const imageUrl = user.avatarUrl || "/icons/icon-512.svg";

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: "profile",
        username: user.username,
        images: [
          {
            url: imageUrl,
            width: 512,
            height: 512,
            alt: `${user.displayName}'s Profile Picture`,
          },
        ],
      },
      twitter: {
        card: "summary",
        title,
        description,
        images: [imageUrl],
      },
    };
  } catch (error) {
    return {
      title: "CineClub Top 5",
      description: "Explore member's favorite movie curations.",
    };
  }
}

export default async function SharePage({ params }: Props) {
  const { id } = await params;

  let user;
  let picks;

  try {
    user = await userService.getUserProfile(id);
    picks = await userService.getTopPicks(id);
  } catch (error) {
    notFound();
  }

  if (!user) {
    notFound();
  }

  return <ShareScreen user={user} picks={picks} />;
}
