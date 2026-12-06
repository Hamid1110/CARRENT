export default function AdminLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-36 pb-20 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading admin panel">
      <div className="h-12 w-72 animate-pulse rounded-xl bg-cloud" />
      <div className="mt-10 grid gap-6 lg:grid-cols-[230px_1fr]">
        <div className="h-80 animate-pulse rounded-3xl bg-cloud" />
        <div className="grid h-fit grid-cols-2 gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-cloud" />
          ))}
        </div>
      </div>
    </div>
  );
}
