"use client";

import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Loader2,
  ReceiptText,
  RefreshCw,
  Search,
  Wallet,
  X,
  XCircle,
} from "lucide-react";

import {
  getAdminTransactions,
  type PaymentStatus,
  type Transaction,
} from "@/lib/admin/transactions";
import { useSession } from "@/lib/auth-client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminAccountInactive } from "../AdminAccountInactive";

const ITEMS_PER_PAGE = 10;

const getStatusStyle = (status: PaymentStatus) => {
  switch (status) {
    case "PAID":
      return "bg-green-500/10 text-green-600 border-green-500/20 dark:text-green-400";

    case "UNPAID":
      return "bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400";

    case "FAILED":
      return "bg-red-500/10 text-red-600 border-red-500/20 dark:text-red-400";

    default:
      return "bg-muted text-muted-foreground";
  }
};

const getStatusIcon = (status: PaymentStatus) => {
  switch (status) {
    case "PAID":
      return CheckCircle2;

    case "UNPAID":
      return Clock;

    case "FAILED":
      return XCircle;

    default:
      return ReceiptText;
  }
};

function TransactionSkeleton() {
  return (
    <div className="space-y-6">
      {/* Statistics skeleton */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="flex items-center justify-between p-5">
              <div className="space-y-3">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-9 w-16" />
              </div>

              <Skeleton className="h-12 w-12 rounded-xl" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table skeleton */}
      <Card>
        <CardContent className="space-y-5 p-5">
          <div className="flex items-center gap-3">
            <Skeleton className="h-12 w-12 rounded-xl" />

            <div className="space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-64" />
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <Skeleton className="h-10 w-full sm:w-80" />
            <Skeleton className="h-10 w-full sm:w-44" />
          </div>

          <div className="space-y-4 rounded-xl border p-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="grid grid-cols-3 gap-4 sm:grid-cols-6">
                {Array.from({ length: 6 }).map((_, cell) => (
                  <Skeleton key={cell} className="h-5 w-full" />
                ))}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function TransactionsTable() {
  const { data: session, isPending: sessionPending } = useSession();

  const isInactive = session?.user?.status === "inactive";

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load transactions
  const loadTransactions = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      const data = await getAdminTransactions();

      setTransactions(data);

      if (refresh) {
        toast.success("Transactions refreshed successfully");
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to load transactions";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (sessionPending || !session || isInactive) return;

    void loadTransactions();
  }, [sessionPending, session, isInactive, loadTransactions]);

  // Statistics
  const paid = transactions.filter((t) => t.paymentStatus === "PAID").length;

  const unpaid = transactions.filter(
    (t) => t.paymentStatus === "UNPAID",
  ).length;

  const failed = transactions.filter(
    (t) => t.paymentStatus === "FAILED",
  ).length;

  const stats = [
    {
      title: "Total Transactions",
      value: transactions.length,
      icon: ReceiptText,
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      title: "Paid",
      value: paid,
      icon: CheckCircle2,
      color: "bg-green-500/10 text-green-600 dark:text-green-400",
    },
    {
      title: "Unpaid",
      value: unpaid,
      icon: Clock,
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    {
      title: "Failed",
      value: failed,
      icon: XCircle,
      color: "bg-red-500/10 text-red-600 dark:text-red-400",
    },
  ];

  // Search and filter
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesStatus =
      status === "ALL" || transaction.paymentStatus === status;

    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      !keyword ||
      [
        transaction.transactionId,
        transaction.orderNumber,
        transaction.customerName,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(keyword),
      );

    return matchesStatus && matchesSearch;
  });

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE),
  );

  const currentPage = Math.min(page, totalPages);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const paginatedTransactions = filteredTransactions.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const hasFilters = search.trim() !== "" || status !== "ALL";

  const clearFilters = () => {
    setSearch("");
    setStatus("ALL");
    setPage(1);
  };

  // Initial loading
  if (sessionPending || (loading && !isInactive)) {
    return <TransactionSkeleton />;
  }

  if (isInactive) {
    return <AdminAccountInactive />;
  }
  // API error
  if (error) {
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
              Failed to Load Transactions
            </CardTitle>

            <CardDescription className="leading-relaxed">
              {error.toLowerCase().includes("fetch")
                ? "Failed to connect to the server. Please check your internet connection and try again."
                : error}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex justify-center">
            <Button
              onClick={() => loadTransactions()}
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
    <div className="space-y-6 sm:mb-18">
      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="shadow-sm">
            <CardContent className="flex items-center justify-between p-5">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">{stat.title}</p>

                <p className="text-3xl font-bold">{stat.value}</p>
              </div>

              <div className={`rounded-xl p-3 ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Transactions */}
      <Card className="shadow-sm">
        <CardContent className="space-y-5 p-4 sm:p-5">
          {/* Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-primary/10 p-3 text-primary">
                <CreditCard className="h-6 w-6" />
              </div>

              <div>
                <h2 className="text-xl font-semibold">Payment Transactions</h2>

                <p className="text-sm text-muted-foreground">
                  Monitor and track all payment transactions.
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              disabled={refreshing}
              onClick={() => loadTransactions(true)}>
              {refreshing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="mr-2 h-4 w-4" />
              )}

              {refreshing ? "Refreshing..." : "Refresh"}
            </Button>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-9"
              />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Select
                value={status}
                onValueChange={(value) => {
                  setStatus(value ?? "ALL");
                  setPage(1);
                }}>
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="Payment status" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="PAID">Paid</SelectItem>
                  <SelectItem value="UNPAID">Unpaid</SelectItem>
                  <SelectItem value="FAILED">Failed</SelectItem>
                </SelectContent>
              </Select>

              {hasFilters && (
                <Button variant="outline" onClick={clearFilters}>
                  <X className="mr-2 h-4 w-4" />
                  Clear Filters
                </Button>
              )}
            </div>
          </div>

          {/* Responsive Table */}
          <div className="overflow-x-auto rounded-xl border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Order Number</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {paginatedTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-16 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="rounded-full bg-muted p-4">
                          <Wallet className="h-8 w-8 text-muted-foreground" />
                        </div>

                        <h3 className="text-lg font-semibold">
                          No transactions found
                        </h3>

                        <p className="text-sm text-muted-foreground">
                          {hasFilters
                            ? "Try changing your search or filters."
                            : "Payment transactions will appear here."}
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
                  paginatedTransactions.map((transaction) => {
                    const StatusIcon = getStatusIcon(transaction.paymentStatus);

                    return (
                      <TableRow
                        key={transaction.orderId}
                        className="hover:bg-muted/50">
                        <TableCell
                          className="max-w-40 truncate font-mono text-xs"
                          title={transaction.transactionId || "N/A"}>
                          {transaction.transactionId || "N/A"}
                        </TableCell>

                        <TableCell className="whitespace-nowrap font-medium">
                          #{transaction.orderNumber}
                        </TableCell>

                        <TableCell className="whitespace-nowrap">
                          {transaction.customerName || "N/A"}
                        </TableCell>

                        <TableCell className="whitespace-nowrap font-semibold">
                          ৳{transaction.amount.toLocaleString("en-BD")}
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant="outline"
                            className={getStatusStyle(
                              transaction.paymentStatus,
                            )}>
                            <StatusIcon className="mr-1 h-3 w-3" />
                            {transaction.paymentStatus}
                          </Badge>
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {new Date(transaction.createdAt).toLocaleDateString(
                            "en-GB",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {filteredTransactions.length === 0 ? 0 : startIndex + 1}–
              {Math.min(
                startIndex + ITEMS_PER_PAGE,
                filteredTransactions.length,
              )}{" "}
              of {filteredTransactions.length} transactions
            </p>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}>
                <ChevronLeft className="mr-1 h-4 w-4" />
                Previous
              </Button>

              <span className="px-2 text-sm text-muted-foreground">
                {currentPage} / {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}>
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
