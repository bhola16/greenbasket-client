"use client";

import {
  AlertCircle,
  Check,
  Clock,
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

import {
  getManagers,
  updateManagerStatus,
  reviewActivationRequest,
} from "@/lib/admin/managers-api";

import {
  getCustomers,
  updateCustomerStatus,
  reviewCustomerActivationRequest,
} from "@/lib/admin/customers-api";

import {
  getAdmins,
  updateAdminStatus,
  reviewAdminActivationRequest,
} from "@/lib/admin/admins-api";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

type Role = "customer" | "manager" | "admin";

type User = {
  _id: string;
  name: string;
  email: string;
  role: Role;
  status: "active" | "inactive";
  activationRequestStatus?: "none" | "pending" | "approved" | "rejected";
};

type Action = "status" | "approve" | "reject";

const ITEMS_PER_PAGE = 10;

// ==================== SKELETON ====================

function UsersSkeleton() {
  return (
    <Card>
      <CardContent className="space-y-5 p-5">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-4 w-72 max-w-full" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-xl" />
          ))}
        </div>

        <Skeleton className="h-10 w-full" />

        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}

// ==================== ROLE TABLE ====================

function RoleUsersTable({
  userRole,
  title,
  description,
}: {
  userRole: Role;
  title: string;
  description: string;
}) {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [action, setAction] = useState<Action>("status");
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: session, isPending: sessionPending } = useSession();
  const currentUserId = session?.user?.id;

  // ==================== LOAD USERS ====================

  const loadUsers = useCallback(
    async (refresh = false, signal?: AbortSignal) => {
      try {
        if (refresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        let result: User[];

        if (userRole === "manager") {
          result = await getManagers(signal);
        } else if (userRole === "customer") {
          result = await getCustomers(signal);
        } else {
          result = await getAdmins(signal);
        }

        if (signal?.aborted) return;

        setUsers(
          result.map((user) => ({
            ...user,
            role: userRole,
          })),
        );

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
    [userRole, title],
  );

  useEffect(() => {
    const controller = new AbortController();

    loadUsers(false, controller.signal);

    return () => controller.abort();
  }, [loadUsers]);

  // ==================== ACTIONS ====================

  const openDialog = (user: User, type: Action) => {
    setSelectedUser(user);
    setAction(type);
    setDialogOpen(true);
  };

  const handleConfirm = async () => {
  if (!selectedUser || updatingId) return;

  const user = selectedUser;

  if (user.role === "admin" && user._id === currentUserId) {
    toast.error("You cannot modify your own account.");
    setDialogOpen(false);
    return;
  }

  setDialogOpen(false);
  setUpdatingId(user._id);

  try {
    if (action === "status") {
      const newStatus =
        user.status === "active" ? "inactive" : "active";

      if (userRole === "manager") {
        await updateManagerStatus(user._id, newStatus);
      } else if (userRole === "customer") {
        await updateCustomerStatus(user._id, newStatus);
      } else {
        await updateAdminStatus(user._id, newStatus);
      }

      toast.success(
        `Account ${
          newStatus === "active" ? "activated" : "deactivated"
        } successfully.`,
      );
    } else {
      if (userRole === "manager") {
        await reviewActivationRequest(user._id, action);
      } else if (userRole === "customer") {
        await reviewCustomerActivationRequest(user._id, action);
      } else {
        await reviewAdminActivationRequest(user._id, action);
      }

      toast.success(
        `Activation request ${
          action === "approve" ? "approved" : "rejected"
        } successfully.`,
      );
    }

    // Automatically fetch updated users from the backend
    await loadUsers(false);
  } catch (error) {
    toast.error(
      error instanceof Error
        ? error.message
        : "Failed to update account.",
    );
  } finally {
    setUpdatingId(null);
    setSelectedUser(null);
  }
};

  // ==================== STATISTICS ====================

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
    {
      title: "Pending Requests",
      value: users.filter((user) => user.activationRequestStatus === "pending")
        .length,
      icon: Clock,
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
  ];

  // ==================== FILTERS ====================

  const filteredUsers = users.filter((user) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      user.name.toLowerCase().includes(keyword) ||
      user.email.toLowerCase().includes(keyword);

    const matchesStatus = status === "all" || user.status === status;

    return matchesSearch && matchesStatus;
  });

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

  // ==================== LOADING ====================

  if (loading) {
    return <UsersSkeleton />;
  }

  // ==================== ERROR ====================

  if (error) {
    return (
      <Card className="text-center">
        <CardHeader className="items-center">
          <div className="flex size-20 items-center justify-center rounded-full bg-red-500/10 text-red-600">
            <AlertCircle className="size-10" />
          </div>

          <CardTitle>Failed to Load {title}</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>

        <CardContent>
          <Button onClick={() => loadUsers()}>
            <RefreshCw className="size-4" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  // ==================== UI ====================

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Manage {title}</h2>

          <p className="text-sm text-muted-foreground">{description}</p>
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
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
          {/* Search and filters */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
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
                  <TableHead>Activation Request</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {paginatedUsers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Users className="size-10 text-muted-foreground" />

                        <p className="font-semibold">
                          No {title.toLowerCase()} found
                        </p>

                        <p className="text-sm text-muted-foreground">
                          {hasFilters
                            ? "Try changing your search or filters."
                            : "Registered users will appear here."}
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
                      userRole === "admin" && user._id === currentUserId;

                    const disabled =
                      updatingId !== null ||
                      (userRole === "admin" &&
                        (sessionPending || !currentUserId || isCurrentUser));

                    return (
                      <TableRow key={user._id}>
                        <TableCell className="whitespace-nowrap font-medium">
                          {user.name}
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          {user.email}
                        </TableCell>

                        {/* Account status */}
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

                        {/* Activation request */}
                        <TableCell>
                          {user.activationRequestStatus === "pending" ? (
                            <div className="flex items-center gap-2">
                              <Badge
                                variant="outline"
                                className="border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                Pending
                              </Badge>

                              <Button
                                size="sm"
                                variant="outline"
                                disabled={disabled}
                                onClick={() => openDialog(user, "approve")}>
                                <Check className="size-4" />
                                Approve
                              </Button>

                              <Button
                                size="sm"
                                variant="outline"
                                disabled={disabled}
                                onClick={() => openDialog(user, "reject")}>
                                <X className="size-4" />
                                Reject
                              </Button>
                            </div>
                          ) : (
                            <Badge
                              variant="outline"
                              className={
                                user.activationRequestStatus === "approved"
                                  ? "bg-green-500/10 text-green-600"
                                  : user.activationRequestStatus === "rejected"
                                    ? "bg-red-500/10 text-red-600"
                                    : ""
                              }>
                              {user.activationRequestStatus || "None"}
                            </Badge>
                          )}
                        </TableCell>

                        {/* Account action */}
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={disabled}
                            onClick={() => openDialog(user, "status")}>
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
            <AlertDialogTitle>Confirm User Action</AlertDialogTitle>

            <AlertDialogDescription>
              Are you sure you want to{" "}
              {action === "status"
                ? selectedUser?.status === "active"
                  ? "deactivate"
                  : "activate"
                : action}{" "}
              {selectedUser?.name}&apos;s{" "}
              {action === "status" ? "account" : "activation request"}?
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>

            <AlertDialogAction onClick={handleConfirm}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ==================== MAIN COMPONENT ====================

export default function UsersTable() {
  return (
    <div className="space-y-12">
      <RoleUsersTable
        userRole="manager"
        title="Managers"
        description="Manage manager accounts and activation requests."
      />

      <RoleUsersTable
        userRole="customer"
        title="Customers"
        description="Manage customer accounts and activation requests."
      />

      <RoleUsersTable
        userRole="admin"
        title="Admins"
        description="Manage administrator accounts and activation requests."
      />
    </div>
  );
}
