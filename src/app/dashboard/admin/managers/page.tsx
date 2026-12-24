"use client";

import UsersTable from "@/components/shared/users-table";
import { useSession } from "@/lib/auth-client";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminAccountInactive } from "../AdminAccountInactive";

export default function AdminManagersPage() {
  const { data: session, isPending } = useSession();

  if (isPending) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (session?.user?.status === "inactive") {
    return <AdminAccountInactive />;
  }

  return (
    <div className="space-y-10 sm:mb-18">
      <div>
        <h1 className="text-2xl font-bold">User Management</h1>

        <p className="text-sm text-muted-foreground">
          View and manage all registered user accounts.
        </p>
      </div>

      <UsersTable />
    </div>
  );
}