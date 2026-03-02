import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  IndianRupee,
  Loader2,
  MapPin,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Sun,
  User,
} from "lucide-react";
import { AnimatePresence, type Variants, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddTechnician,
  useBookTechnician,
  useGetAllCompanies,
  useGetAllProducts,
  useGetTechniciansBySpecialty,
  useIsAdmin,
  usePlaceOrder,
} from "../hooks/useQueries";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

const SOLAR_CATEGORIES = ["Solar", "Battery"];

function formatPrice(price: bigint): string {
  return Number(price).toLocaleString("en-IN");
}

export default function SolarSection() {
  const [activeTab, setActiveTab] = useState("products");
  const [techName, setTechName] = useState("");
  const [techLocation, setTechLocation] = useState("");
  const [techExperience, setTechExperience] = useState("");
  const [techSearch, setTechSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [orderingId, setOrderingId] = useState<bigint | null>(null);
  const [bookingId, setBookingId] = useState<bigint | null>(null);

  const { data: isAdmin } = useIsAdmin();
  const { data: products = [], isLoading: productsLoading } =
    useGetAllProducts();
  const { data: companies = [] } = useGetAllCompanies();
  const { data: technicians = [], isLoading: techLoading } =
    useGetTechniciansBySpecialty("Solar");

  const addTechnician = useAddTechnician();
  const bookTechnician = useBookTechnician();
  const placeOrder = usePlaceOrder();

  // Filter products to Solar companies only
  const solarCompanyNames = companies
    .filter((c) => SOLAR_CATEGORIES.includes(c.category))
    .map((c) => c.name);

  const solarProducts = products.filter((p) =>
    solarCompanyNames.includes(p.companyName),
  );

  const filteredProducts = solarProducts.filter((p) =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()),
  );

  const filteredTechnicians = technicians.filter(
    (t) =>
      t.name.toLowerCase().includes(techSearch.toLowerCase()) ||
      t.location.toLowerCase().includes(techSearch.toLowerCase()),
  );

  const handleAddTechnician = async (e: React.FormEvent) => {
    e.preventDefault();
    const exp = Number(techExperience);
    if (
      !techName.trim() ||
      !techLocation.trim() ||
      !techExperience ||
      Number.isNaN(exp)
    ) {
      toast.error("Please fill all fields");
      return;
    }
    try {
      await addTechnician.mutateAsync({
        name: techName.trim(),
        specialty: "Solar",
        location: techLocation.trim(),
        experience: BigInt(Math.round(exp)),
      });
      toast.success(`${techName} added as Solar Technician!`);
      setTechName("");
      setTechLocation("");
      setTechExperience("");
    } catch {
      toast.error("Failed to add technician");
    }
  };

  const handleBookTech = async (id: bigint, name: string) => {
    setBookingId(id);
    try {
      await bookTechnician.mutateAsync(id);
      toast.success(`${name} booked successfully!`);
    } catch {
      toast.error("Failed to book technician");
    } finally {
      setBookingId(null);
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

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-3"
      >
        <div className="w-9 h-9 rounded-xl bg-amber-400/10 border border-amber-400/25 flex items-center justify-center">
          <Sun className="w-4.5 h-4.5 text-amber-400" />
        </div>
        <div>
          <h2 className="font-display font-bold text-foreground text-lg">
            Solar Energy
          </h2>
          <p className="text-xs text-muted-foreground">
            Products &amp; Technicians for Solar installations
          </p>
        </div>
      </motion.div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-5"
      >
        <TabsList className="bg-secondary border border-border h-9 p-0.5 gap-0.5">
          <TabsTrigger
            value="products"
            data-ocid="solar.products.tab"
            className="text-xs px-4 h-8 data-[state=active]:bg-amber-400/15 data-[state=active]:text-amber-400 data-[state=active]:shadow-none"
          >
            <Package className="w-3.5 h-3.5 mr-1.5" />
            Solar Products
          </TabsTrigger>
          <TabsTrigger
            value="technicians"
            data-ocid="solar.technicians.tab"
            className="text-xs px-4 h-8 data-[state=active]:bg-amber-400/15 data-[state=active]:text-amber-400 data-[state=active]:shadow-none"
          >
            <User className="w-3.5 h-3.5 mr-1.5" />
            Solar Technicians
          </TabsTrigger>
        </TabsList>

        {/* Products Tab */}
        <TabsContent value="products" className="mt-0 space-y-4">
          {/* Search */}
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search solar products..."
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              data-ocid="solar.search_input"
              className="pl-9 bg-secondary border-border h-9 text-sm placeholder:text-muted-foreground/50"
            />
          </div>

          {productsLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[1, 2, 3].map((i) => (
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
              data-ocid="solar.products.empty_state"
              className="rounded-xl border border-dashed border-amber-400/20 bg-amber-400/5 py-16 flex flex-col items-center justify-center gap-3 text-center"
            >
              <Sun className="w-8 h-8 text-amber-400/40" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  No solar products yet
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Add Solar companies to see products here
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
                {filteredProducts.map((product, idx) => (
                  <motion.div
                    key={String(product.id)}
                    variants={itemVariants}
                    data-ocid={`solar.products.item.${idx + 1}`}
                    className="rounded-xl border border-amber-400/15 bg-card p-4 flex flex-col gap-3"
                    style={{
                      boxShadow: "0 0 0 1px oklch(0.78 0.18 80 / 0.06)",
                    }}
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
                        className="flex-shrink-0 text-[10px] border-amber-400/30 text-amber-400 bg-amber-400/5"
                      >
                        Solar
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-auto">
                      <span className="font-display font-bold text-lg text-amber-400">
                        ₹{formatPrice(product.price)}
                      </span>
                      <Button
                        size="sm"
                        onClick={() => handleOrder(product)}
                        disabled={orderingId === product.id}
                        data-ocid={`solar.products.item.${idx + 1}`}
                        className="h-8 text-xs bg-amber-400/10 text-amber-400 border border-amber-400/30 hover:bg-amber-400 hover:text-black transition-all"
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
        </TabsContent>

        {/* Technicians Tab */}
        <TabsContent value="technicians" className="mt-0">
          <div className="grid lg:grid-cols-[340px_1fr] gap-6 items-start">
            {/* Admin: Add Technician Form */}
            {isAdmin && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                className="rounded-xl border border-amber-400/20 bg-card overflow-hidden"
              >
                <div className="px-5 py-4 border-b border-amber-400/15 flex items-center gap-3">
                  <div className="w-7 h-7 rounded-md bg-amber-400/10 border border-amber-400/25 flex items-center justify-center">
                    <Plus className="w-3.5 h-3.5 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-sm text-foreground">
                      Add Solar Technician
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      Register a solar installation expert
                    </p>
                  </div>
                </div>
                <form onSubmit={handleAddTechnician} className="p-5 space-y-4">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="solar-tech-name"
                      className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                    >
                      Full Name
                    </Label>
                    <Input
                      id="solar-tech-name"
                      placeholder="e.g. Ramesh Sharma"
                      value={techName}
                      onChange={(e) => setTechName(e.target.value)}
                      data-ocid="solar.technician.input"
                      className="bg-secondary border-border h-10 text-sm placeholder:text-muted-foreground/50"
                      autoComplete="off"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="solar-tech-location"
                      className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                    >
                      Location
                    </Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                      <Input
                        id="solar-tech-location"
                        placeholder="e.g. Mumbai, Maharashtra"
                        value={techLocation}
                        onChange={(e) => setTechLocation(e.target.value)}
                        className="bg-secondary border-border h-10 text-sm pl-9 placeholder:text-muted-foreground/50"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="solar-tech-exp"
                      className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
                    >
                      Experience (Years)
                    </Label>
                    <Input
                      id="solar-tech-exp"
                      type="number"
                      placeholder="5"
                      min="0"
                      value={techExperience}
                      onChange={(e) => setTechExperience(e.target.value)}
                      className="bg-secondary border-border h-10 text-sm placeholder:text-muted-foreground/50"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={addTechnician.isPending}
                    data-ocid="solar.technician.submit_button"
                    className="w-full h-10 bg-amber-400/15 text-amber-400 border border-amber-400/30 hover:bg-amber-400 hover:text-black font-semibold text-sm transition-all"
                  >
                    {addTechnician.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      <>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Technician
                      </>
                    )}
                  </Button>
                </form>
              </motion.div>
            )}

            {/* Technician List */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-xs">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                  <Input
                    placeholder="Search by name or location..."
                    value={techSearch}
                    onChange={(e) => setTechSearch(e.target.value)}
                    data-ocid="solar.technicians.search_input"
                    className="pl-9 bg-secondary border-border h-9 text-sm placeholder:text-muted-foreground/50"
                  />
                </div>
                {!techLoading && (
                  <span className="font-mono text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-md border border-border whitespace-nowrap">
                    {filteredTechnicians.length} technicians
                  </span>
                )}
              </div>

              {techLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-20 rounded-xl border border-border bg-card animate-pulse"
                    />
                  ))}
                </div>
              ) : filteredTechnicians.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  data-ocid="solar.technicians.empty_state"
                  className="rounded-xl border border-dashed border-amber-400/20 bg-amber-400/5 py-16 flex flex-col items-center justify-center gap-3 text-center"
                >
                  <Sun className="w-8 h-8 text-amber-400/40" />
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      No solar technicians yet
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {isAdmin
                        ? "Add your first solar technician"
                        : "No technicians available yet"}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="show"
                  className="space-y-3"
                >
                  {filteredTechnicians.map((tech, idx) => (
                    <motion.div
                      key={String(tech.id)}
                      variants={itemVariants}
                      data-ocid={`solar.technicians.item.${idx + 1}`}
                      className="rounded-xl border border-amber-400/15 bg-card p-4 flex items-center gap-4"
                      style={{
                        boxShadow: "0 0 0 1px oklch(0.78 0.18 80 / 0.06)",
                      }}
                    >
                      <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/25 flex items-center justify-center flex-shrink-0">
                        <Sun className="w-4.5 h-4.5 text-amber-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm text-foreground truncate">
                            {tech.name}
                          </p>
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-1.5 py-0 border ${tech.available ? "border-emerald-400/30 text-emerald-400 bg-emerald-400/5" : "border-red-400/30 text-red-400 bg-red-400/5"}`}
                          >
                            {tech.available ? "Available" : "Busy"}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-2.5 h-2.5" />
                            {tech.location}
                          </span>
                          <span className="text-[11px] text-muted-foreground font-mono">
                            {String(tech.experience)}y exp
                          </span>
                        </div>
                      </div>
                      {!isAdmin && (
                        <Button
                          size="sm"
                          onClick={() => handleBookTech(tech.id, tech.name)}
                          disabled={!tech.available || bookingId === tech.id}
                          data-ocid={`solar.technicians.item.${idx + 1}`}
                          className="h-8 text-xs bg-amber-400/10 text-amber-400 border border-amber-400/30 hover:bg-amber-400 hover:text-black disabled:opacity-40 transition-all flex-shrink-0"
                          variant="outline"
                        >
                          {bookingId === tech.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : tech.available ? (
                            "Book"
                          ) : (
                            "Busy"
                          )}
                        </Button>
                      )}
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
