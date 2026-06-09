import { redirect } from "next/navigation";
import type { Route } from "next";

export default function WatchedPage() {
  redirect("/profile/watched" as Route);
}
