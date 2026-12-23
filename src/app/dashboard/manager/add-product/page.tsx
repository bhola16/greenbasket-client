"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api-fetch";
import { authClient } from "@/lib/auth-client";
import { createProduct } from "@/lib/manager/product-api";

import {
  AlertCircle,
  ArrowLeft,
  CircleDollarSign,
  ImageOff,
  ImagePlus,
  Loader2,
  Package,
  Plus,
  RotateCw,
  ShieldAlert,
  Store as StoreIcon,
} from "lucide-react";

interface Store {
  _id: string;
  storeName: string;
  managerEmail: string;
  status: "pending" | "approved" | "rejected";
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

const categories = [
  "Fruits",
  "Vegetables",
  "Dairy",
  "Meat",
  "Fish",
  "Bakery",
  "Beverages",
  "Snacks",
  "Rice & Grains",
  "Cooking Essentials",
  "Frozen Foods",
  "Other",
];

const units = ["kg", "g", "liter", "ml", "piece", "dozen", "pack", "box"];

const initialForm = {
  name: "",
  description: "",
  imageUrl: "",
  category: "",
  price: "",
  unit: "kg",
  discount: "0",
  stock: "",
};

const inputClass =
  "w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:focus:ring-green-900";

function AddProductSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-9 w-52" />
          <Skeleton className="h-4 w-64" />
        </div>

        <Skeleton className="h-10 w-32 rounded-lg" />
      </div>

      <div className="space-y-6 rounded-xl border bg-card p-5 sm:p-7">
        <div className="space-y-4">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />

          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-11 w-full" />
          </div>

          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-28 w-full" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2].map((item) => (
              <div key={item} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-11 w-full" />
              </div>
            ))}
          </div>
        </div>

        <div className="border-t" />

        <div className="space-y-4">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-56" />
          <Skeleton className="h-11 w-full" />
        </div>

        <div className="border-t" />

        <div className="space-y-4">
          <Skeleton className="h-6 w-44" />

          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-11 w-full" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-36" />
        </div>
      </div>
    </div>
  );
}

