"use client";

import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  FileText,
  LayoutDashboard,
  Loader2,
  Mail,
  MapPin,
  MoreHorizontal,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Store,
  X,
  XCircle,
} from "lucide-react";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import {
  getStoreApplications,
  updateStoreApplicationStatus,
  type StoreApplication,
  type StoreStatus,
} from "@/lib/admin/store-application-api";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { authClient } from "@/lib/auth-client";
import { AdminAccountInactive } from "../AdminAccountInactive";

// ==================== Types ====================

type FilterStatus = "all" | StoreStatus;

const ITEMS_PER_PAGE = 8;

// ==================== Helpers ====================

function formatDate(date: string) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ==================== Status Badge ====================

function StatusBadge({ status }: { status: StoreStatus }) {
  const styles: Record<StoreStatus, string> = {
    pending:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900",

    approved:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-900",

    rejected:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900",
  };

  const dots: Record<StoreStatus, string> = {
    pending: "bg-amber-500",
    approved: "bg-emerald-500",
    rejected: "bg-red-500",
  };

  return (
    <Badge
      variant="outline"
      className={`gap-1.5 rounded-full px-2.5 py-1 font-medium capitalize ${styles[status]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dots[status]}`} />

      {status}
    </Badge>
  );
}

// ==================== Loading Skeleton ====================

function ApplicationsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-28" />
      </div>

      <div className="flex items-center gap-4">
        <Skeleton className="h-14 w-14 rounded-2xl" />

        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="rounded-2xl">
            <CardContent className="flex items-center justify-between p-5">
              <div className="space-y-3">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-9 w-14" />
              </div>

              <Skeleton className="h-12 w-12 rounded-xl" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden rounded-2xl">
        <div className="space-y-5 border-b p-5 md:p-6">
          <div className="space-y-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-64 max-w-full" />
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <Skeleton className="h-10 flex-1 rounded-lg" />
            <Skeleton className="h-10 w-40 rounded-lg" />
            <Skeleton className="h-10 w-24 rounded-lg" />
          </div>
        </div>

        <CardContent className="space-y-4 p-5">
          <Skeleton className="h-10 w-full" />

          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4">
              <Skeleton className="h-10 w-10 rounded-xl" />

              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>

              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

// ==================== Main Page ====================

