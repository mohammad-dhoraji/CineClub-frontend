import Link from "next/link";

import { PosterBlock } from "@/shared/components/poster-block";
import { formatCompactNumber } from "@/shared/lib/utils";
import type { Collection } from "@/shared/types";

type CollectionCardProps = {
  collection: Collection;
};

export function CollectionCard({ collection }: CollectionCardProps) {
  return (
    <Link href={`/collections/${collection.id}`} className="group block space-y-3 rounded-[22px]">
      <PosterBlock
        aspect="backdrop"
        title={collection.title}
        subtitle={`${collection.itemCount} titles`}
        badge={collection.visibility}
      />
      <div className="space-y-2">
        <p className="text-[1rem] font-medium text-onSurface transition-colors duration-200 group-hover:text-white">
          {collection.title}
        </p>
        <p className="line-clamp-2 text-[14px] leading-6 text-onSurfaceVariant">
          {collection.description}
        </p>
        <div className="flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.18em] text-onSurfaceVariant">
          <span>{collection.visibility}</span>
          <span>{formatCompactNumber(collection.likes)} likes</span>
        </div>
      </div>
    </Link>
  );
}
