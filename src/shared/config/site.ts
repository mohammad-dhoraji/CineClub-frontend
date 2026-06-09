import { env } from "@/config/env";

export const siteConfig = {
  name: "CineClub",
  shortName: "CineClub",
  url: env.NEXT_PUBLIC_SITE_URL,
  description:
    "A premium movie and TV tracking platform for watchlists, reviews, collections, and discovery."
} as const;