export default function StoreApplicationsPage() {
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const isInactive = session?.user?.status === "inactive";

  const [applications, setApplications] = useState<StoreApplication[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [page, setPage] = useState(1);

  const [selectedApplication, setSelectedApplication] =
    useState<StoreApplication | null>(null);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const [processingId, setProcessingId] = useState<string | null>(null);

  // ==================== Fetch Applications ====================

  const fetchApplications = useCallback(async (isRefresh = false) => {
    try {
      setError("");

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await getStoreApplications();

      setApplications(data);

      if (isRefresh) {
        toast.success("Applications refreshed successfully.");
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to load applications.";

      setError(message);

      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (sessionLoading || !session || isInactive) return;

    void fetchApplications();
  }, [sessionLoading, session, isInactive, fetchApplications]);
  // ==================== Statistics ====================

  const stats = useMemo(
    () => ({
      total: applications.length,

      pending: applications.filter((app) => app.status === "pending").length,

      approved: applications.filter((app) => app.status === "approved").length,

      rejected: applications.filter((app) => app.status === "rejected").length,
    }),
    [applications],
  );

  const statCards = [
    {
      title: "Total Applications",
      count: stats.total,
      icon: Store,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-950/40",
    },
    {
      title: "Pending Applications",
      count: stats.pending,
      icon: Clock3,
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-950/40",
    },
    {
      title: "Approved Applications",
      count: stats.approved,
      icon: CheckCircle2,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-950/40",
    },
    {
      title: "Rejected Applications",
      count: stats.rejected,
      icon: XCircle,
      color: "text-red-600 dark:text-red-400",
      bg: "bg-red-50 dark:bg-red-950/40",
    },
  ];

  // ==================== Search & Filter ====================

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return applications.filter((app) => {
      const matchesSearch =
        app.storeName.toLowerCase().includes(query) ||
        app.managerEmail.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || app.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  // ==================== Pagination ====================

  const totalPages = Math.max(
    1,
    Math.ceil(filteredApplications.length / ITEMS_PER_PAGE),
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedApplications = filteredApplications.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setPage(1);
  }

  // ==================== Status Update ====================

  async function handleStatusChange(
    application: StoreApplication,
    status: StoreStatus,
    reason?: string,
  ) {
    if (processingId) return;

    if (application.status === "approved") {
      toast.error("Approved applications cannot be modified.");
      return;
    }

    if (status === "rejected" && !reason?.trim()) {
      toast.error("Please provide a rejection reason.");
      return;
    }

    try {
      setProcessingId(application._id);

      await updateStoreApplicationStatus(
        application._id,
        status,
        reason?.trim(),
      );

      setApplications((previous) =>
        previous.map((app) =>
          app._id === application._id
            ? {
                ...app,
                status,
                rejectionReason:
                  status === "rejected" ? reason?.trim() : undefined,
              }
            : app,
        ),
      );

      toast.success(`Application ${status} successfully.`);

      setRejectOpen(false);
      setDetailsOpen(false);
      setRejectionReason("");
      setSelectedApplication(null);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update application.",
      );
    } finally {
      setProcessingId(null);
    }
  }

  // ==================== Dialog Handlers ====================

  function openDetails(application: StoreApplication) {
    setSelectedApplication(application);
    setDetailsOpen(true);
  }

  function openReject(application: StoreApplication) {
    setSelectedApplication(application);
    setRejectionReason("");
    setRejectOpen(true);
  }

  // ==================== Loading State ====================

  if (sessionLoading) {
    return <ApplicationsSkeleton />;
  }

  if (isInactive) {
    return <AdminAccountInactive />;
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f7f9f7] p-4 dark:bg-background md:p-6 lg:p-8">
        <div className="mx-auto max-w-[1600px]">
          <ApplicationsSkeleton />
        </div>
      </main>
    );
  }

  // ==================== API Error State ====================
  if (error && applications.length === 0) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-4">
        <Card className="w-full max-w-md overflow-hidden text-center shadow-sm">
          <CardHeader className="items-center space-y-3 px-6 pt-8 text-center">
            <div className="relative mb-3">
              <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-red-100 text-red-600 ring-8 ring-red-50 dark:bg-red-950 dark:text-red-400 dark:ring-red-950/50">
                <AlertCircle className="size-12" strokeWidth={1.5} />
              </div>
            </div>

            <CardTitle className="text-2xl">
              Failed to Load Applications
            </CardTitle>

            <CardDescription className="leading-relaxed">
              {error.toLowerCase().includes("fetch")
                ? "Failed to connect to the server. Please check your internet connection and try again."
                : error}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex justify-center">
            <Button
              onClick={() => void fetchApplications(true)}
              disabled={refreshing}
              className="gap-2 bg-green-600 hover:bg-green-700">
              <RefreshCw
                className={`size-4 ${refreshing ? "animate-spin" : ""}`}
              />
              {refreshing ? "Retrying..." : "Try Again"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ==================== Main Render ====================

  return (
    <main className="min-h-screen sm:mb-18 bg-[#f7f9f7] p-4 dark:bg-background md:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px] space-y-6">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <LayoutDashboard className="h-4 w-4" />

          <span>Admin Dashboard</span>

          <ChevronRight className="h-3.5 w-3.5" />

          <span className="font-medium text-foreground">
            Store Applications
          </span>
        </div>

        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
              <Store className="h-7 w-7" />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                Store Applications
              </h1>

              <p className="mt-1 text-sm text-muted-foreground">
                Review and manage store registration requests.
              </p>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <Card
                key={stat.title}
                className="rounded-2xl border-border/70 bg-card shadow-sm transition-shadow hover:shadow-md">
                <CardContent className="flex items-center justify-between gap-3 p-5">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </p>

                    <p className="text-3xl font-bold tracking-tight">
                      {stat.count}
                    </p>
                  </div>

                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Applications Table Card */}
        <Card className="min-w-0 overflow-hidden rounded-2xl border-border/70 bg-card shadow-sm">
          {/* Table Header */}
          <div className="space-y-5 border-b p-5 md:p-6">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">
                All Applications
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Manage and review store registration requests.
              </p>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  placeholder="Search store name or email..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="h-10 rounded-lg pl-10"
                />
              </div>

              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(value as FilterStatus);
                  setPage(1);
                }}>
                <SelectTrigger className="h-10 w-full rounded-lg md:w-[170px]">
                  <SelectValue placeholder="Filter status" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                className="h-10 gap-2 rounded-lg"
                disabled={refreshing || !!processingId}
                onClick={() => void fetchApplications(true)}>
                <RefreshCw
                  className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                />

                {refreshing ? "Refreshing..." : "Refresh"}
              </Button>
            </div>

            {/* Refresh Error */}
            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}
          </div>

          {/* Applications Table */}
          <div className="w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="min-w-[210px] pl-6">
                    Store Name
                  </TableHead>

                  <TableHead className="min-w-[210px]">Manager Email</TableHead>

                  <TableHead className="min-w-[155px]">Phone Number</TableHead>

                  <TableHead className="min-w-[150px]">
                    Application Date
                  </TableHead>

                  <TableHead className="min-w-[120px]">Status</TableHead>

                  <TableHead className="w-[90px] pr-6 text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {/* Empty State */}
                {paginatedApplications.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-64">
                      <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                          <Store className="h-8 w-8 text-muted-foreground" />
                        </div>

                        <h3 className="text-lg font-semibold">
                          No Applications Found
                        </h3>

                        <p className="max-w-sm text-sm text-muted-foreground">
                          {search || statusFilter !== "all"
                            ? "Try changing your search or status filter."
                            : "New store registration applications will appear here."}
                        </p>

                        {search || statusFilter !== "all" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={clearFilters}>
                            Clear Filters
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={refreshing}
                            onClick={() => void fetchApplications(true)}
                            className="gap-2">
                            <RefreshCw
                              className={`h-4 w-4 ${
                                refreshing ? "animate-spin" : ""
                              }`}
                            />

                            {refreshing ? "Refreshing..." : "Refresh"}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedApplications.map((application) => (
                    <TableRow
                      key={application._id}
                      className="transition-colors hover:bg-muted/40">
                      {/* Store Name */}
                      <TableCell className="py-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                            <Store className="h-5 w-5" />
                          </div>

                          <span className="font-medium">
                            {application.storeName}
                          </span>
                        </div>
                      </TableCell>

                      {/* Email */}
                      <TableCell className="text-sm text-muted-foreground">
                        {application.managerEmail}
                      </TableCell>

                      {/* Phone */}
                      <TableCell className="text-sm">
                        {application.phone}
                      </TableCell>

                      {/* Date */}
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(application.createdAt)}
                      </TableCell>

                      {/* Status */}
                      <TableCell>
                        <StatusBadge status={application.status} />
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="pr-6 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-lg"
                                disabled={!!processingId || refreshing}
                                aria-label="Application actions"
                              />
                            }>
                            {processingId === application._id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <MoreHorizontal className="h-5 w-5" />
                            )}
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end" className="w-52">
                            <DropdownMenuItem
                              onClick={() => openDetails(application)}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            {/* Approve */}
                            <DropdownMenuItem
                              disabled={
                                application.status === "approved" ||
                                !!processingId
                              }
                              className="text-emerald-600 dark:text-emerald-400"
                              onClick={() =>
                                void handleStatusChange(application, "approved")
                              }>
                              <Check className="mr-2 h-4 w-4" />
                              Approve
                            </DropdownMenuItem>

                            {/* Reject */}
                            <DropdownMenuItem
                              disabled={
                                application.status === "approved" ||
                                application.status === "rejected" ||
                                !!processingId
                              }
                              className="text-red-600 dark:text-red-400"
                              onClick={() => openReject(application)}>
                              <X className="mr-2 h-4 w-4" />
                              Reject
                            </DropdownMenuItem>

                            {/* Set Pending */}
                            <DropdownMenuItem
                              disabled={
                                application.status === "approved" ||
                                application.status === "pending" ||
                                !!processingId
                              }
                              onClick={() =>
                                void handleStatusChange(application, "pending")
                              }>
                              <RotateCcw className="mr-2 h-4 w-4" />
                              Set Pending
                            </DropdownMenuItem>

                            {/* Locked Status */}
                            {application.status === "approved" && (
                              <>
                                <DropdownMenuSeparator />

                                <div className="flex items-center gap-2 px-2 py-1.5 text-xs text-muted-foreground">
                                  <ShieldCheck className="h-3.5 w-3.5" />
                                  Status Locked
                                </div>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {filteredApplications.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-4 border-t px-6 py-4 sm:flex-row">
              <p className="text-sm text-muted-foreground">
                Showing{" "}
                <span className="font-medium text-foreground">
                  {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                </span>
                {" – "}
                <span className="font-medium text-foreground">
                  {Math.min(
                    currentPage * ITEMS_PER_PAGE,
                    filteredApplications.length,
                  )}
                </span>
                {" of "}
                <span className="font-medium text-foreground">
                  {filteredApplications.length}
                </span>
                {" applications"}
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                  aria-label="Previous page">
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <span className="px-2 text-sm font-medium">
                  {currentPage} / {totalPages}
                </span>

                <Button
                  variant="outline"
                  size="icon"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage(currentPage + 1)}
                  aria-label="Next page">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* ==================== Details Dialog ==================== */}

      <Dialog
        open={detailsOpen}
        onOpenChange={(open) => {
          setDetailsOpen(open);

          if (!open) {
            setSelectedApplication(null);
          }
        }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Application Details</DialogTitle>

            <DialogDescription>
              Review the store registration information.
            </DialogDescription>
          </DialogHeader>

          {selectedApplication && (
            <div className="space-y-5">
              {/* Store Header */}
              <div className="flex items-center gap-3 rounded-xl border bg-muted/30 p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <Store className="h-6 w-6" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="break-words font-semibold">
                    {selectedApplication.storeName}
                  </h3>

                  <div className="mt-1">
                    <StatusBadge status={selectedApplication.status} />
                  </div>
                </div>
              </div>

              {/* Application Information */}
              <div className="space-y-4">
                {/* Email */}
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />

                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      Manager Email
                    </p>

                    <p className="break-all text-sm font-medium">
                      {selectedApplication.managerEmail}
                    </p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Phone Number
                    </p>

                    <p className="text-sm font-medium">
                      {selectedApplication.phone}
                    </p>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Store Address
                    </p>

                    <p className="text-sm font-medium">
                      {selectedApplication.address}
                    </p>
                  </div>
                </div>

                {/* Date */}
                <div className="flex items-start gap-3">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Application Date
                    </p>

                    <p className="text-sm font-medium">
                      {formatDate(selectedApplication.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Description */}
                <div className="flex items-start gap-3">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />

                  <div>
                    <p className="text-xs text-muted-foreground">Description</p>

                    <p className="text-sm leading-relaxed">
                      {selectedApplication.description || "—"}
                    </p>
                  </div>
                </div>

                {/* Rejection Reason */}
                {selectedApplication.status === "rejected" &&
                  selectedApplication.rejectionReason && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30">
                      <p className="text-sm font-medium text-red-700 dark:text-red-400">
                        Rejection Reason
                      </p>

                      <p className="mt-2 text-sm text-red-600 dark:text-red-300">
                        {selectedApplication.rejectionReason}
                      </p>
                    </div>
                  )}

                {/* Approved Notice */}
                {selectedApplication.status === "approved" && (
                  <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
                    <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />

                    <p className="text-sm text-emerald-700 dark:text-emerald-400">
                      This application is approved. Its status is locked and
                      cannot be modified.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDetailsOpen(false);
                setSelectedApplication(null);
              }}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ==================== Rejection Dialog ==================== */}

      <Dialog
        open={rejectOpen}
        onOpenChange={(open) => {
          if (processingId) return;

          setRejectOpen(open);

          if (!open) {
            setRejectionReason("");
            setSelectedApplication(null);
          }
        }}>
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <XCircle className="h-5 w-5" />
              Reject Application
            </DialogTitle>

            <DialogDescription>
              Provide a reason for rejecting the application for{" "}
              <span className="font-semibold text-foreground">
                {selectedApplication?.storeName}
              </span>
              .
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <label htmlFor="rejectionReason" className="text-sm font-medium">
              Rejection Reason
            </label>

            <Textarea
              id="rejectionReason"
              placeholder="Write the reason for rejection..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="min-h-[110px] resize-y"
              disabled={!!processingId}
            />
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              disabled={!!processingId}
              onClick={() => {
                setRejectOpen(false);
                setRejectionReason("");
                setSelectedApplication(null);
              }}>
              Cancel
            </Button>

            <Button
              variant="destructive"
              disabled={!rejectionReason.trim() || !!processingId}
              onClick={() => {
                if (selectedApplication) {
                  void handleStatusChange(
                    selectedApplication,
                    "rejected",
                    rejectionReason,
                  );
                }
              }}>
              {processingId ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <X className="mr-2 h-4 w-4" />
              )}

              {processingId ? "Rejecting..." : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
