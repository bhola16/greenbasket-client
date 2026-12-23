import ManagersTable from "@/components/shared/managers-table";
import UsersTable from "@/components/shared/users-table";

export default function AdminManagersPage() {
  return (
    <div className="sm:mb-18 space-y-10">
      <div>
        <h1 className="text-2xl font-bold">User Management</h1>

        <p className="text-sm text-muted-foreground">
          View and manage all registered user accounts.
        </p>
      </div>

      <ManagersTable />

      <UsersTable role="customer" />

      <UsersTable role="admin" />
    </div>
  );
}
