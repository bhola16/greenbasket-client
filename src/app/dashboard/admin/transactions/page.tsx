"use client";

import {
  CheckCircle2,
  Clock,
  CreditCard,
  ReceiptText,
  Search,
  Wallet,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  getAdminTransactions,
  type PaymentStatus,
  type Transaction,
} from "@/lib/admin/transactions";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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

export default function TransactionsTable() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTransactions() {
      try {
        setLoading(true);

        const data = await getAdminTransactions();

        setTransactions(data);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    }

    loadTransactions();
  }, []);

  const paid = transactions.filter((t) => t.paymentStatus === "PAID").length;

  const unpaid = transactions.filter(
    (t) => t.paymentStatus === "UNPAID",
  ).length;

  const failed = transactions.filter(
    (t) => t.paymentStatus === "FAILED",
  ).length;

  const filteredTransactions = transactions.filter((t) => {
    const matchesStatus = status === "ALL" || t.paymentStatus === status;

    const keyword = search.toLowerCase().trim();

    const matchesSearch = [t.transactionId, t.orderNumber, t.customerName].some(
      (value) => value?.toLowerCase().includes(keyword),
    );

    return matchesStatus && matchesSearch;
  });

  const stats = [
    {
      title: "Total Transactions",
      value: transactions.length,
      icon: ReceiptText,
      color: "bg-blue-500/10 text-blue-600",
    },
    {
      title: "Paid",
      value: paid,
      icon: CheckCircle2,
      color: "bg-green-500/10 text-green-600",
    },
    {
      title: "Unpaid",
      value: unpaid,
      icon: Clock,
      color: "bg-amber-500/10 text-amber-600",
    },
    {
      title: "Failed",
      value: failed,
      icon: XCircle,
      color: "bg-red-500/10 text-red-600",
    },
  ];

  const getStatusStyle = (status: PaymentStatus) => {
    switch (status) {
      case "PAID":
        return "bg-green-500/10 text-green-600 border-green-500/20";
      case "UNPAID":
        return "bg-amber-500/10 text-amber-600 border-amber-500/20";
      case "FAILED":
        return "bg-red-500/10 text-red-600 border-red-500/20";
    }
  };

  return (
    <div className="space-y-6">
      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="shadow-sm">
            <CardContent className="flex items-center justify-between p-5">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">{stat.title}</p>

                <p className="text-3xl font-bold">
                  {loading ? "..." : stat.value}
                </p>
              </div>

              <div className={`rounded-xl p-3 ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Transactions */}
      <Card className="overflow-hidden shadow-sm">
        <CardContent className="space-y-5 p-5">
          {/* Header */}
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

          {/* Search and Filter */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                placeholder="Search transactions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <Select
              value={status}
              onValueChange={(value) => setStatus(value ?? "ALL")}>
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
          </div>

          {/* Table */}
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
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center">
                      Loading transactions...
                    </TableCell>
                  </TableRow>
                ) : filteredTransactions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Wallet className="h-10 w-10 text-muted-foreground" />

                        <p className="font-medium">No transactions found</p>

                        <p className="text-sm text-muted-foreground">
                          Try changing your search or filter.
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTransactions.map((transaction) => (
                    <TableRow key={transaction.orderId}>
                      <TableCell
                        className="max-w-40 truncate font-mono text-xs"
                        title={transaction.transactionId || "N/A"}>
                        {transaction.transactionId || "N/A"}
                      </TableCell>

                      <TableCell className="font-medium">
                        #{transaction.orderNumber}
                      </TableCell>

                      <TableCell>{transaction.customerName}</TableCell>

                      <TableCell className="font-semibold">
                        ৳{transaction.amount.toLocaleString("en-BD")}
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={getStatusStyle(transaction.paymentStatus)}>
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
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Footer */}
          {!loading && (
            <p className="text-sm text-muted-foreground">
              Showing {filteredTransactions.length} of {transactions.length}{" "}
              transactions
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
