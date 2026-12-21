"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";
import { createProduct } from "@/lib/manager/product-api";
import { ArrowLeft, ImagePlus, Loader2, Plus, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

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

export default function AddProductPage() {
  const router = useRouter();

  const [store, setStore] = useState<Store | null>(null);
  const [managerEmail, setManagerEmail] = useState("");
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isInactive, setIsInactive] = useState(false);

  // Load manager and approved store
  useEffect(() => {
    const loadStore = async () => {
      try {
        const { data: session, error } = await authClient.getSession();

        if (error || !session?.user?.email) {
          toast.error("Please log in to continue.");
          router.replace("/login");
          return;
        }

        const email = session.user.email;
        setManagerEmail(email);

        const response = await fetch(
          `${API_URL}/api/stores/my/${encodeURIComponent(email)}`,
          { cache: "no-store", credentials: "include" },
        );

        const result: ApiResponse<Store> = await response.json();

        if (response.status === 403) {
          setIsInactive(true);
          return;
        }

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load your store.");
        }

        if (result.data.status !== "approved") {
          toast.error("Your store must be approved before adding products.");
          router.replace("/dashboard/manager/my-store");
          return;
        }

        setStore(result.data);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Something went wrong.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadStore();
  }, [router]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!store || !managerEmail) {
      toast.error("Store information is not available.");
      return;
    }

    const price = Number(form.price);
    const discount = Number(form.discount);
    const stock = Number(form.stock);

    if (!Number.isFinite(price) || price < 0) {
      toast.error("Please enter a valid price.");
      return;
    }

    if (!Number.isFinite(discount) || discount < 0 || discount > price) {
      toast.error("Discount must be between 0 and the product price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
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
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to add product.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }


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

  if (!store) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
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
            Add a new grocery product to {store.storeName}.
          </p>
        </div>

        <div className="rounded-lg bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
          {store.storeName}
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border bg-card p-5 shadow-sm sm:p-7">
        {/* Basic Information */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Product Information</h2>
            <p className="text-sm text-muted-foreground">
              Enter the basic details of your product.
            </p>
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
                className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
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
                className="w-full resize-none rounded-lg border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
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
                className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-green-600">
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
                className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-green-600">
                {[
                  "kg",
                  "g",
                  "liter",
                  "ml",
                  "piece",
                  "dozen",
                  "pack",
                  "box",
                ].map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <div className="border-t" />

        {/* Image URL */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Product Image</h2>
            <p className="text-sm text-muted-foreground">
              Paste a publicly accessible image URL.
            </p>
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
                className="w-full rounded-lg border bg-background py-2.5 pl-10 pr-3 text-sm outline-none focus:border-green-600"
              />
            </div>

            {form.imageUrl && (
              <div className="mt-3">
                <p className="mb-2 text-xs text-muted-foreground">
                  Image preview
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={form.imageUrl}
                  alt="Product preview"
                  className="h-40 w-40 rounded-lg border object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  onLoad={(e) => {
                    e.currentTarget.style.display = "block";
                  }}
                />
              </div>
            )}
          </div>
        </section>

        <div className="border-t" />

        {/* Pricing and Stock */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Pricing & Inventory</h2>
            <p className="text-sm text-muted-foreground">
              Set the product price, discount, and available stock.
            </p>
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
                className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-green-600"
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
                className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-green-600"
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
                className="w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none focus:border-green-600"
              />
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Enter a fixed discount amount in BDT. The final price cannot be
            negative.
          </p>
          <p className="text-xs text-muted-foreground">
            Products with zero stock will automatically be marked unavailable.
            Discount is calculated as a percentage of the original price.
          </p>
        </section>

        <div className="border-t" />

        {/* Submit */}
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
