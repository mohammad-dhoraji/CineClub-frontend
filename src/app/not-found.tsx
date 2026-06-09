import Link from "next/link";

import { Button } from "@/shared/components/button";
import { EmptyState } from "@/shared/components/empty-state";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <EmptyState
        eyebrow="Page not found"
        title="That page isn’t available."
        description="The link may be wrong, or the page may have moved. Please try again from the home screen."
        action={
          <Button asChild>
            <Link href="/">Return home</Link>
          </Button>
        }
      />
    </div>
  );
}
