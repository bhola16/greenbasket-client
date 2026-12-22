import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export default function AdminDashboardSkeleton() {
  return (
    <div
      className="space-y-8 mb-5"
      role="status"
      aria-label="Loading dashboard">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Skeleton className="size-16 rounded-2xl" />

        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
      </div>

      {/* Statistics */}
      <div className="space-y-4">
        <Skeleton className="h-7 w-52" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="space-y-4 p-5">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="size-11 rounded-xl" />
                </div>

                <Skeleton className="h-9 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
