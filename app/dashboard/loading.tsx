export default function DashboardLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-cloud" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-3xl bg-cloud" />
    </div>
  );
}
