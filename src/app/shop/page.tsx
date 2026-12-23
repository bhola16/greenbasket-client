import ProductGrid from "@/components/shop/ProductGrid";

const ShopPage = () => {
  return (
    <main className="min-h-screen sm:mb-15 bg-background">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10">
        {/* Page Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Shop Groceries
          </h1>

          <p className="text-muted-foreground">
            Explore fresh groceries from trusted local stores.
          </p>
        </div>

        {/* Product Listing */}
        <ProductGrid />
      </div>
    </main>
  );
};

export default ShopPage;
