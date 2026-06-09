import type { ReactNode } from "react";

type EmptyStateProps = {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
};

export function EmptyState({ eyebrow, title, description, action }: EmptyStateProps) {
  return (
    <div className="surface-card-subtle flex max-w-2xl flex-col items-start gap-5 p-8 sm:p-10">
      <p className="eyebrow">{eyebrow}</p>
      <div className="space-y-2.5">
        <h1 className="font-display text-[1.875rem] font-semibold text-onSurface sm:text-[2.25rem]">
          {title}
        </h1>
        <p className="max-w-xl text-[15px] leading-7 text-onSurfaceVariant">{description}</p>
      </div>
      {action}
    </div>
  );
}
