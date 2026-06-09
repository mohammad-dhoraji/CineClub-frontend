import { Star } from "lucide-react";

import { formatRating } from "@/shared/lib/utils";

type RatingBadgeProps = {
  label: string;
  value: number;
};

export function RatingBadge({ label, value }: RatingBadgeProps) {
  return (
    <div className="rounded-[16px] border border-outline bg-surfaceContainerLow px-3.5 py-3">
      <div className="flex items-center gap-2">
        <Star className="h-4 w-4 fill-accent/35 text-accent" />
        <span className="text-sm font-medium text-onSurface">{formatRating(value)}</span>
      </div>
      <p className="mt-1.5 text-[11px] uppercase tracking-[0.22em] text-onSurfaceVariant">
        {label}
      </p>
    </div>
  );
}