export default function AddProductPage() {
  const router = useRouter();

  const [store, setStore] = useState<Store | null>(null);
  const [managerEmail, setManagerEmail] = useState("");
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isInactive, setIsInactive] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [imageError, setImageError] = useState(false);

  // Load manager and approved store
  useEffect(() => {
    let cancelled = false;

    const loadStore = async () => {
      try {
        setLoading(true);
        setError("");
        setIsInactive(false);

        const { data: session, error: sessionError } =
          await authClient.getSession();

        if (cancelled) return;

        if (sessionError || !session?.user?.email) {
          toast.error("Please log in to continue.");
          router.replace("/login");
          return;
        }

        const email = session.user.email;
        setManagerEmail(email);

        const response = await apiFetch("/api/stores/my", {
          method: "GET",
          cache: "no-store",
        });

        if (cancelled) return;

        if (response.status === 403) {
          setIsInactive(true);
          return;
        }

        const result: ApiResponse<Store> = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load your store.");
        }

        if (!result.data) {
          throw new Error("Store information is not available.");
        }

        if (result.data.status !== "approved") {
          toast.error("Your store must be approved before adding products.");
          router.replace("/dashboard/manager/my-store");
          return;
        }

        setStore(result.data);
      } catch (err) {
        if (cancelled) return;

        const message =
          err instanceof Error ? err.message : "Something went wrong.";

        setError(message);
        toast.error(message);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadStore();

    return () => {
      cancelled = true;
    };
  }, [router, retryCount]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    if (name === "imageUrl") {
      setImageError(false);
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const isValidImageUrl = (value: string) => {
    try {
      const url = new URL(value.trim());
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  };

  const price = Number(form.price);
  const discount = Number(form.discount);

  const finalPrice =
    Number.isFinite(price) && Number.isFinite(discount)
      ? Math.max(0, price - discount)
      : 0;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (submitting) return;

    if (!store || !managerEmail) {
      toast.error("Store information is not available.");
      return;
    }

    if (!form.name.trim() || !form.description.trim()) {
      toast.error("Please enter the product name and description.");
      return;
    }

    if (!form.category || !form.unit) {
      toast.error("Please select a category and selling unit.");
      return;
    }

    if (!isValidImageUrl(form.imageUrl)) {
      toast.error("Please enter a valid image URL.");
      return;
    }

    if (imageError) {
      toast.error("Please provide a working product image URL.");
      return;
    }

    const stock = Number(form.stock);

    if (!form.price.trim() || !Number.isFinite(price) || price < 0) {
      toast.error("Please enter a valid price.");
      return;
    }

    if (!Number.isFinite(discount) || discount < 0 || discount > price) {
      toast.error("Discount must be between 0 and the product price.");
      return;
    }

    if (!form.stock.trim() || !Number.isInteger(stock) || stock < 0) {
      toast.error("Stock must be a valid non-negative whole number.");
      return;
    }

    try {
      setSubmitting(true);

      await createProduct({
        storeId: store._id,
        storeName: store.storeName,
        managerEmail,
        name: form.name.trim(),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
        category: form.category,
        price,
        unit: form.unit,
        discount,
        stock,
      });

      toast.success("Product added successfully!");

      setForm(initialForm);

      router.push("/dashboard/manager/my-store");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to add product.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Loading state
  if (loading) {
    return <AddProductSkeleton />;
  }

  // Inactive account
  if (isInactive) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardHeader className="items-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <ShieldAlert className="h-8 w-8 text-destructive" />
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

  // API error / Failed to fetch UI
  if (error || !store) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-4">
        <Card className="w-full max-w-md overflow-hidden text-center shadow-sm">
          {/* <div className="h-1 w-full bg-red-500" /> */}

          <CardHeader className="items-center space-y-3 px-6 pt-8 text-center">
            <div className="relative mb-3">
              <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-red-100 text-red-600 ring-8 ring-red-50 dark:bg-red-950 dark:text-red-400 dark:ring-red-950/50">
                <AlertCircle className="size-12" strokeWidth={1.5} />
              </div>
            </div>

            <CardTitle className="text-2xl">Unable to Load Store</CardTitle>

            <CardDescription className="leading-relaxed">
              {error.toLowerCase().includes("fetch")
                ? "Failed to connect to the server. Please check your internet connection and try again."
                : error || "Store information is not available."}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-wrap justify-center gap-3">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/manager/my-store" />}>
              <ArrowLeft className="size-4" />
              My Store
            </Button>

            <Button
              className="bg-green-600 hover:bg-green-700"
              onClick={() => {
                setError("");
                setLoading(true);
                setRetryCount((prev) => prev + 1);
              }}>
              <RotateCw className="size-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl sm:mb-18 space-y-6 p-4 sm:p-2">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/manager/my-store"
            className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-green-600">
            <ArrowLeft className="h-4 w-4" />
            Back to My Store
          </Link>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Add New Product
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Add a new grocery product to your store.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2 text-sm font-medium text-green-700 dark:bg-green-950 dark:text-green-400">
          <StoreIcon className="h-4 w-4" />
          {store.storeName}
        </div>
      </div>

      {/* Product Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border bg-card p-5 shadow-sm sm:p-7">
        {/* Basic Information */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-950">
              <Package className="h-5 w-5 text-green-600" />
            </div>

            <div>
              <h2 className="text-lg font-semibold">Product Information</h2>

              <p className="text-sm text-muted-foreground">
                Enter the basic details of your product.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="name" className="text-sm font-medium">
                Product Name *
              </label>

              <input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Fresh Red Apple"
                required
                maxLength={100}
                className={inputClass}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="description" className="text-sm font-medium">
                Description *
              </label>

              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your product..."
                rows={4}
                required
                maxLength={1000}
                className={`${inputClass} resize-none`}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="category" className="text-sm font-medium">
                Category *
              </label>

              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className={inputClass}>
                <option value="">Select category</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="unit" className="text-sm font-medium">
                Selling Unit *
              </label>

              <select
                id="unit"
                name="unit"
                value={form.unit}
                onChange={handleChange}
                required
                className={inputClass}>
                {units.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <div className="border-t" />

        {/* Product Image */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-950">
              <ImagePlus className="h-5 w-5 text-green-600" />
            </div>

            <div>
              <h2 className="text-lg font-semibold">Product Image</h2>

              <p className="text-sm text-muted-foreground">
                Paste a publicly accessible image URL.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="imageUrl" className="text-sm font-medium">
              Image URL *
            </label>

            <div className="relative">
              <ImagePlus className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

              <input
                id="imageUrl"
                name="imageUrl"
                type="url"
                value={form.imageUrl}
                onChange={handleChange}
                placeholder="https://example.com/product-image.jpg"
                required
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>

          {isValidImageUrl(form.imageUrl) && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Image Preview</p>

              {imageError ? (
                <div className="flex h-40 w-40 flex-col items-center justify-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 text-destructive">
                  <ImageOff className="h-7 w-7" />
                  <span className="text-xs">Invalid image</span>
                </div>
              ) : (
                <div className="relative h-40 w-40 overflow-hidden rounded-lg border">
                  <Image
                    key={form.imageUrl.trim()}
                    src={form.imageUrl.trim()}
                    alt="Product preview"
                    fill
                    unoptimized
                    className="object-cover"
                    onError={() => setImageError(true)}
                  />
                </div>
              )}
            </div>
          )}
        </section>

        <div className="border-t" />

        {/* Pricing and Inventory */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-950">
              <CircleDollarSign className="h-5 w-5 text-green-600" />
            </div>

            <div>
              <h2 className="text-lg font-semibold">Pricing & Inventory</h2>

              <p className="text-sm text-muted-foreground">
                Set the product price, discount, and stock.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <label htmlFor="price" className="text-sm font-medium">
                Price (৳) *
              </label>

              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="250"
                required
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="discount" className="text-sm font-medium">
                Discount Amount (৳)
              </label>

              <input
                id="discount"
                name="discount"
                type="number"
                min="0"
                max={form.price || undefined}
                step="0.01"
                value={form.discount}
                onChange={handleChange}
                placeholder="30"
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="stock" className="text-sm font-medium">
                Stock Quantity *
              </label>

              <input
                id="stock"
                name="stock"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={handleChange}
                placeholder="50"
                required
                className={inputClass}
              />
            </div>
          </div>

          {/* Price Preview */}
          {form.price && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950/30">
              <p className="text-sm text-muted-foreground">
                Final Selling Price
              </p>

              <div className="mt-1 flex items-center gap-3">
                <span className="text-2xl font-bold text-green-700 dark:text-green-400">
                  ৳{finalPrice.toFixed(2)}
                </span>

                {discount > 0 && (
                  <span className="text-sm text-muted-foreground line-through">
                    ৳{price.toFixed(2)}
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="space-y-1 text-xs text-muted-foreground">
            <p>• Enter a fixed discount amount in BDT.</p>

            <p>• Discount cannot exceed the original price.</p>

            <p>• Products with zero stock will be marked unavailable.</p>
          </div>
        </section>

        <div className="border-t" />

        {/* Submit Buttons */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href="/dashboard/manager/my-store"
            className="rounded-lg border px-5 py-2.5 text-center text-sm font-medium transition hover:bg-muted">
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Adding Product...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Add Product
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
