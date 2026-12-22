"use client";

import { Loader2, Search, UserCheck, UserX } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { getCustomers, updateCustomerStatus } from "@/lib/admin/customers-api";
import { getAdmins, updateAdminStatus } from "@/lib/admin/admins-api";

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

type User = {
  _id: string;
  name: string;
  email: string;
  role: "customer" | "admin";
  status: "active" | "inactive";
};

export default function UsersTable({ role }: { role: "customer" | "admin" }) {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
const { data: session } = useSession();
const currentUserId = session?.user?.id;


  const title = role === "customer" ? "Customers" : "Admins";
  const label = role === "customer" ? "Customer" : "Admin";

  useEffect(() => {
    const controller = new AbortController();

    const loadUsers = async () => {
      try {
        const data =
          role === "customer"
            ? await getCustomers(controller.signal)
            : await getAdmins(controller.signal);

        if (!controller.signal.aborted) {
          setUsers(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          toast.error(
            error instanceof Error ? error.message : "Failed to load users.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadUsers();

    return () => controller.abort();
  }, [role]);

  const handleStatusChange = async (user: User) => {
    const newStatus = user.status === "active" ? "inactive" : "active";

    setDialogOpen(false);

    try {
      setUpdatingId(user._id);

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

  const filteredUsers = users.filter((user) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      user.name.toLowerCase().includes(keyword) ||
      user.email.toLowerCase().includes(keyword);

    const matchesStatus = status === "all" || user.status === status;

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
        <h1 className="text-2xl font-bold">Manage {title}</h1>

        <p className="text-sm text-muted-foreground">
          View and manage registered {role} accounts.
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
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-8 text-center text-muted-foreground">
                  No {role}s found.
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user._id}>
                  <TableCell className="font-medium">{user.name}</TableCell>

                  <TableCell>{user.email}</TableCell>

                  <TableCell>
                    <Badge
                      variant={
                        user.status === "active" ? "default" : "destructive"
                      }
                      className="capitalize">
                      {user.status}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={
                        updatingId !== null ||
                        (role === "admin" && user._id === currentUserId)
                      }
                      onClick={() => {
                        setSelectedUser(user);
                        setDialogOpen(true);
                      }}>
                      {role === "admin" && user._id === currentUserId ? (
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

                          {user.status === "active" ? "Deactivate" : "Activate"}
                        </>
                      )}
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
              {selectedUser?.status === "active" ? "deactivate" : "activate"}{" "}
              {selectedUser?.name}&apos;s account?
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>

            <AlertDialogAction
              onClick={() => {
                if (selectedUser) {
                  handleStatusChange(selectedUser);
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
