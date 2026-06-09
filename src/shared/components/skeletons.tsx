export function PosterCardSkeleton() {
  return (
    <div className="animate-pulse space-y-3">
      <div className="aspect-[3/4] rounded-[18px] bg-surfaceContainerHigh" />
      <div className="h-4 w-2/3 rounded-full bg-surfaceContainerHigh" />
      <div className="h-3 w-1/2 rounded-full bg-surfaceContainerHigh" />
    </div>
  );
}

export function TitleGridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
      {Array.from({ length: 10 }).map((_, index) => (
        <PosterCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function FeedSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="surface-card animate-pulse p-5">
          <div className="mb-3 h-4 w-1/3 rounded-full bg-surfaceContainerHighest" />
          <div className="mb-2 h-5 w-2/3 rounded-full bg-surfaceContainerHighest" />
          <div className="h-4 w-full rounded-full bg-surfaceContainerHighest" />
        </div>
      ))}
    </div>
  );
}

export function WatchedLibrarySkeleton() {
  return (
    <div className="space-y-6">
      <div className="surface-card-subtle animate-pulse overflow-hidden rounded-[28px] border border-outline/70">
        <div className="aspect-[16/8] bg-surfaceContainerHigh" />
        <div className="space-y-3 p-6">
          <div className="h-4 w-28 rounded-full bg-surfaceContainerHigh" />
          <div className="h-8 w-2/5 rounded-full bg-surfaceContainerHigh" />
          <div className="h-4 w-full rounded-full bg-surfaceContainerHigh" />
          <div className="h-4 w-3/4 rounded-full bg-surfaceContainerHigh" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <PosterCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <div className="h-4 w-24 rounded-full bg-surfaceContainerHigh" />
        <div className="h-10 w-72 rounded-full bg-surfaceContainerHigh" />
        <div className="h-4 w-full max-w-2xl rounded-full bg-surfaceContainerHigh" />
      </div>
      <TitleGridSkeleton />
    </div>
  );
}
