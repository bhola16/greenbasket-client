"use client";

import {
  Boxes,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Package,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import type { Product, UpdateProductInput } from "@/lib/manager/product-api";
import { deleteProduct, updateProduct } from "@/lib/manager/product-api";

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

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Textarea } from "@/components/ui/textarea";

interface StoreManagerProductsProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
}

const ITEMS_PER_PAGE = 10;

const categories = [
  "Fruits",
  "Vegetables",
  "Meat & Poultry",
  "Fish & Seafood",
  "Dairy & Eggs",
  "Bakery",
  "Beverages",
  "Snacks & Confectionery",
  "Rice & Grains",
  "Cooking Essentials",
  "Frozen Foods",
  "Other",
];

const units = ["kg", "gram", "piece", "liter", "ml", "pack", "dozen", "box"];

const emptyForm: UpdateProductInput = {
  name: "",
  description: "",
  imageUrl: "",
  category: "",
  price: 0,
  unit: "kg",
  discount: 0,
  stock: 0,
};

type StockFilter = "all" | "in-stock" | "low-stock" | "out-of-stock";

function getFinalPrice(price: number, discount: number) {
  return Math.max(0, price - discount);
}

export default function StoreManagerProducts({
  products,
  setProducts,
}: StoreManagerProductsProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState<UpdateProductInput>(emptyForm);

  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Statistics
  const inStockProducts = products.filter(
    (product) => product.stock > 0,
  ).length;

  const outOfStockProducts = products.filter(
    (product) => product.stock <= 0,
  ).length;

  const discountedProducts = products.filter(
    (product) => product.discount > 0,
  ).length;

  // Search and filters
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "all" || product.category === categoryFilter;

      let matchesStock = true;

      if (stockFilter === "in-stock") {
        matchesStock = product.stock > 0;
      }

      if (stockFilter === "low-stock") {
        matchesStock = product.stock > 0 && product.stock <= 10;
      }

      if (stockFilter === "out-of-stock") {
        matchesStock = product.stock <= 0;
      }

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, search, categoryFilter, stockFilter]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE),
  );

  const page = Math.min(currentPage, totalPages);

  const paginatedProducts = filteredProducts.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  const hasFilters =
    search.trim() !== "" || categoryFilter !== "all" || stockFilter !== "all";

  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter, stockFilter]);

  function clearFilters() {
    setSearch("");
    setCategoryFilter("all");
    setStockFilter("all");
    setCurrentPage(1);
  }

  function openEditDialog(product: Product) {
    setEditingProduct(product);

    setFormData({
      name: product.name,
      description: product.description || "",
      imageUrl: product.imageUrl || "",
      category: product.category,
      price: product.price,
      unit: product.unit,
      discount: product.discount || 0,
      stock: product.stock,
    });
  }

  function closeEditDialog() {
    if (updating) return;

    setEditingProduct(null);
    setFormData(emptyForm);
  }

  function handleFormChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        name === "price" || name === "discount" || name === "stock"
          ? value === ""
            ? 0
            : Number(value)
          : value,
    }));
  }

  async function handleUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingProduct || updating) return;

    if (!formData.name.trim()) {
      toast.error("Product name is required.");
      return;
    }

    if (!formData.category) {
      toast.error("Please select a category.");
      return;
    }

    if (!formData.unit) {
      toast.error("Please select a unit.");
      return;
    }

    if (!Number.isFinite(formData.price) || formData.price <= 0) {
      toast.error("Price must be greater than zero.");
      return;
    }

    if (!Number.isInteger(formData.stock) || formData.stock < 0) {
      toast.error("Stock must be a non-negative whole number.");
      return;
    }

    if (
      !Number.isFinite(formData.discount) ||
      formData.discount < 0 ||
      formData.discount > formData.price
    ) {
      toast.error("Discount must be between 0 and the price.");
      return;
    }

    const payload: UpdateProductInput = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      imageUrl: formData.imageUrl.trim(),
      category: formData.category,
      price: formData.price,
      unit: formData.unit,
      discount: formData.discount,
      stock: formData.stock,
    };

    try {
      setUpdating(true);

      const updatedProduct = await updateProduct(editingProduct._id, payload);

      setProducts((previous) =>
        previous.map((product) =>
          product._id === editingProduct._id ? updatedProduct : product,
        ),
      );

      setEditingProduct(null);
      setFormData(emptyForm);

      toast.success("Product updated successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update product.",
      );
    } finally {
      setUpdating(false);
    }
  }

  async function handleDelete() {
    if (!deletingProduct || deleting) return;

    try {
      setDeleting(true);

      await deleteProduct(deletingProduct._id);

      setProducts((previous) =>
        previous.filter((product) => product._id !== deletingProduct._id),
      );

      setDeletingProduct(null);

      toast.success("Product deleted successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete product.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="space-y-6 sm:mb-15">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
              <ShoppingBag className="h-4 w-4" />
              <span>Store Management</span>
              <span>/</span>
              <span className="font-medium text-foreground">Products</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              My Products
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Manage your inventory, pricing, and product availability.
            </p>
          </div>

          <Button
            nativeButton={false}
            className="w-full sm:w-auto"
            render={<Link href="/dashboard/manager/add-product" />}>
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <OverviewCard
            title="Total Products"
            value={products.length}
            icon={<Package className="h-5 w-5" />}
            description="Products in your store"
            iconClass="bg-primary/10 text-primary"
          />

          <OverviewCard
            title="In Stock"
            value={inStockProducts}
            icon={<ShoppingBag className="h-5 w-5" />}
            description="Products with stock"
            iconClass="bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
          />

          <OverviewCard
            title="Out of Stock"
            value={outOfStockProducts}
            icon={<Boxes className="h-5 w-5" />}
            description="Products needing restock"
            iconClass="bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
          />

          <OverviewCard
            title="On Discount"
            value={discountedProducts}
            icon={<Tags className="h-5 w-5" />}
            description="Discounted products"
            iconClass="bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-400"
          />
        </div>

        {/* Inventory */}
        <Card className="overflow-hidden">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle>Product Inventory</CardTitle>

                <CardDescription className="mt-1">
                  View, search, filter, and manage your products.
                </CardDescription>
              </div>

              <Badge variant="secondary">{products.length} Products</Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            {/* Filters */}
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products..."
                  className="pl-9 pr-9"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <Select
                value={categoryFilter}
                onValueChange={(value) => setCategoryFilter(value ?? "all")}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>

                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={stockFilter}
                onValueChange={(value) =>
                  setStockFilter((value ?? "all") as StockFilter)
                }>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Stock status" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="all">All Stock Status</SelectItem>

                  <SelectItem value="in-stock">In Stock</SelectItem>

                  <SelectItem value="low-stock">Low Stock</SelectItem>

                  <SelectItem value="out-of-stock">Out of Stock</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Results count */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Showing{" "}
                <span className="font-semibold text-foreground">
                  {filteredProducts.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-foreground">
                  {products.length}
                </span>{" "}
                products
              </p>

              {hasFilters && (
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  <X className="mr-2 h-4 w-4" />
                  Clear Filters
                </Button>
              )}
            </div>

            {/* Empty states */}
            {products.length === 0 ? (
              <div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-16 text-center">
                <div className="mb-4 rounded-full bg-primary/10 p-4 text-primary">
                  <Package className="h-8 w-8" />
                </div>

                <h3 className="text-lg font-semibold">No products yet</h3>

                <p className="mt-2 text-sm text-muted-foreground">
                  Add your first product to start selling.
                </p>

                <Button
                  nativeButton={false}
                  className="mt-5"
                  render={<Link href="/dashboard/manager/add-product" />}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Product
                </Button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center rounded-xl border border-dashed px-4 py-14 text-center">
                <Search className="mb-3 h-8 w-8 text-muted-foreground" />

                <h3 className="font-semibold">No matching products</h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  Try changing your search or filters.
                </p>

                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={clearFilters}>
                  Clear Filters
                </Button>
              </div>
            ) : (
              <>
                {/* Desktop table */}
                <div className="hidden overflow-x-auto rounded-xl border lg:block">
                  <table className="w-full min-w-[850px] text-sm">
                    <thead className="bg-muted/50">
                      <tr className="text-left text-muted-foreground">
                        <th className="px-4 py-3">Product</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Price</th>
                        <th className="px-4 py-3">Stock</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y">
                      {paginatedProducts.map((product) => (
                        <tr
                          key={product._id}
                          className="transition-colors hover:bg-muted/30">
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <ProductImage
                                src={product.imageUrl}
                                alt={product.name}
                              />

                              <div>
                                <p className="font-semibold">{product.name}</p>

                                <p className="text-xs text-muted-foreground">
                                  Per {product.unit}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-4">
                            <Badge variant="outline">{product.category}</Badge>
                          </td>

                          <td className="px-4 py-4">
                            <ProductPrice product={product} />
                          </td>

                          <td className="px-4 py-4 font-medium">
                            {product.stock}
                          </td>

                          <td className="px-4 py-4">
                            <StockBadge stock={product.stock} />
                          </td>

                          <td className="px-4 py-4">
                            <ProductActions
                              product={product}
                              onEdit={openEditDialog}
                              onDelete={setDeletingProduct}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile and tablet cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
                  {paginatedProducts.map((product) => (
                    <div
                      key={product._id}
                      className="space-y-4 rounded-xl border bg-card p-4">
                      <div className="flex gap-3">
                        <ProductImage
                          src={product.imageUrl}
                          alt={product.name}
                          size="large"
                        />

                        <div className="min-w-0 flex-1">
                          <h3 className="font-semibold">{product.name}</h3>

                          <div className="mt-2 flex flex-wrap gap-2">
                            <Badge variant="outline">{product.category}</Badge>

                            <StockBadge stock={product.stock} />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between rounded-lg bg-muted/30 p-3">
                        <ProductPrice product={product} />

                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">Stock</p>

                          <p className="font-semibold">{product.stock}</p>
                        </div>
                      </div>

                      <ProductActions
                        product={product}
                        onEdit={openEditDialog}
                        onDelete={setDeletingProduct}
                      />
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                <div className="flex flex-col items-center justify-between gap-3 border-t pt-4 sm:flex-row">
                  <p className="text-sm text-muted-foreground">
                    Showing {(page - 1) * ITEMS_PER_PAGE + 1}–
                    {Math.min(page * ITEMS_PER_PAGE, filteredProducts.length)}{" "}
                    of {filteredProducts.length}
                  </p>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setCurrentPage(page - 1)}>
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>

                    <span className="px-2 text-sm">
                      {page} / {totalPages}
                    </span>

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => setCurrentPage(page + 1)}>
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit dialog */}
      <Dialog
        open={!!editingProduct}
        onOpenChange={(open) => {
          if (!open) closeEditDialog();
        }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>

            <DialogDescription>
              Update product details, pricing, and inventory.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUpdate} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="product-name">Product Name *</Label>

              <Input
                id="product-name"
                name="name"
                value={formData.name}
                onChange={handleFormChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-image">Image URL</Label>

              <Input
                id="product-image"
                name="imageUrl"
                type="url"
                value={formData.imageUrl}
                onChange={handleFormChange}
                placeholder="https://example.com/image.jpg"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Category *</Label>

                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData((previous) => ({
                      ...previous,
                      category: value ?? previous.category,
                    }))
                  }>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>

                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Unit *</Label>

                <Select
                  value={formData.unit}
                  onValueChange={(value) =>
                    setFormData((previous) => ({
                      ...previous,
                      unit: value ?? previous.unit,
                    }))
                  }>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>

                  <SelectContent>
                    {units.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-description">Description</Label>

              <Textarea
                id="product-description"
                name="description"
                value={formData.description}
                onChange={handleFormChange}
                rows={3}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="product-price">Price (৳) *</Label>

                <Input
                  id="product-price"
                  name="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={formData.price}
                  onChange={handleFormChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-discount">Discount (৳)</Label>

                <Input
                  id="product-discount"
                  name="discount"
                  type="number"
                  min="0"
                  max={formData.price}
                  step="0.01"
                  value={formData.discount}
                  onChange={handleFormChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-stock">Stock *</Label>

                <Input
                  id="product-stock"
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={formData.stock}
                  onChange={handleFormChange}
                  required
                />
              </div>
            </div>

            {/* Live price preview */}
            <div className="space-y-3 rounded-xl border p-4">
              <p className="font-semibold">Price Summary</p>

              <ProductPrice product={formData} />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={closeEditDialog}
                disabled={updating}>
                Cancel
              </Button>

              <Button type="submit" disabled={updating}>
                {updating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}

                {updating ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deletingProduct}
        onOpenChange={(open) => {
          if (!open && !deleting) {
            setDeletingProduct(null);
          }
        }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product?</AlertDialogTitle>

            <AlertDialogDescription>
              Are you sure you want to delete{" "}
              <strong>{deletingProduct?.name}</strong>? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>

            <AlertDialogAction
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}>
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}

              {deleting ? "Deleting..." : "Delete Product"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// Statistics card
function OverviewCard({
  title,
  value,
  icon,
  description,
  iconClass,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  description: string;
  iconClass: string;
}) {
  return (
    <Card className="shadow-sm transition-shadow hover:shadow-md">
      <CardContent className="flex items-center justify-between gap-3 p-5">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{title}</p>

          <p className="text-3xl font-bold tracking-tight">{value}</p>

          <p className="text-xs text-muted-foreground">{description}</p>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}

// Price display
function ProductPrice({
  product,
}: {
  product: Pick<Product, "price" | "discount" | "unit">;
}) {
  const discount = product.discount || 0;

  return (
    <div className="space-y-1">
      {discount > 0 && (
        <p className="text-xs text-muted-foreground line-through">
          ৳{product.price.toFixed(2)}
        </p>
      )}

      <p className="font-bold text-green-700 dark:text-green-400">
        ৳{getFinalPrice(product.price, discount).toFixed(2)}
        <span className="ml-1 text-xs font-normal text-muted-foreground">
          / {product.unit}
        </span>
      </p>

      {discount > 0 && (
        <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-400">
          -৳{discount.toFixed(2)}
        </Badge>
      )}
    </div>
  );
}

// Product actions
function ProductActions({
  product,
  onEdit,
  onDelete,
}: {
  product: Product;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        nativeButton={false}
        size="icon"
        variant="ghost"
        title="View product"
        aria-label="View product"
        render={<Link href={`/shop/${product._id}`} />}>
        <Eye className="h-4 w-4" />
      </Button>

      <Button
        size="icon"
        variant="ghost"
        title="Edit product"
        aria-label="Edit product"
        onClick={() => onEdit(product)}>
        <Pencil className="h-4 w-4" />
      </Button>

      <Button
        size="icon"
        variant="ghost"
        title="Delete product"
        aria-label="Delete product"
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => onDelete(product)}>
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

// Stock status
function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) {
    return <Badge variant="destructive">Out of Stock</Badge>;
  }

  if (stock <= 10) {
    return (
      <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-400">
        Low Stock
      </Badge>
    );
  }

  return (
    <Badge className="bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400">
      In Stock
    </Badge>
  );
}

// Product image
function ProductImage({
  src,
  alt,
  size = "small",
}: {
  src?: string;
  alt: string;
  size?: "small" | "large";
}) {
  const [imageError, setImageError] = useState(false);

  const dimensions = size === "large" ? 80 : 52;

  useEffect(() => {
    setImageError(false);
  }, [src]);

  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-xl border bg-muted"
      style={{
        width: dimensions,
        height: dimensions,
      }}>
      {src && !imageError ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={`${dimensions}px`}
          className="object-cover"
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="flex h-full items-center justify-center">
          <Package className="h-6 w-6 text-muted-foreground" />
        </div>
      )}
    </div>
  );
}
