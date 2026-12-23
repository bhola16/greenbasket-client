import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto mb-18 max-w-7xl space-y-7 p-4 md:p-2">
      {/* Header */}
      <div className="rounded-3xl bg-card p-5">
        <Skeleton className="mb-3 h-6 w-36 rounded-full" />
        <Skeleton className="h-10 w-48" />
        <Skeleton className="mt-3 h-4 w-64" />
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="space-y-3 rounded-2xl border bg-card p-4 shadow-sm">
            <Skeleton className="h-11 w-11 rounded-xl" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-12" />
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="space-y-5 rounded-2xl border bg-card p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Skeleton className="h-11 flex-1 rounded-xl" />
          <Skeleton className="h-11 w-28 rounded-xl" />
        </div>

        <div className="space-y-3">
          <Skeleton className="h-4 w-24" />

          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-24 rounded-full" />
            ))}
          </div>
        </div>

        <div className="space-y-3 border-t pt-4">
          <Skeleton className="h-4 w-28" />

          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-24 rounded-full" />
            ))}
          </div>
        </div>
      </div>

      {/* Order History */}
      <Skeleton className="h-7 w-40" />

      {/* Order Cards */}
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>

          <Skeleton className="h-4 w-32" />

          <div className="flex gap-4">
            <Skeleton className="h-20 w-20 rounded-xl" />

            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>

          <Skeleton className="h-10 w-full rounded-xl" />
        </div>
      ))}
    </div>
  );
}
