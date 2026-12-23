"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertCircle, Home, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <AlertCircle className="size-20 text-red-500" />

      <h1 className="text-3xl font-bold">Something went wrong</h1>

      <p className="text-muted-foreground">
        An unexpected error occurred. Please try again.
      </p>

      <div className="mt-4 flex gap-3">
        <Button onClick={reset}>
          <RefreshCw className="mr-2 size-4" />
          Try Again
        </Button>

        <Link href="/">
          <Button variant="outline">
            <Home className="mr-2 size-4" />
            Go Home
          </Button>
        </Link>
      </div>
    </main>
  );
}