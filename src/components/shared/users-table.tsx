"use client";

import {
  AlertCircle,
  Loader2,
  RefreshCw,
  Search,
  UserCheck,
  Users,
  UserX,
  X,
} from "lucide-react";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { useSession } from "@/lib/auth-client";

import { getCustomers, updateCustomerStatus } from "@/lib/admin/customers-api";

import { getAdmins, updateAdminStatus } from "@/lib/admin/admins-api";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type User = {
  _id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
  status: "active" | "inactive";
};

const ITEMS_PER_PAGE = 10;

function UsersSkeleton() {
  return (
    <Card>
      <CardContent className="space-y-5 p-5">
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-xl" />
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-40" />
        </div>

        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}

export default function UsersTable({ role }: { role: "customer" | "admin" }) {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: session, isPending: sessionPending } = useSession();
  const currentUserId = session?.user?.id;

  const title = role === "customer" ? "Customers" : "Admins";
  const label = role === "customer" ? "Customer" : "Admin";

  const loadUsers = useCallback(
    async (refresh = false, signal?: AbortSignal) => {
      try {
        if (refresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const data =
          role === "customer"
            ? await getCustomers(signal)
            : await getAdmins(signal);

        if (signal?.aborted) return;

        setUsers(data);

        if (refresh) {
          toast.success(`${title} refreshed successfully.`);
        }
      } catch (error) {
        if (signal?.aborted) return;

        const message =
          error instanceof Error
            ? error.message
            : `Failed to load ${title.toLowerCase()}.`;

        setError(message);
        toast.error(message);
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [role, title],
  );

  useEffect(() => {
    const controller = new AbortController();

    setSearch("");
    setStatus("all");
    setPage(1);

    loadUsers(false, controller.signal);

    return () => controller.abort();
  }, [loadUsers]);

  const handleStatusChange = async () => {
    if (!selectedUser || updatingId) return;

    const user = selectedUser;

    // Prevent admins from changing their own account.
    if (role === "admin" && user._id === currentUserId) {
      toast.error("You cannot change your own account status.");
      setDialogOpen(false);
      return;
    }

    const newStatus = user.status === "active" ? "inactive" : "active";

    setDialogOpen(false);
    setUpdatingId(user._id);

    try {
      const updated =
        role === "customer"
          ? await updateCustomerStatus(user._id, newStatus)
          : await updateAdminStatus(user._id, newStatus);

      setUsers((previous) =>
        previous.map((item) =>
          item._id === user._id ? { ...item, ...updated } : item,
        ),
      );

      toast.success(
        `${label} ${
          newStatus === "active" ? "activated" : "deactivated"
        } successfully.`,
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : `Failed to update ${role}.`,
      );
    } finally {
      setUpdatingId(null);
      setSelectedUser(null);
    }
  };

  // Statistics
  const stats = [
    {
      title: `Total ${title}`,
      value: users.length,
      icon: Users,
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      title: "Active",
      value: users.filter((user) => user.status === "active").length,
      icon: UserCheck,
      color: "bg-green-500/10 text-green-600 dark:text-green-400",
    },
    {
      title: "Inactive",
      value: users.filter((user) => user.status === "inactive").length,
      icon: UserX,
      color: "bg-red-500/10 text-red-600 dark:text-red-400",
    },
  ];

  // Search and filtering
  const filteredUsers = users.filter((user) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      user.name.toLowerCase().includes(keyword) ||
      user.email.toLowerCase().includes(keyword);

    const matchesStatus = status === "all" || user.status === status;

    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / ITEMS_PER_PAGE),
  );

  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const paginatedUsers = filteredUsers.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const hasFilters = search.trim() !== "" || status !== "all";

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
    setPage(1);
  };

  if (loading) {
    return <UsersSkeleton />;
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4">
        <Card className="w-full max-w-md overflow-hidden text-center shadow-sm">

          <CardHeader className="items-center space-y-3 px-6 pt-8 text-center">
            <div className="relative mb-3">
              <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-red-100 text-red-600 ring-8 ring-red-50 dark:bg-red-950 dark:text-red-400 dark:ring-red-950/50">
                <AlertCircle className="size-12" strokeWidth={1.5} />
              </div>
            </div>

            <CardTitle className="text-2xl">Failed to Load {title}</CardTitle>

            <CardDescription className="leading-relaxed">
              {error.toLowerCase().includes("fetch")
                ? "Failed to connect to the server. Please check your internet connection and try again."
                : error}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex justify-center">
            <Button
              onClick={() => loadUsers()}
              disabled={refreshing}
              className="gap-2 bg-green-600 hover:bg-green-700">
              <RefreshCw className="size-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Manage {title}</h2>

          <p className="text-sm text-muted-foreground">
            View and manage registered {role} accounts.
          </p>
        </div>

        <Button
          variant="outline"
          disabled={refreshing || updatingId !== null}
          onClick={() => loadUsers(true)}>
          <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />

          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="flex items-center justify-between p-5">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">{stat.title}</p>

                <p className="text-3xl font-bold">{stat.value}</p>
              </div>

              <div className={`rounded-xl p-3 ${stat.color}`}>
                <stat.icon className="size-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Users table */}
      <Card>
        <CardContent className="space-y-5 p-4 sm:p-5">
          {/* Search and filter */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
              />
            </div>

            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value ?? "all");
                setPage(1);
              }}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>

            {hasFilters && (
              <Button variant="outline" onClick={clearFilters}>
                <X className="size-4" />
                Clear Filters
              </Button>
            )}
          </div>

          {/* Responsive table */}
          <div className="overflow-x-auto rounded-xl border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {paginatedUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Users className="size-10 text-muted-foreground" />

                        <p className="font-semibold">
                          No {title.toLowerCase()} found
                        </p>

                        <p className="text-sm text-muted-foreground">
                          {hasFilters
                            ? "Try changing your search or filters."
                            : `Registered ${title.toLowerCase()} will appear here.`}
                        </p>

                        {hasFilters && (
                          <Button variant="outline" onClick={clearFilters}>
                            Clear Filters
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedUsers.map((user) => {
                    const isCurrentUser =
                      role === "admin" && user._id === currentUserId;

                    return (
                      <TableRow key={user._id}>
                        <TableCell className="whitespace-nowrap font-medium">
                          {user.name}
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          {user.email}
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              user.status === "active"
                                ? "border-green-500/20 bg-green-500/10 text-green-600 dark:text-green-400"
                                : "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400"
                            }>
                            {user.status}
                          </Badge>
                        </TableCell>

                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={
                              updatingId !== null ||
                              isCurrentUser ||
                              (role === "admin" &&
                                (sessionPending || !currentUserId))
                            }
                            onClick={() => {
                              setSelectedUser(user);
                              setDialogOpen(true);
                            }}>
                            {isCurrentUser ? (
                              "Your Account"
                            ) : (
                              <>
                                {updatingId === user._id ? (
                                  <Loader2 className="size-4 animate-spin" />
                                ) : user.status === "active" ? (
                                  <UserX className="size-4" />
                                ) : (
                                  <UserCheck className="size-4" />
                                )}

                                {user.status === "active"
                                  ? "Deactivate"
                                  : "Activate"}
                              </>
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {filteredUsers.length === 0 ? 0 : startIndex + 1}–
              {Math.min(startIndex + ITEMS_PER_PAGE, filteredUsers.length)} of{" "}
              {filteredUsers.length} {title.toLowerCase()}
            </p>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}>
                Previous
              </Button>

              <span className="text-sm text-muted-foreground">
                {currentPage} / {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}>
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Confirmation dialog */}
      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Account Status Change</AlertDialogTitle>

            <AlertDialogDescription>
              Are you sure you want to{" "}
              {selectedUser?.status === "active" ? "deactivate" : "activate"}{" "}
              {selectedUser?.name}&apos;s account?
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>

            <AlertDialogAction onClick={handleStatusChange}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
