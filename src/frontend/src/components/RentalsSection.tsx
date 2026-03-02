import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Car,
  ImageIcon,
  IndianRupee,
  Loader2,
  Plus,
  Search,
} from "lucide-react";
import { AnimatePresence, type Variants, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddVehicle,
  useBookVehicle,
  useGetAllVehicles,
  useIsAdmin,
} from "../hooks/useQueries";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "available", label: "Available" },
  { value: "booked", label: "Booked" },
];

export default function RentalsSection() {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [bookingId, setBookingId] = useState<bigint | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: vehicles = [], isLoading } = useGetAllVehicles();
  const { data: isAdmin } = useIsAdmin();
  const addVehicle = useAddVehicle();
  const bookVehicle = useBookVehicle();

  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch = v.name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || v.status.toLowerCase() === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = Number(price);
    if (!name.trim() || !price || Number.isNaN(priceNum) || priceNum <= 0) {
      toast.error("Please fill in all fields correctly");
      return;
    }
    try {
      await addVehicle.mutateAsync({
        name: name.trim(),
        price: BigInt(Math.round(priceNum)),
        imageUrl: imageUrl.trim(),
      });
      toast.success(`${name} added to rentals!`);
      setName("");
      setPrice("");
      setImageUrl("");
    } catch {
      toast.error("Failed to add vehicle");
    }
  };

  const handleBook = async (vehicle: { id: bigint; name: string }) => {
    setBookingId(vehicle.id);
    try {
      await bookVehicle.mutateAsync(vehicle.id);
      toast.success(`${vehicle.name} booked successfully!`);
    } catch {
      toast.error("Failed to book vehicle");
    } finally {
      setBookingId(null);
    }
  };

  return (
    <div className="grid lg:grid-cols-[360px_1fr] gap-6 items-start">
      {/* Add Vehicle Form — Admin only */}
      {isAdmin && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-xl border border-border bg-card overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-border flex items-center gap-3">
            <div className="w-7 h-7 rounded-md bg-primary/10 border border-primary/25 flex items-center justify-center">
              <Car className="w-3.5 h-3.5 text-primary" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-sm text-foreground">
                Add Vehicle
              </h3>
              <p className="text-[11px] text-muted-foreground">
                List an EV for rental
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="vehicle-name"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
              >
                Vehicle Name
              </Label>
              <Input
                id="vehicle-name"
                placeholder="e.g. Ola S1 Pro"
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-ocid="rentals.input"
                className="bg-secondary border-border h-10 text-sm placeholder:text-muted-foreground/50"
                autoComplete="off"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="vehicle-price"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
              >
                Daily Rate (₹)
              </Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <IndianRupee className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
                <Input
                  id="vehicle-price"
                  type="number"
                  placeholder="1500"
                  min="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="bg-secondary border-border h-10 text-sm pl-8 placeholder:text-muted-foreground/50"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="vehicle-image"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
              >
                Image URL (optional)
              </Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <ImageIcon className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
                <Input
                  id="vehicle-image"
                  placeholder="https://... or leave empty"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  data-ocid="rentals.upload_button"
                  className="bg-secondary border-border h-10 text-sm pl-9 placeholder:text-muted-foreground/50"
                  autoComplete="off"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={addVehicle.isPending}
              data-ocid="rentals.submit_button"
              className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-sm"
            >
              {addVehicle.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Vehicle
                </>
              )}
            </Button>
          </form>
        </motion.div>
      )}

      {/* Vehicles List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Car className="w-4 h-4 text-primary" />
            <h3 className="font-display font-semibold text-foreground">
              Rental Vehicles
            </h3>
          </div>
          {!isLoading && (
            <span className="font-mono text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-md border border-border">
              {filteredVehicles.length} vehicles
            </span>
          )}
        </div>

        {/* Search + Status filter */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search vehicles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-ocid="rentals.search_input"
              className="pl-9 bg-secondary border-border h-9 text-sm placeholder:text-muted-foreground/50"
            />
          </div>
          <ToggleGroup
            type="single"
            value={statusFilter}
            onValueChange={(v) => v && setStatusFilter(v)}
            className="bg-secondary rounded-lg border border-border p-0.5 gap-0.5"
          >
            {STATUS_FILTERS.map((f) => (
              <ToggleGroupItem
                key={f.value}
                value={f.value}
                data-ocid="rentals.filter.tab"
                className="text-xs h-7 px-3 data-[state=on]:bg-primary/15 data-[state=on]:text-primary rounded-md"
              >
                {f.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 rounded-xl border border-border bg-card animate-pulse"
              />
            ))}
          </div>
        ) : filteredVehicles.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            data-ocid="rentals.empty_state"
            className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3 text-center"
          >
            <Car className="w-8 h-8 text-muted-foreground/40" />
            <div>
              <p className="text-sm font-medium text-foreground">
                No vehicles found
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {isAdmin
                  ? "Add your first EV rental vehicle"
                  : "No vehicles available"}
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
              {filteredVehicles.map((vehicle, idx) => {
                const isBooked = vehicle.status.toLowerCase() === "booked";
                return (
                  <motion.div
                    key={String(vehicle.id)}
                    variants={itemVariants}
                    data-ocid={`rentals.item.${idx + 1}`}
                    className="rounded-xl border border-border bg-card card-glow flex flex-col gap-0 overflow-hidden"
                  >
                    {/* Vehicle Image */}
                    {vehicle.imageUrl ? (
                      <div className="relative w-full h-36 bg-secondary overflow-hidden">
                        <img
                          src={vehicle.imageUrl}
                          alt={vehicle.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (
                              e.currentTarget as HTMLImageElement
                            ).style.display = "none";
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
                      </div>
                    ) : null}
                    <div className="p-4 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-foreground truncate">
                            {vehicle.name}
                          </p>
                          <p className="font-mono text-[11px] text-muted-foreground mt-0.5">
                            ID #{String(vehicle.id)}
                          </p>
                        </div>
                        <Badge
                          variant="outline"
                          className={`text-[10px] px-2 py-0.5 border font-medium capitalize flex-shrink-0 ${
                            isBooked ? "status-booked" : "status-available"
                          }`}
                        >
                          {vehicle.status}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-auto">
                        <span className="font-display font-bold text-primary">
                          ₹{Number(vehicle.price).toLocaleString("en-IN")}
                          <span className="text-xs text-muted-foreground font-normal ml-1">
                            /day
                          </span>
                        </span>
                        <Button
                          size="sm"
                          onClick={() => handleBook(vehicle)}
                          disabled={isBooked || bookingId === vehicle.id}
                          data-ocid={`rentals.item.${idx + 1}`}
                          className="h-8 text-xs bg-primary/15 text-primary border border-primary/30 hover:bg-primary hover:text-primary-foreground disabled:opacity-40 transition-all"
                          variant="outline"
                        >
                          {bookingId === vehicle.id ? (
                            <Loader2 className="w-3 h-3 animate-spin mr-1" />
                          ) : (
                            <Car className="w-3 h-3 mr-1" />
                          )}
                          {isBooked ? "Booked" : "Book Now"}
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
