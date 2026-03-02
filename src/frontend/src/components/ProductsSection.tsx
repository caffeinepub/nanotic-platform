import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertCircle,
  Building2,
  IndianRupee,
  Loader2,
  Package,
  Plus,
  Search,
  ShoppingCart,
} from "lucide-react";
import { AnimatePresence, type Variants, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddProduct,
  useGetAllCompanies,
  useGetAllProducts,
  useIsAdmin,
  usePlaceOrder,
} from "../hooks/useQueries";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

function formatPrice(price: bigint): string {
  return Number(price).toLocaleString("en-IN");
}

export default function ProductsSection() {
  const [productName, setProductName] = useState("");
  const [price, setPrice] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [orderingId, setOrderingId] = useState<bigint | null>(null);
  const [search, setSearch] = useState("");
  const [companyFilter, setCompanyFilter] = useState("all");

  const { data: products = [], isLoading: loadingProducts } =
    useGetAllProducts();
  const { data: companies = [], isLoading: loadingCompanies } =
    useGetAllCompanies();
  const { data: isAdmin } = useIsAdmin();
  const addProduct = useAddProduct();
  const placeOrder = usePlaceOrder();

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCompany =
      companyFilter === "all" || p.companyName === companyFilter;
    return matchesSearch && matchesCompany;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim() || !price || !companyName) {
      toast.error("Please fill in all fields");
      return;
    }
    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      toast.error("Please enter a valid price");
      return;
    }
    try {
      await addProduct.mutateAsync({
        name: productName.trim(),
        price: BigInt(Math.round(parsedPrice)),
        companyName,
      });
      toast.success(`${productName} added to marketplace!`);
      setProductName("");
      setPrice("");
      setCompanyName("");
    } catch {
      toast.error("Failed to add product. Please try again.");
    }
  };

  const handleOrder = async (product: {
    id: bigint;
    name: string;
    price: bigint;
  }) => {
    setOrderingId(product.id);
    try {
      await placeOrder.mutateAsync({
        productId: product.id,
        amount: product.price,
      });
      toast.success(`Order placed for ${product.name}!`);
    } catch {
      toast.error("Failed to place order");
    } finally {
      setOrderingId(null);
    }
  };

  const noCompanies = !loadingCompanies && companies.length === 0;

  return (
    <div className="grid lg:grid-cols-[380px_1fr] gap-6 items-start">
      {/* Add Product Form — Admin only */}
      {isAdmin && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-xl border border-border bg-card overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-border flex items-center gap-3">
            <div className="w-7 h-7 rounded-md bg-primary/10 border border-primary/25 flex items-center justify-center">
              <Plus className="w-3.5 h-3.5 text-primary" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-sm text-foreground">
                Add Product
              </h3>
              <p className="text-[11px] text-muted-foreground">
                List a new EV/Solar product
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {noCompanies && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-400/5 border border-amber-400/20">
                <AlertCircle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-400/90">
                  Add at least one company first before listing products.
                </p>
              </div>
            )}

            <div className="space-y-1.5">
              <Label
                htmlFor="product-name"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
              >
                Product Name
              </Label>
              <Input
                id="product-name"
                placeholder="e.g. Nexon EV Max 40 kWh"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                data-ocid="products.input"
                className="bg-secondary border-border h-10 text-sm placeholder:text-muted-foreground/50"
                autoComplete="off"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="product-price"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
              >
                Price (₹)
              </Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <IndianRupee className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
                <Input
                  id="product-price"
                  type="number"
                  placeholder="1400000"
                  min="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="bg-secondary border-border h-10 text-sm pl-8 placeholder:text-muted-foreground/50"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="product-company"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
              >
                Company
              </Label>
              <Select
                value={companyName}
                onValueChange={setCompanyName}
                disabled={noCompanies || loadingCompanies}
              >
                <SelectTrigger
                  id="product-company"
                  data-ocid="products.select"
                  className="bg-secondary border-border h-10 text-sm"
                >
                  <SelectValue
                    placeholder={
                      loadingCompanies
                        ? "Loading..."
                        : noCompanies
                          ? "No companies"
                          : "Select company"
                    }
                  />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {companies.map((company, idx) => (
                    <SelectItem
                      key={`${company.name}-${idx}`}
                      value={company.name}
                      className="text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>{company.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              disabled={addProduct.isPending || noCompanies}
              data-ocid="products.submit_button"
              className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-sm"
            >
              {addProduct.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Product
                </>
              )}
            </Button>
          </form>
        </motion.div>
      )}

      {/* Products List */}
      <div className="space-y-4">
        {/* Header + Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Package className="w-4 h-4 text-primary" />
            <h3 className="font-display font-semibold text-foreground">
              Products
            </h3>
          </div>
          {!loadingProducts && (
            <span className="font-mono text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-md border border-border">
              {filteredProducts.length} listed
            </span>
          )}
        </div>

        {/* Search + Company filter */}
        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-ocid="products.search_input"
              className="pl-9 bg-secondary border-border h-9 text-sm placeholder:text-muted-foreground/50"
            />
          </div>
          {companies.length > 0 && (
            <Select value={companyFilter} onValueChange={setCompanyFilter}>
              <SelectTrigger
                data-ocid="products.filter.select"
                className="bg-secondary border-border h-9 text-sm w-40"
              >
                <SelectValue placeholder="All companies" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                <SelectItem value="all" className="text-sm">
                  All Companies
                </SelectItem>
                {companies.map((company, idx) => (
                  <SelectItem
                    key={`filter-${company.name}-${idx}`}
                    value={company.name}
                    className="text-sm"
                  >
                    {company.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {loadingProducts ? (
          <div className="grid sm:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 rounded-xl border border-border bg-card animate-pulse"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            data-ocid="products.empty_state"
            className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3 text-center"
          >
            <Package className="w-8 h-8 text-muted-foreground/40" />
            <div>
              <p className="text-sm font-medium text-foreground">
                No products found
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {isAdmin
                  ? "List your first EV or Solar product"
                  : "No products available yet"}
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid sm:grid-cols-2 gap-3"
          >
            <AnimatePresence>
              {filteredProducts.map((product, idx) => (
                <motion.div
                  key={String(product.id)}
                  variants={itemVariants}
                  data-ocid={`products.item.${idx + 1}`}
                  className="rounded-xl border border-border bg-card p-4 card-glow flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground font-mono mt-0.5 truncate">
                        {product.companyName}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="flex-shrink-0 font-mono text-[11px] border-primary/30 text-primary"
                    >
                      #{String(product.id)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-auto">
                    <span className="font-display font-bold text-lg text-primary">
                      ₹{formatPrice(product.price)}
                    </span>
                    <Button
                      size="sm"
                      onClick={() => handleOrder(product)}
                      disabled={orderingId === product.id}
                      data-ocid={`products.item.${idx + 1}`}
                      className="h-8 text-xs bg-primary/15 text-primary border border-primary/30 hover:bg-primary hover:text-primary-foreground transition-all"
                      variant="outline"
                    >
                      {orderingId === product.id ? (
                        <Loader2 className="w-3 h-3 animate-spin mr-1" />
                      ) : (
                        <ShoppingCart className="w-3 h-3 mr-1" />
                      )}
                      Order
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
