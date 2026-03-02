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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  IndianRupee,
  Loader2,
  Package,
  Plus,
  Search,
  Wrench,
} from "lucide-react";
import { AnimatePresence, type Variants, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddSparePart,
  useGetAllSpareParts,
  useIsAdmin,
} from "../hooks/useQueries";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

const PART_CATEGORIES = [
  { value: "All", label: "All Parts" },
  { value: "EV", label: "EV Parts" },
  { value: "Solar", label: "Solar Parts" },
];

const CATEGORY_COLORS: Record<string, string> = {
  EV: "border-primary/30 text-primary bg-primary/5",
  Solar: "border-amber-400/30 text-amber-400 bg-amber-400/5",
  Other: "border-border text-muted-foreground",
};

export default function SparePartsSection() {
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [partName, setPartName] = useState("");
  const [partPrice, setPartPrice] = useState("");
  const [partCategory, setPartCategory] = useState("");
  const [partBrand, setPartBrand] = useState("");
  const [partStock, setPartStock] = useState("");

  const { data: isAdmin } = useIsAdmin();
  const { data: allParts = [], isLoading } = useGetAllSpareParts();
  const addSparePart = useAddSparePart();

  const filteredParts = allParts.filter((part) => {
    const matchesCategory =
      categoryFilter === "All" || part.category === categoryFilter;
    const matchesSearch =
      part.name.toLowerCase().includes(search.toLowerCase()) ||
      part.brand.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(partPrice);
    const stock = Number(partStock);
    if (
      !partName.trim() ||
      !partPrice ||
      !partCategory ||
      !partBrand.trim() ||
      !partStock ||
      Number.isNaN(price) ||
      Number.isNaN(stock) ||
      price <= 0 ||
      stock < 0
    ) {
      toast.error("Please fill all fields correctly");
      return;
    }
    try {
      await addSparePart.mutateAsync({
        name: partName.trim(),
        price: BigInt(Math.round(price)),
        category: partCategory,
        brand: partBrand.trim(),
        stock: BigInt(Math.round(stock)),
      });
      toast.success(`${partName} added to spare parts!`);
      setPartName("");
      setPartPrice("");
      setPartCategory("");
      setPartBrand("");
      setPartStock("");
    } catch {
      toast.error("Failed to add spare part");
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-3"
      >
        <div className="w-9 h-9 rounded-xl bg-purple-400/10 border border-purple-400/25 flex items-center justify-center">
          <Wrench className="w-4.5 h-4.5 text-purple-400" />
        </div>
        <div>
          <h2 className="font-display font-bold text-foreground text-lg">
            Spare Parts
          </h2>
          <p className="text-xs text-muted-foreground">
            EV &amp; Solar spare parts inventory
          </p>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-[340px_1fr] gap-6 items-start">
        {/* Admin Add Form */}
        {isAdmin && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="rounded-xl border border-purple-400/20 bg-card overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-purple-400/15 flex items-center gap-3">
              <div className="w-7 h-7 rounded-md bg-purple-400/10 border border-purple-400/25 flex items-center justify-center">
                <Plus className="w-3.5 h-3.5 text-purple-400" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-sm text-foreground">
                  Add Spare Part
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  Add to parts inventory
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="part-name"
                  className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                >
                  Part Name
                </Label>
                <Input
                  id="part-name"
                  placeholder="e.g. Battery Management System"
                  value={partName}
                  onChange={(e) => setPartName(e.target.value)}
                  data-ocid="spareparts.input"
                  className="bg-secondary border-border h-10 text-sm placeholder:text-muted-foreground/50"
                  autoComplete="off"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="part-brand"
                  className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                >
                  Brand
                </Label>
                <Input
                  id="part-brand"
                  placeholder="e.g. LG Chem"
                  value={partBrand}
                  onChange={(e) => setPartBrand(e.target.value)}
                  className="bg-secondary border-border h-10 text-sm placeholder:text-muted-foreground/50"
                  autoComplete="off"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="part-price"
                    className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                  >
                    Price (₹)
                  </Label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                    <Input
                      id="part-price"
                      type="number"
                      placeholder="2500"
                      min="1"
                      value={partPrice}
                      onChange={(e) => setPartPrice(e.target.value)}
                      className="bg-secondary border-border h-10 text-sm pl-8 placeholder:text-muted-foreground/50"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="part-stock"
                    className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                  >
                    Stock
                  </Label>
                  <Input
                    id="part-stock"
                    type="number"
                    placeholder="50"
                    min="0"
                    value={partStock}
                    onChange={(e) => setPartStock(e.target.value)}
                    className="bg-secondary border-border h-10 text-sm placeholder:text-muted-foreground/50"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="part-category"
                  className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                >
                  Category
                </Label>
                <Select value={partCategory} onValueChange={setPartCategory}>
                  <SelectTrigger
                    id="part-category"
                    data-ocid="spareparts.select"
                    className="bg-secondary border-border h-10 text-sm"
                  >
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    <SelectItem value="EV" className="text-sm">
                      EV Parts
                    </SelectItem>
                    <SelectItem value="Solar" className="text-sm">
                      Solar Parts
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                disabled={addSparePart.isPending}
                data-ocid="spareparts.submit_button"
                className="w-full h-10 bg-purple-400/15 text-purple-400 border border-purple-400/30 hover:bg-purple-400 hover:text-white font-semibold text-sm transition-all"
              >
                {addSparePart.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Spare Part
                  </>
                )}
              </Button>
            </form>
          </motion.div>
        )}

        {/* Parts List */}
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <ToggleGroup
              type="single"
              value={categoryFilter}
              onValueChange={(v) => v && setCategoryFilter(v)}
              className="bg-secondary rounded-lg border border-border p-0.5 gap-0.5"
            >
              {PART_CATEGORIES.map((cat) => (
                <ToggleGroupItem
                  key={cat.value}
                  value={cat.value}
                  data-ocid="spareparts.filter.tab"
                  className="text-xs h-7 px-3 data-[state=on]:bg-purple-400/15 data-[state=on]:text-purple-400 rounded-md"
                >
                  {cat.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>

            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Search parts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-ocid="spareparts.search_input"
                className="pl-9 bg-secondary border-border h-9 text-sm placeholder:text-muted-foreground/50"
              />
            </div>

            {!isLoading && (
              <span className="font-mono text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-md border border-border whitespace-nowrap">
                {filteredParts.length} parts
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-28 rounded-xl border border-border bg-card animate-pulse"
                />
              ))}
            </div>
          ) : filteredParts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              data-ocid="spareparts.empty_state"
              className="rounded-xl border border-dashed border-purple-400/20 bg-purple-400/5 py-16 flex flex-col items-center justify-center gap-3 text-center"
            >
              <Wrench className="w-8 h-8 text-purple-400/40" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  No spare parts found
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {isAdmin ? "Add your first spare part" : "No parts available"}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3"
            >
              <AnimatePresence>
                {filteredParts.map((part, idx) => {
                  const inStock = Number(part.stock) > 0;
                  const catColor =
                    CATEGORY_COLORS[part.category] ?? CATEGORY_COLORS.Other;
                  return (
                    <motion.div
                      key={String(part.id)}
                      variants={itemVariants}
                      data-ocid={`spareparts.item.${idx + 1}`}
                      className="rounded-xl border border-purple-400/15 bg-card p-4 flex flex-col gap-3"
                      style={{
                        boxShadow: "0 0 0 1px oklch(0.72 0.18 280 / 0.06)",
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-8 h-8 rounded-lg bg-purple-400/10 border border-purple-400/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Package className="w-3.5 h-3.5 text-purple-400" />
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-1.5 py-0 border ${catColor}`}
                          >
                            {part.category}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-1.5 py-0 border ${
                              inStock
                                ? "border-emerald-400/30 text-emerald-400 bg-emerald-400/5"
                                : "border-red-400/30 text-red-400 bg-red-400/5"
                            }`}
                          >
                            {inStock
                              ? `${String(part.stock)} in stock`
                              : "Out of stock"}
                          </Badge>
                        </div>
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">
                          {part.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground font-mono mt-0.5 truncate">
                          {part.brand}
                        </p>
                      </div>
                      <div className="mt-auto">
                        <span className="font-display font-bold text-base text-purple-400">
                          ₹{Number(part.price).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
