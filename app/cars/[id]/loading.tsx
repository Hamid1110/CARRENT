export default function CarDetailLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-36 pb-20 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading car">
      <div className="h-4 w-48 animate-pulse rounded bg-cloud" />
      <div className="mt-5 h-12 w-80 max-w-full animate-pulse rounded-xl bg-cloud" />
      <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="aspect-[16/10] animate-pulse rounded-3xl bg-cloud" />
        <div className="h-[500px] animate-pulse rounded-3xl bg-cloud" />
      </div>
    </div>
  );
}
