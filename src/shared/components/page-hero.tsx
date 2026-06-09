import type { ReactNode } from "react";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
};

export function PageHero({ eyebrow, title, description, action }: PageHeroProps) {
  return (
    <section className="space-y-5">
      <p className="eyebrow">{eyebrow}</p>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-4xl space-y-3">
          <h1 className="text-balance font-display text-[2.25rem] font-semibold leading-[1.04] text-onSurface sm:text-[3.25rem]">
            {title}
          </h1>
          <p className="max-w-2xl text-[15px] leading-7 text-onSurfaceVariant sm:text-[17px]">
            {description}
          </p>
        </div>
        {action ? <div className="shrink-0 lg:pb-1">{action}</div> : null}
      </div>
    </section>
  );
}
