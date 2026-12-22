import Link from "next/link";
import { Home, SearchX, ShoppingBag } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
        <SearchX className="h-12 w-12 text-green-600" />
      </div>

      <h1 className="text-7xl font-bold text-green-600">404</h1>

      <h2 className="mt-4 text-3xl font-bold">Page Not Found</h2>

      <p className="mt-3 max-w-md text-muted-foreground">
        Oops! The page you are looking for doesn&apos;t exist or has been moved.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-3 text-white transition hover:bg-green-700">
          <Home className="h-4 w-4" />
          Back to Home
        </Link>

        <Link
          href="/shop"
          className="flex items-center gap-2 rounded-lg border border-green-600 px-5 py-3 text-green-600 transition hover:bg-green-50">
          <ShoppingBag className="h-4 w-4" />
          Browse Shop
        </Link>
      </div>
    </main>
  );
}
