"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Phone,
  ShieldAlert,
  Store as StoreIcon,
} from "lucide-react";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { getCurrentSession } from "@/lib/auth-api";

import type {
  ApplyStoreInput,
  Store,
  UpdateStoreInput,
} from "@/lib/manager/store-api";

import {
  applyForStore,
  getMyStore,
  resubmitStoreApplication,
  StoreApiError,
} from "@/lib/manager/store-api";

import type { Product } from "@/lib/manager/product-api";
import { getStoreProducts } from "@/lib/manager/product-api";

import StoreManagerProducts from "@/components/dashboard/store-manager-products";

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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialForm = {
  storeName: "",
  description: "",
  address: "",
  phone: "",
};

type StoreFormData = typeof initialForm;

export default function MyStorePage() {
  const [managerEmail, setManagerEmail] = useState("");
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);

  const [formData, setFormData] = useState<StoreFormData>(initialForm);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [showResubmitForm, setShowResubmitForm] = useState(false);
  const [isInactive, setIsInactive] = useState(false);

  // Handle inactive manager errors
  const handleInactiveManager = useCallback((error: unknown) => {
    if (error instanceof StoreApiError && error.code === "MANAGER_INACTIVE") {
      setIsInactive(true);
      setStore(null);
      setProducts([]);
      setShowApplicationForm(false);
      setShowResubmitForm(false);
      setFormData(initialForm);

      return true;
    }

    return false;
  }, []);

  // Load manager store and products
  const loadStore = useCallback(async (email: string) => {
    const currentStore = await getMyStore(email);

    setStore(currentStore);

    setFormData({
      storeName: currentStore.storeName || "",
      description: currentStore.description || "",
      address: currentStore.address || "",
      phone: currentStore.phone || "",
    });

    if (currentStore.status === "approved") {
      const storeProducts = await getStoreProducts(currentStore._id);
      setProducts(storeProducts);
    } else {
      setProducts([]);
    }
  }, []);

  // Initialize page
  useEffect(() => {
    let mounted = true;

    async function initialize() {
      try {
        const session = await getCurrentSession();
        const email = session?.user?.email;

        if (!email) {
          throw new Error("Please log in to manage your store.");
        }

        if (!mounted) return;

        setManagerEmail(email);

        await loadStore(email);
      } catch (error) {
        if (!mounted) return;

        if (handleInactiveManager(error)) return;

        const message =
          error instanceof Error ? error.message.toLowerCase() : "";

        // Manager has not applied yet
        if (
          message.includes("not found") ||
          message.includes("no store") ||
          message.includes("no application")
        ) {
          setStore(null);
          setProducts([]);
          return;
        }

        toast.error(
          error instanceof Error ? error.message : "Failed to load your store.",
        );
      } finally {
        if (mounted) setLoading(false);
      }
    }

    initialize();

    return () => {
      mounted = false;
    };
  }, [loadStore, handleInactiveManager]);

  // Handle form input
  function handleInputChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Submit new store application
  async function handleApplicationSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isInactive) return;

    if (!managerEmail) {
      toast.error("Your session could not be verified. Please log in again.");
      return;
    }

    if (
      !formData.storeName.trim() ||
      !formData.address.trim() ||
      !formData.phone.trim()
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const payload: ApplyStoreInput = {
      managerEmail,
      storeName: formData.storeName.trim(),
      description: formData.description.trim(),
      address: formData.address.trim(),
      phone: formData.phone.trim(),
    };

    try {
      setSubmitting(true);

      const newStore = await applyForStore(payload);

      setStore(newStore);
      setProducts([]);
      setShowApplicationForm(false);
      setFormData(initialForm);

      toast.success("Store application submitted successfully.");
    } catch (error) {
      if (handleInactiveManager(error)) return;

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to submit store application.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Resubmit rejected application
  async function handleResubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isInactive || !managerEmail || !store) return;

    if (
      !formData.storeName.trim() ||
      !formData.address.trim() ||
      !formData.phone.trim()
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }

    const payload: UpdateStoreInput = {
      storeName: formData.storeName.trim(),
      description: formData.description.trim(),
      address: formData.address.trim(),
      phone: formData.phone.trim(),
    };

    try {
      setSubmitting(true);

      const updatedStore = await resubmitStoreApplication(
        managerEmail,
        payload,
      );

      setStore(updatedStore);
      setShowResubmitForm(false);

      toast.success("Your application has been resubmitted.");
    } catch (error) {
      if (handleInactiveManager(error)) return;

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to resubmit your application.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Refresh store information
  async function handleRefresh() {
    if (isInactive || !managerEmail) return;

    try {
      setLoading(true);

      await loadStore(managerEmail);

      toast.success("Store information refreshed.");
    } catch (error) {
      if (handleInactiveManager(error)) return;

      toast.error(
        error instanceof Error ? error.message : "Failed to refresh store.",
      );
    } finally {
      setLoading(false);
    }
  }

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Block inactive manager
 if (isInactive) {
   return (
     <div className="flex min-h-[60vh] items-center justify-center p-4">
       <Card className="w-full max-w-md text-center">
         <CardHeader className="items-center">
           <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
             <ShieldAlert className="h-7 w-7 text-destructive" />
           </div>
           <CardTitle className="text-2xl text-destructive">
             Account Inactive
           </CardTitle>

           <CardDescription>
             Your account has been deactivated. You cannot manage your store or
             products until your account is reactivated by the admin.
           </CardDescription>
         </CardHeader>

         <CardContent>
           <Link
             href="/dashboard/manager"
             className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700">
             <ArrowLeft className="h-4 w-4" />
             Back to Dashboard
           </Link>
         </CardContent>
       </Card>
     </div>
   );
 }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Store</h1>

          <p className="text-sm text-muted-foreground">
            Manage your store application and products.
          </p>
        </div>

        {store && (
          <Button
            type="button"
            variant="outline"
            onClick={handleRefresh}
            disabled={loading}>
            Refresh
          </Button>
        )}
      </div>

      {/* No store application */}
      {!store && (
        <Card>
          <CardHeader>
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <StoreIcon className="h-6 w-6 text-primary" />
            </div>

            <CardTitle>Open Your Store</CardTitle>

            <CardDescription>
              Apply to become a store manager and start selling on GreenBasket.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {!showApplicationForm ? (
              <Button
                type="button"
                onClick={() => setShowApplicationForm(true)}>
                <StoreIcon className="mr-2 h-4 w-4" />
                Add Store
              </Button>
            ) : (
              <div className="space-y-4">
                <StoreApplicationForm
                  formData={formData}
                  submitting={submitting}
                  onChange={handleInputChange}
                  onSubmit={handleApplicationSubmit}
                  submitLabel="Submit Store Application"
                />

                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => {
                    setShowApplicationForm(false);
                    setFormData(initialForm);
                  }}>
                  Cancel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Pending application */}
      {store?.status === "pending" && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle>{store.storeName}</CardTitle>

              <Badge variant="secondary">
                <Clock className="mr-1 h-3 w-3" />
                Pending Approval
              </Badge>
            </div>

            <CardDescription>
              Your store application has been submitted and is waiting for admin
              approval.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-3 text-sm">
            <p>
              <span className="font-medium">Description:</span>{" "}
              {store.description || "Not provided"}
            </p>

            <p className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              {store.address}
            </p>

            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              {store.phone}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Rejected application */}
      {store?.status === "rejected" && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle>{store.storeName}</CardTitle>

              <Badge variant="destructive">
                <AlertCircle className="mr-1 h-3 w-3" />
                Rejected
              </Badge>
            </div>

            <CardDescription>
              Your application was rejected. Review the reason and update your
              application before resubmitting.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {store.rejectionReason && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                <p className="mb-1 text-sm font-semibold text-destructive">
                  Rejection reason
                </p>

                <p className="text-sm">{store.rejectionReason}</p>
              </div>
            )}

            {!showResubmitForm ? (
              <Button
                type="button"
                onClick={() => {
                  setFormData({
                    storeName: store.storeName,
                    description: store.description || "",
                    address: store.address,
                    phone: store.phone,
                  });

                  setShowResubmitForm(true);
                }}>
                Edit Application
              </Button>
            ) : (
              <>
                <StoreApplicationForm
                  formData={formData}
                  submitting={submitting}
                  onChange={handleInputChange}
                  onSubmit={handleResubmit}
                  submitLabel="Resubmit Application"
                />

                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => setShowResubmitForm(false)}>
                  Cancel
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Approved store */}
      {store?.status === "approved" && (
        <>
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {store.storeName}
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  </CardTitle>

                  <CardDescription>
                    Your store is approved and active.
                  </CardDescription>
                </div>

                <Badge className="bg-green-600 hover:bg-green-700">
                  Approved
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-muted-foreground">Manager email</p>
                <p className="font-medium">{store.managerEmail}</p>
              </div>

              <div>
                <p className="text-muted-foreground">Phone</p>
                <p className="font-medium">{store.phone}</p>
              </div>

              <div>
                <p className="text-muted-foreground">Address</p>
                <p className="font-medium">{store.address}</p>
              </div>

              <div>
                <p className="text-muted-foreground">Total products</p>
                <p className="font-medium">{products.length}</p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-muted-foreground">Description</p>

                <p className="font-medium">
                  {store.description || "No description provided."}
                </p>
              </div>
            </CardContent>
          </Card>

          <StoreManagerProducts products={products} setProducts={setProducts} />
        </>
      )}
    </div>
  );
}

interface StoreApplicationFormProps {
  formData: StoreFormData;
  submitting: boolean;

  onChange: (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;

  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  submitLabel: string;
}

function StoreApplicationForm({
  formData,
  submitting,
  onChange,
  onSubmit,
  submitLabel,
}: StoreApplicationFormProps) {
  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-4">
      <div className="space-y-2">
        <Label htmlFor="storeName">Store name *</Label>

        <Input
          id="storeName"
          name="storeName"
          placeholder="Enter your store name"
          value={formData.storeName}
          onChange={onChange}
          required
          maxLength={100}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>

        <Textarea
          id="description"
          name="description"
          placeholder="Tell customers about your store"
          value={formData.description}
          onChange={onChange}
          rows={4}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Store address *</Label>

        <Input
          id="address"
          name="address"
          placeholder="Enter your store address"
          value={formData.address}
          onChange={onChange}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Phone number *</Label>

        <Input
          id="phone"
          name="phone"
          type="tel"
          placeholder="Enter your phone number"
          value={formData.phone}
          onChange={onChange}
          required
        />
      </div>

      <Button type="submit" disabled={submitting}>
        {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}

        {submitLabel}
      </Button>
    </form>
  );
}
