import { PackageSearch } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ProductNotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 rounded-full bg-green-100 p-6 dark:bg-green-950">
        <PackageSearch className="h-12 w-12 text-green-700 dark:text-green-400" />
      </div>

      <h1 className="text-4xl font-bold">Product Not Found</h1>

      <p className="mt-3 max-w-md text-muted-foreground">
        The product you are looking for does not exist or may have been removed
        from GreenBasket.
      </p>

      <Button
        nativeButton={false}
        className="mt-6 bg-green-700 hover:bg-green-800"
        render={<Link href="/shop" />}>
        Back to Shop
      </Button>
    </main>
  );
}