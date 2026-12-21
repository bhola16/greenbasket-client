"use client";

import { Check, Loader2, Search, UserCheck, UserX, X } from "lucide-react";
import { useEffect, useState } from "react";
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

export default function AdminManagersPage() {
  const [managers, setManagers] = useState<StoreManager[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedManager, setSelectedManager] = useState<StoreManager | null>(
    null,
  );

  useEffect(() => {
    const controller = new AbortController();

    const loadManagers = async () => {
      try {
        const data = await getManagers(controller.signal);

        if (!controller.signal.aborted) {
          setManagers(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          toast.error(
            error instanceof Error ? error.message : "Failed to load managers.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadManagers();

    return () => controller.abort();
  }, []);

  const handleStatusChange = async (manager: StoreManager) => {
    const newStatus = manager.status === "active" ? "inactive" : "active";

    setDialogOpen(false);

    try {
      setUpdatingId(manager._id);

      await updateManagerStatus(manager._id, newStatus);

      setManagers((previous) =>
        previous.map((item) =>
          item._id === manager._id ? { ...item, status: newStatus } : item,
        ),
      );

      toast.success(
        `Manager ${
          newStatus === "active" ? "activated" : "deactivated"
        } successfully.`,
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

  const handleReviewRequest = async (
    manager: StoreManager,
    action: "approve" | "reject",
  ) => {
    try {
      setUpdatingId(manager._id);

      const updated = await reviewActivationRequest(manager._id, action);

      setManagers((previous) =>
        previous.map((item) =>
          item._id === manager._id ? { ...item, ...updated } : item,
        ),
      );

      toast.success(
        `Request ${action === "approve" ? "approved" : "rejected"}.`,
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to review request.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredManagers = managers.filter((manager) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      manager.name.toLowerCase().includes(keyword) ||
      manager.email.toLowerCase().includes(keyword);

    const matchesStatus = status === "all" || manager.status === status;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Manage Store Managers</h1>

        <p className="text-sm text-muted-foreground">
          View and manage registered store manager accounts.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select
          value={status}
          onValueChange={(value) => {
            if (value) setStatus(value);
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
      </div>

      <div className="rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Activation Request</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredManagers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-8 text-center text-muted-foreground">
                  No managers found.
                </TableCell>
              </TableRow>
            ) : (
              filteredManagers.map((manager) => (
                <TableRow key={manager._id}>
                  <TableCell className="font-medium">{manager.name}</TableCell>

                  <TableCell>{manager.email}</TableCell>

                  <TableCell>
                    <Badge
                      variant={
                        manager.status === "active" ? "default" : "destructive"
                      }
                      className="capitalize">
                      {manager.status}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    {manager.activationRequestStatus === "pending" ? (
                      <div className="space-y-2">
                        <Badge variant="secondary">Pending</Badge>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            disabled={updatingId !== null}
                            onClick={() =>
                              handleReviewRequest(manager, "approve")
                            }>
                            <Check className="size-4" />
                            Approve
                          </Button>

                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={updatingId !== null}
                            onClick={() =>
                              handleReviewRequest(manager, "reject")
                            }>
                            <X className="size-4" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <span className="capitalize text-muted-foreground">
                        {manager.activationRequestStatus || "None"}
                      </span>
                    )}
                  </TableCell>

                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={updatingId !== null}
                      onClick={() => {
                        setSelectedManager(manager);
                        setDialogOpen(true);
                      }}>
                      {updatingId === manager._id ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : manager.status === "active" ? (
                        <UserX className="size-4" />
                      ) : (
                        <UserCheck className="size-4" />
                      )}

                      {manager.status === "active" ? "Deactivate" : "Activate"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Account Status Change</AlertDialogTitle>

            <AlertDialogDescription>
              Are you sure you want to{" "}
              {selectedManager?.status === "active" ? "deactivate" : "activate"}{" "}
              {selectedManager?.name}&apos;s account?
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>

            <AlertDialogAction
              onClick={() => {
                if (selectedManager) {
                  handleStatusChange(selectedManager);
                }
              }}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
