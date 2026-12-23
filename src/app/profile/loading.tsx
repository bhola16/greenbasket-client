import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="min-h-screen bg-muted/30 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8">
          <Skeleton className="mb-5 h-5 w-28" />
          <Skeleton className="h-9 w-40" />
          <Skeleton className="mt-3 h-4 w-72 max-w-full" />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Profile Summary */}
          <section className="h-fit rounded-2xl border bg-background p-6 shadow-sm">
            <div className="flex flex-col items-center">
              <Skeleton className="mb-4 size-28 rounded-full" />
              <Skeleton className="h-6 w-40" />
              <Skeleton className="mt-2 h-4 w-48" />
              <Skeleton className="mt-4 h-7 w-24 rounded-full" />
            </div>

            <div className="my-6 border-t" />

            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="size-10 shrink-0 rounded-lg" />

                  <div className="space-y-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Edit Profile */}
          <section className="rounded-2xl border bg-background p-6 shadow-sm lg:col-span-2">
            <div className="mb-6 space-y-2">
              <Skeleton className="h-7 w-32" />
              <Skeleton className="h-4 w-56" />
            </div>

            <div className="space-y-6">
              {/* Profile Picture */}
              <div className="space-y-3">
                <Skeleton className="h-4 w-28" />

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <Skeleton className="size-20 shrink-0 rounded-full" />

                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-12 w-full rounded-xl" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                </div>
              </div>

              <div className="border-t" />

              {/* Name, Email and Role */}
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-12 w-full rounded-xl" />

                  {i === 1 && <Skeleton className="h-3 w-56" />}
                </div>
              ))}

              {/* Save Button */}
              <div className="flex justify-end border-t pt-5">
                <Skeleton className="h-12 w-36 rounded-xl" />
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
