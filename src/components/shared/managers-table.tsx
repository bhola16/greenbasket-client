"use client";

import { Loader2, Search, UserCheck, UserX, Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  getManagers,
  reviewActivationRequest,
  updateManagerStatus,
} from "@/lib/admin/managers-api";

import type { StoreManager } from "@/lib/admin/managers-api";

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

type Action = "status" | "approve" | "reject";

export default function ManagersTable() {
  const [managers, setManagers] = useState<StoreManager[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [selectedManager, setSelectedManager] = useState<StoreManager | null>(
    null,
  );

  const [action, setAction] = useState<Action>("status");
  const [dialogOpen, setDialogOpen] = useState(false);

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

  const openDialog = (manager: StoreManager, type: Action) => {
    setSelectedManager(manager);
    setAction(type);
    setDialogOpen(true);
  };

  const handleConfirm = async () => {
    if (!selectedManager) return;

    setDialogOpen(false);
    setUpdatingId(selectedManager._id);

    try {
      let updated: StoreManager;

      if (action === "status") {
        const newStatus =
          selectedManager.status === "active" ? "inactive" : "active";

        updated = await updateManagerStatus(selectedManager._id, newStatus);

        toast.success(
          `Manager ${
            newStatus === "active" ? "activated" : "deactivated"
          } successfully.`,
        );
      } else {
        updated = await reviewActivationRequest(selectedManager._id, action);

        toast.success(
          `Activation request ${
            action === "approve" ? "approved" : "rejected"
          } successfully.`,
        );
      }

      setManagers((previous) =>
        previous.map((manager) =>
          manager._id === selectedManager._id
            ? { ...manager, ...updated }
            : manager,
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
      <div className="flex min-h-40 items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Manage Store Managers</h2>

        <p className="text-sm text-muted-foreground">
          View and manage store managers and activation requests.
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
                  colSpan={5}
                  className="py-8 text-center text-muted-foreground">
                  No store managers found.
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
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">Pending</Badge>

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
                      <Badge variant="secondary" className="capitalize">
                        {manager.activationRequestStatus || "none"}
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
