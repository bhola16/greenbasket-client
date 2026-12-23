"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AlertCircle,
  Check,
  Clock,
  Loader2,
  RefreshCw,
  Search,
  Store,
  UserCheck,
  Users,
  UserX,
  X,
} from "lucide-react";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import {
  getManagers,
  reviewActivationRequest,
  updateManagerStatus,
  type StoreManager,
} from "@/lib/admin/managers-api";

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

type Action = "status" | "approve" | "reject";

const ITEMS_PER_PAGE = 10;

function ManagersSkeleton() {
  return (
    <Card>
      <CardContent className="space-y-5 p-5">
        <div className="space-y-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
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

export default function ManagersTable() {
  const [managers, setManagers] = useState<StoreManager[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [selectedManager, setSelectedManager] = useState<StoreManager | null>(
    null,
  );

  const [action, setAction] = useState<Action>("status");
  const [dialogOpen, setDialogOpen] = useState(false);

  const loadManagers = useCallback(
    async (refresh = false, signal?: AbortSignal) => {
      try {
        if (refresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const data = await getManagers(signal);

        if (signal?.aborted) return;

        setManagers(data);

        if (refresh) {
          toast.success("Managers refreshed successfully.");
        }
      } catch (error) {
        if (signal?.aborted) return;

        const message =
          error instanceof Error ? error.message : "Failed to load managers.";

        setError(message);
        toast.error(message);
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();

    loadManagers(false, controller.signal);

    return () => controller.abort();
  }, [loadManagers]);

  const openDialog = (manager: StoreManager, type: Action) => {
    setSelectedManager(manager);
    setAction(type);
    setDialogOpen(true);
  };

  const handleConfirm = async () => {
    if (!selectedManager || updatingId) return;

    const manager = selectedManager;

    setDialogOpen(false);
    setUpdatingId(manager._id);

    try {
      let updated: StoreManager;

      if (action === "status") {
        const newStatus = manager.status === "active" ? "inactive" : "active";

        updated = await updateManagerStatus(manager._id, newStatus);

        toast.success(
          `Manager ${
            newStatus === "active" ? "activated" : "deactivated"
          } successfully.`,
        );
      } else {
        updated = await reviewActivationRequest(manager._id, action);

        toast.success(
          `Activation request ${
            action === "approve" ? "approved" : "rejected"
          } successfully.`,
        );
      }

      setManagers((previous) =>
        previous.map((item) =>
          item._id === manager._id ? { ...item, ...updated } : item,
        ),
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update manager.",
      );
    } finally {
      setUpdatingId(null);
      setSelectedManager(null);
    }
  };

  // Statistics
  const stats = [
    {
      title: "Total Managers",
      value: managers.length,
      icon: Users,
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      title: "Active",
      value: managers.filter((m) => m.status === "active").length,
      icon: UserCheck,
      color: "bg-green-500/10 text-green-600 dark:text-green-400",
    },
    {
      title: "Inactive",
      value: managers.filter((m) => m.status === "inactive").length,
      icon: UserX,
      color: "bg-red-500/10 text-red-600 dark:text-red-400",
    },
    {
      title: "Pending Requests",
      value: managers.filter((m) => m.activationRequestStatus === "pending")
        .length,
      icon: Clock,
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
  ];

  // Search and filtering
  const filteredManagers = managers.filter((manager) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      manager.name.toLowerCase().includes(keyword) ||
      manager.email.toLowerCase().includes(keyword);

    const matchesStatus = status === "all" || manager.status === status;

    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredManagers.length / ITEMS_PER_PAGE),
  );

  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const paginatedManagers = filteredManagers.slice(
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
    return <ManagersSkeleton />;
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

            <CardTitle className="text-2xl">Failed to Load Managers</CardTitle>

            <CardDescription className="leading-relaxed">
              {error.toLowerCase().includes("fetch")
                ? "Failed to connect to the server. Please check your internet connection and try again."
                : error}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex justify-center">
            <Button
              onClick={() => loadManagers()}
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
          <h2 className="text-2xl font-bold">Manage Store Managers</h2>

          <p className="text-sm text-muted-foreground">
            View and manage store managers and activation requests.
          </p>
        </div>

        <Button
          variant="outline"
          disabled={refreshing || updatingId !== null}
          onClick={() => loadManagers(true)}>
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

      {/* Manager table */}
      <Card>
        <CardContent className="space-y-5 p-4 sm:p-5">
          {/* Search and filter */}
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
                {paginatedManagers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Store className="size-10 text-muted-foreground" />

                        <p className="font-semibold">No managers found</p>

                        <p className="text-sm text-muted-foreground">
                          {hasFilters
                            ? "Try changing your search or filters."
                            : "Store managers will appear here."}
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
                  paginatedManagers.map((manager) => (
                    <TableRow key={manager._id}>
                      <TableCell className="whitespace-nowrap font-medium">
                        {manager.name}
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        {manager.email}
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            manager.status === "active"
                              ? "border-green-500/20 bg-green-500/10 text-green-600 dark:text-green-400"
                              : "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400"
                          }>
                          {manager.status}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        {manager.activationRequestStatus === "pending" ? (
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className="border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400">
                              Pending
                            </Badge>

                            <Button
                              size="sm"
                              variant="outline"
                              disabled={updatingId !== null}
                              onClick={() => openDialog(manager, "approve")}>
                              <Check className="size-4" />
                              Approve
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              disabled={updatingId !== null}
                              onClick={() => openDialog(manager, "reject")}>
                              <X className="size-4" />
                              Reject
                            </Button>
                          </div>
                        ) : (
                          <Badge variant="secondary">
                            {manager.activationRequestStatus || "None"}
                          </Badge>
                        )}
                      </TableCell>

                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={updatingId !== null}
                          onClick={() => openDialog(manager, "status")}>
                          {updatingId === manager._id ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : manager.status === "active" ? (
                            <UserX className="size-4" />
                          ) : (
                            <UserCheck className="size-4" />
                          )}

                          {manager.status === "active"
                            ? "Deactivate"
                            : "Activate"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {filteredManagers.length === 0 ? 0 : startIndex + 1}–
              {Math.min(startIndex + ITEMS_PER_PAGE, filteredManagers.length)}{" "}
              of {filteredManagers.length} managers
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
            <AlertDialogTitle>Confirm Manager Action</AlertDialogTitle>

            <AlertDialogDescription>
              Are you sure you want to{" "}
              {action === "status"
                ? selectedManager?.status === "active"
                  ? "deactivate"
                  : "activate"
                : action}{" "}
              {selectedManager?.name}&apos;s{" "}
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
