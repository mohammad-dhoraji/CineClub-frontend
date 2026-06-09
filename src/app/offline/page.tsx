import Link from "next/link";

import { Button } from "@/shared/components/button";
import { EmptyState } from "@/shared/components/empty-state";

export default function OfflinePage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
        <EmptyState
        eyebrow="Offline"
        title="This page needs an internet connection."
        description="You can still browse what’s already saved. When you’re back online, your latest pages will be ready."
        action={
          <Button asChild>
            <Link href="/">Go to saved home</Link>
          </Button>
        }
      />
    </div>
  );
}
