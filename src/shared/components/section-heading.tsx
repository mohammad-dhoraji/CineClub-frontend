import type { ReactNode } from "react";

type SectionHeadingProps = {
  title: string;
  caption: string;
  action?: ReactNode;
};

export function SectionHeading({ title, caption, action }: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        <h2 className="font-display text-[1.375rem] font-semibold text-onSurface sm:text-[1.875rem]">
          {title}
        </h2>
        <p className="max-w-2xl text-[15px] leading-6 text-onSurfaceVariant">{caption}</p>
      </div>
      {action}
    </div>
  );
}
