import { Skeleton } from "@/components/ui/skeleton";

const ProductGridSkeleton = () => {
  return (
    <div
      role="status"
      aria-label="Loading products"
      className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 9 }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-2xl border bg-card">
          {/* Product Image */}
          <Skeleton className="h-56 w-full rounded-none" />

          <div className="space-y-4 p-4">
            {/* Category */}
            <Skeleton className="h-5 w-24 rounded-full" />

            {/* Product Name */}
            <Skeleton className="h-6 w-3/4" />

            {/* Store Name */}
            <Skeleton className="h-4 w-32" />

            {/* Price */}
            <Skeleton className="h-7 w-24" />

            {/* Stock */}
            <Skeleton className="h-4 w-20" />

            {/* Action Button */}
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductGridSkeleton;
