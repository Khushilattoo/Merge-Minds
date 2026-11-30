export function Skeleton({ className = "h-6 w-full" }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function PageSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-9 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24" />)}
      </div>
      <Skeleton className="h-64" />
    </div>
  );
}

export function ResultsSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Analyzing code">
      <Skeleton className="h-28" />
      <Skeleton className="h-20" />
      <Skeleton className="h-32" />
      <Skeleton className="h-32" />
    </div>
  );
}
