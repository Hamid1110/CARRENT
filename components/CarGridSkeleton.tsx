interface CarGridSkeletonProps {
  count?: number;
}

/** Grey placeholder cards shown while a page is loading. */
export default function CarGridSkeleton({ count = 6 }: CarGridSkeletonProps) {
  return (
    <div aria-busy="true" aria-label="Loading cars">
      <div className="mb-5 flex gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-10 w-24 animate-pulse rounded-xl bg-cloud" />
        ))}
      </div>
      <div className="h-32 animate-pulse rounded-3xl bg-cloud" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="overflow-hidden rounded-3xl border border-ink/10 bg-white">
            <div className="aspect-[16/10] animate-pulse bg-cloud" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-2/3 animate-pulse rounded bg-cloud" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-cloud" />
              <div className="h-8 w-1/3 animate-pulse rounded bg-cloud" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
