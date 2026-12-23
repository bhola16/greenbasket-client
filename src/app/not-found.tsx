import Link from "next/link";
import { Home, LayoutDashboard, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <SearchX className="size-20 text-green-600" />

      <h1 className="text-6xl font-bold text-green-600">404</h1>

      <h2 className="text-2xl font-semibold">Page Not Found</h2>

      <p className="text-muted-foreground">
        The page you are looking for does not exist.
      </p>

      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button>
            <Home className="mr-2 size-4" />
            Go Home
          </Button>
        </Link>

        <Link href="/dashboard">
          <Button variant="outline">
            <LayoutDashboard className="mr-2 size-4" />
            Dashboard
          </Button>
        </Link>
      </div>
    </main>
  );
}