import CarGridSkeleton from "@/components/CarGridSkeleton";

export default function CarsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-36 pb-20 sm:px-6 lg:px-8">
      <div className="mb-10 space-y-4">
        <div className="h-4 w-32 animate-pulse rounded bg-cloud" />
        <div className="h-12 w-2/3 max-w-lg animate-pulse rounded-xl bg-cloud" />
        <div className="h-5 w-1/2 max-w-md animate-pulse rounded bg-cloud" />
      </div>
      <CarGridSkeleton />
    </div>
  );
}
