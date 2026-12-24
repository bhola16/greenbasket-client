"use client";

import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Plus,
  RotateCw,
  ShieldAlert,
  Store as StoreIcon,
} from "lucide-react";

import Link from "next/link";

import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import { toast } from "sonner";

import { getCurrentSession } from "@/lib/auth-api";

import {
  applyForStore,
  getMyStore,
  resubmitStoreApplication,
  StoreApiError,
  type ApplyStoreInput,
  type Store,
  type UpdateStoreInput,
} from "@/lib/manager/store-api";

import { getStoreProducts, type Product } from "@/lib/manager/product-api";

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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

const initialForm = {
  storeName: "",
  description: "",
  address: "",
  phone: "",
};

type StoreFormData = typeof initialForm;

function MyStoreSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>

        <Skeleton className="h-10 w-28" />
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Skeleton className="h-12 w-12 rounded-xl" />

            <div className="space-y-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-48" />
            </div>
          </div>
        </CardHeader>

        <CardContent className="grid gap-5 sm:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-40" />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <Card key={item}>
            <CardContent className="flex items-center justify-between p-5">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-12" />
                <Skeleton className="h-3 w-28" />
              </div>

              <Skeleton className="h-12 w-12 rounded-xl" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-56" />
        </CardHeader>

        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />

          {[1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="flex items-center gap-4 rounded-xl border p-4">
              <Skeleton className="h-14 w-14 rounded-lg" />

              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-24" />
              </div>

              <Skeleton className="h-8 w-20" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default function MyStorePage() {
  const [managerEmail, setManagerEmail] = useState("");

  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);

  const [formData, setFormData] = useState<StoreFormData>(initialForm);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [showApplicationForm, setShowApplicationForm] = useState(false);

  const [showResubmitForm, setShowResubmitForm] = useState(false);

  const [isInactive, setIsInactive] = useState(false);

  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Handle inactive manager account
  const handleInactiveManager = useCallback((err: unknown) => {
    if (err instanceof StoreApiError && err.code === "MANAGER_INACTIVE") {
      setIsInactive(true);
      setStore(null);
      setProducts([]);
      setError("");

      setShowApplicationForm(false);
      setShowResubmitForm(false);
      setFormData(initialForm);

      return true;
    }

    return false;
  }, []);

  // Load store and products
  const loadStore = useCallback(async () => {
    let currentStore: Store;

    try {
      currentStore = await getMyStore();
    } catch (err) {
      const message = err instanceof Error ? err.message.toLowerCase() : "";

      const isNotFound =
        err instanceof StoreApiError && err.code === "STORE_NOT_FOUND";

      if (
        isNotFound ||
        message.includes("not found") ||
        message.includes("no store") ||
        message.includes("no application")
      ) {
        setStore(null);
        setProducts([]);
        return;
      }

      throw err;
    }

    const storeProducts =
      currentStore.status === "approved"
        ? await getStoreProducts(currentStore._id)
        : [];

    setStore(currentStore);
    setProducts(storeProducts);

    setFormData({
      storeName: currentStore.storeName || "",
      description: currentStore.description || "",
      address: currentStore.address || "",
      phone: currentStore.phone || "",
    });
  }, []);

  // Initialize page
  useEffect(() => {
    let mounted = true;

    async function initialize() {
      try {
        setLoading(true);
        setError("");
        setIsInactive(false);

        const session = await getCurrentSession();

        if (!mounted) return;

        const email = session?.user?.email;

        if (!email) {
          throw new Error("Please log in to manage your store.");
        }

        setManagerEmail(email);

        await loadStore();
      } catch (err) {
        if (!mounted) return;

        if (handleInactiveManager(err)) return;

        const message =
          err instanceof Error ? err.message : "Failed to load your store.";

        setError(message);

        toast.error(message);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void initialize();

    return () => {
      mounted = false;
    };
  }, [loadStore, handleInactiveManager, retryCount]);

  // Form input
  function handleInputChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function validateForm() {
    if (
      !formData.storeName.trim() ||
      !formData.address.trim() ||
      !formData.phone.trim()
    ) {
      toast.error("Please fill in all required fields.");
      return false;
    }

    if (!managerEmail) {
      toast.error("Your session has expired. Please log in again.");
      return false;
    }

    return true;
  }

  // Submit store application
  async function handleApplicationSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isInactive || submitting || !validateForm()) return;

    const payload: ApplyStoreInput = {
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
    } catch (err) {
      if (handleInactiveManager(err)) return;

      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to submit store application.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Resubmit rejected application
  async function handleResubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isInactive || submitting || !store || !validateForm()) {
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

      const updatedStore = await resubmitStoreApplication(payload);

      setStore(updatedStore);
      setShowResubmitForm(false);

      toast.success("Store application resubmitted successfully.");
    } catch (err) {
      if (handleInactiveManager(err)) return;

      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to resubmit your application.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Refresh store
  async function handleRefresh() {
    if (isInactive || refreshing || !managerEmail) return;

    try {
      setRefreshing(true);
      setError("");

      await loadStore();

      toast.success("Store information refreshed.");
    } catch (err) {
      if (handleInactiveManager(err)) return;

      const message =
        err instanceof Error ? err.message : "Failed to refresh store.";

      setError(message);

      toast.error(message);
    } finally {
      setRefreshing(false);
    }
  }

  // Loading
  if (loading) {
    return <MyStoreSkeleton />;
  }

  // Inactive manager
  if (isInactive) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader className="items-center">
            <div className="flex mx-auto h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <ShieldAlert className="h-8 w-8 text-destructive" />
            </div>

            <CardTitle className="text-2xl text-destructive">
              Account Inactive
            </CardTitle>

            <CardDescription>
              Your account has been deactivated. You cannot manage your store or
              products until an admin reactivates your account.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Button
              nativeButton={false}
              render={<Link href="/dashboard/manager" />}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // API error / Failed to fetch UI
  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4">
        <Card className="relative w-full max-w-md overflow-hidden text-center">
          <CardHeader className="items-center">
            <div className="mx-auto flex ring-8 h-20 w-20 items-center justify-center rounded-full bg-red-100 text-red-600 ring-red-50 dark:bg-red-950 dark:text-red-400 dark:ring-red-950/50 ">
              <AlertCircle className="h-10 w-10" />
            </div>

            <CardTitle className="text-2xl">Failed to Load Store</CardTitle>

            <CardDescription className="leading-relaxed">
              {error.toLowerCase().includes("fetch")
                ? "Unable to connect to the server. Please check your internet connection and try again."
                : error}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-wrap justify-center gap-3">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/manager" />}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Dashboard
            </Button>

            <Button
              type="button"
              onClick={() => {
                setError("");
                setRetryCount((previous) => previous + 1);
              }}>
              <RotateCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            My Store
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Manage your store application and products.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={handleRefresh}
          disabled={refreshing || submitting}>
          <RotateCw
            className={`mr-2 h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />

          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {/* No store application */}
      {!store && (
        <Card>
          <CardHeader className="items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-950">
              <StoreIcon className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>

            <CardTitle className="text-xl">Open Your Store</CardTitle>

            <CardDescription className="max-w-md">
              Apply to become a store manager and start selling grocery products
              on GreenBasket.
            </CardDescription>
          </CardHeader>

          <CardContent>
            {!showApplicationForm ? (
              <div className="flex justify-center">
                <Button
                  type="button"
                  onClick={() => {
                    setFormData(initialForm);
                    setShowApplicationForm(true);
                  }}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Store
                </Button>
              </div>
            ) : (
              <div className="mx-auto max-w-2xl">
                <StoreApplicationForm
                  formData={formData}
                  submitting={submitting}
                  onChange={handleInputChange}
                  onSubmit={handleApplicationSubmit}
                  submitLabel="Submit Store Application"
                  onCancel={() => {
                    setShowApplicationForm(false);
                    setFormData(initialForm);
                  }}
                />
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
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-100 dark:bg-yellow-950">
                  <Clock className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                </div>

                <CardTitle className="text-xl">{store.storeName}</CardTitle>
              </div>

              <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 dark:bg-yellow-950 dark:text-yellow-400">
                <Clock className="mr-1 h-3 w-3" />
                Pending Approval
              </Badge>
            </div>

            <CardDescription>
              Your store application is waiting for admin approval.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <StoreDetails store={store} />

            <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-900 dark:bg-yellow-950/30">
              <p className="flex items-center gap-2 text-sm font-semibold text-yellow-700 dark:text-yellow-400">
                <Clock className="h-4 w-4" />
                Waiting for Admin Review
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                You can manage products after your store application is
                approved.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Rejected application */}
      {store?.status === "rejected" && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10">
                  <AlertCircle className="h-6 w-6 text-destructive" />
                </div>

                <CardTitle className="text-xl">{store.storeName}</CardTitle>
              </div>

              <Badge variant="destructive">
                <AlertCircle className="mr-1 h-3 w-3" />
                Rejected
              </Badge>
            </div>

            <CardDescription>
              Review the rejection reason and update your application before
              resubmitting.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {store.rejectionReason && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4">
                <p className="mb-1 text-sm font-semibold text-destructive">
                  Rejection Reason
                </p>

                <p className="text-sm">{store.rejectionReason}</p>
              </div>
            )}

            {!showResubmitForm ? (
              <>
                <StoreDetails store={store} />

                <Button
                  type="button"
                  onClick={() => {
                    setFormData({
                      storeName: store.storeName || "",
                      description: store.description || "",
                      address: store.address || "",
                      phone: store.phone || "",
                    });

                    setShowResubmitForm(true);
                  }}>
                  Edit Application
                </Button>
              </>
            ) : (
              <StoreApplicationForm
                formData={formData}
                submitting={submitting}
                onChange={handleInputChange}
                onSubmit={handleResubmit}
                submitLabel="Resubmit Application"
                onCancel={() => setShowResubmitForm(false)}
              />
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
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 dark:bg-green-950">
                    <StoreIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>

                  <div>
                    <CardTitle className="flex items-center gap-2 text-xl">
                      {store.storeName}

                      <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </CardTitle>

                    <CardDescription className="mt-1">
                      Your store is approved and active.
                    </CardDescription>
                  </div>
                </div>

                <Badge className="bg-green-600 p-3 text-white hover:bg-green-700">
                  <CheckCircle2 className="mr-1 h-3 w-3" />
                  Approved
                </Badge>
              </div>
            </CardHeader>

            <CardContent>
              <StoreDetails store={store} />
            </CardContent>
          </Card>

          {/* Product inventory */}
          <StoreManagerProducts products={products} setProducts={setProducts} />
        </>
      )}
    </div>
  );
}

// Store information
function StoreDetails({ store }: { store: Store }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="space-y-1">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Mail className="h-4 w-4" />
          Manager Email
        </p>

        <p className="break-all text-sm font-medium">{store.managerEmail}</p>
      </div>

      <div className="space-y-1">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Phone className="h-4 w-4" />
          Phone Number
        </p>

        <p className="text-sm font-medium">{store.phone}</p>
      </div>

      <div className="space-y-1 sm:col-span-2">
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          Store Address
        </p>

        <p className="break-words text-sm font-medium">{store.address}</p>
      </div>

      <div className="space-y-1 sm:col-span-2">
        <p className="text-sm text-muted-foreground">Description</p>

        <p className="whitespace-pre-wrap break-words text-sm font-medium">
          {store.description || "No description provided."}
        </p>
      </div>
    </div>
  );
}

// Store application form
interface StoreApplicationFormProps {
  formData: StoreFormData;
  submitting: boolean;

  onChange: (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;

  onSubmit: (event: FormEvent<HTMLFormElement>) => void;

  submitLabel: string;
  onCancel: () => void;
}

function StoreApplicationForm({
  formData,
  submitting,
  onChange,
  onSubmit,
  submitLabel,
  onCancel,
}: StoreApplicationFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5 rounded-xl border bg-card p-4 sm:p-6">
      <div className="space-y-2">
        <Label htmlFor="storeName">Store Name *</Label>

        <Input
          id="storeName"
          name="storeName"
          placeholder="Enter your store name"
          value={formData.storeName}
          onChange={onChange}
          required
          maxLength={100}
          disabled={submitting}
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
          maxLength={1000}
          disabled={submitting}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Store Address *</Label>

        <Input
          id="address"
          name="address"
          placeholder="Enter your store address"
          value={formData.address}
          onChange={onChange}
          required
          disabled={submitting}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Phone Number *</Label>

        <Input
          id="phone"
          name="phone"
          type="tel"
          placeholder="Enter your phone number"
          value={formData.phone}
          onChange={onChange}
          required
          disabled={submitting}
        />
      </div>

      <div className="flex flex-col-reverse gap-3 border-t pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          disabled={submitting}
          onClick={onCancel}>
          Cancel
        </Button>

        <Button type="submit" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}
