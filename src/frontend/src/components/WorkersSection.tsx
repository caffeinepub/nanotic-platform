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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Briefcase,
  Loader2,
  MapPin,
  Plus,
  Search,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Worker } from "../backend.d";
import {
  useAddWorker,
  useGetAllWorkers,
  useIsAdmin,
} from "../hooks/useQueries";

const SPECIALTY_FILTERS = ["All", "EV", "Solar", "Available"] as const;

function SpecialtyBadge({ specialty }: { specialty: string }) {
  if (specialty === "EV") {
    return (
      <Badge
        variant="outline"
        className="text-[10px] border-cyan-400/40 text-cyan-400 bg-cyan-400/5 px-2"
      >
        <Zap className="w-2.5 h-2.5 mr-1" />
        EV
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="text-[10px] border-amber-400/40 text-amber-400 bg-amber-400/5 px-2"
    >
      ☀ Solar
    </Badge>
  );
}

function AvailabilityBadge({ available }: { available: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium border ${
        available
          ? "border-emerald-400/30 text-emerald-400 bg-emerald-400/5"
          : "border-red-400/30 text-red-400 bg-red-400/5"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${available ? "bg-emerald-400" : "bg-red-400"}`}
      />
      {available ? "Available" : "Busy"}
    </span>
  );
}

function RatingStars({ rating }: { rating: bigint }) {
  const r = Number(rating);
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`w-3 h-3 ${i <= r ? "text-amber-400 fill-amber-400" : "text-muted-foreground/30"}`}
        />
      ))}
    </div>
  );
}

function WorkerCard({ worker, idx }: { worker: Worker; idx: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.05 }}
      data-ocid={`workers.item.${idx + 1}`}
      className="rounded-xl border border-border bg-card p-4 flex flex-col gap-3 card-glow"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-primary">
              {worker.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground leading-tight">
              {worker.name}
            </p>
            <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="w-2.5 h-2.5" />
              {worker.location}
            </p>
          </div>
        </div>
        <AvailabilityBadge available={worker.available} />
      </div>

      <div className="flex items-center justify-between">
        <SpecialtyBadge specialty={worker.specialty} />
        <RatingStars rating={worker.rating} />
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Earnings:{" "}
          <span className="text-primary font-semibold">
            ₹{Number(worker.earnings).toLocaleString("en-IN")}
          </span>
        </span>
        <span className="font-mono text-[10px]">ID #{String(worker.id)}</span>
      </div>
    </motion.div>
  );
}

export default function WorkersSection() {
  const { data: isAdmin } = useIsAdmin();
  const { data: workers = [], isLoading } = useGetAllWorkers();

  const [filter, setFilter] =
    useState<(typeof SPECIALTY_FILTERS)[number]>("All");
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSpecialty, setNewSpecialty] = useState("EV");
  const [newLocation, setNewLocation] = useState("");
  const [newFranchiseId, setNewFranchiseId] = useState("0");

  const addWorker = useAddWorker();

  const filtered = workers.filter((w) => {
    const matchesSearch =
      !search ||
      w.name.toLowerCase().includes(search.toLowerCase()) ||
      w.location.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === "All" ||
      (filter === "Available" && w.available) ||
      w.specialty === filter;
    return matchesSearch && matchesFilter;
  });

  const handleAddWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newLocation.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await addWorker.mutateAsync({
        name: newName.trim(),
        specialty: newSpecialty,
        location: newLocation.trim(),
        franchiseId: BigInt(newFranchiseId || "0"),
      });
      toast.success("Worker added successfully");
      setNewName("");
      setNewLocation("");
      setNewFranchiseId("0");
      setShowAddForm(false);
    } catch {
      toast.error("Failed to add worker");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center">
            <Users className="w-4.5 h-4.5 text-primary" />
          </div>
          <div>
            <h2 className="font-display font-bold text-foreground text-lg">
              Workers
            </h2>
            <p className="text-xs text-muted-foreground">
              EV & Solar field technicians
            </p>
          </div>
        </div>
        {isAdmin && (
          <Button
            size="sm"
            onClick={() => setShowAddForm((v) => !v)}
            data-ocid="workers.open_modal_button"
            className="h-8 text-xs gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Worker
          </Button>
        )}
      </motion.div>

      {/* Add Worker Form */}
      {isAdmin && showAddForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="rounded-xl border border-primary/20 bg-primary/5 p-5"
          data-ocid="workers.modal"
        >
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-primary" />
            Add New Worker
          </h3>
          <form
            onSubmit={handleAddWorker}
            className="grid sm:grid-cols-2 gap-4"
          >
            <div className="space-y-1.5">
              <Label
                htmlFor="worker-name"
                className="text-xs text-muted-foreground"
              >
                Full Name
              </Label>
              <Input
                id="worker-name"
                placeholder="Rajesh Kumar"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                data-ocid="workers.input"
                className="h-9 text-sm bg-background"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="worker-specialty"
                className="text-xs text-muted-foreground"
              >
                Specialty
              </Label>
              <Select value={newSpecialty} onValueChange={setNewSpecialty}>
                <SelectTrigger
                  id="worker-specialty"
                  data-ocid="workers.select"
                  className="h-9 text-sm bg-background"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EV">EV Technician</SelectItem>
                  <SelectItem value="Solar">Solar Installer</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="worker-location"
                className="text-xs text-muted-foreground"
              >
                Location
              </Label>
              <Input
                id="worker-location"
                placeholder="Mumbai, Maharashtra"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                data-ocid="workers.input"
                className="h-9 text-sm bg-background"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="worker-franchise"
                className="text-xs text-muted-foreground"
              >
                Franchise ID
              </Label>
              <Input
                id="worker-franchise"
                placeholder="0"
                type="number"
                value={newFranchiseId}
                onChange={(e) => setNewFranchiseId(e.target.value)}
                data-ocid="workers.input"
                className="h-9 text-sm bg-background"
              />
            </div>
            <div className="sm:col-span-2 flex gap-2 justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowAddForm(false)}
                data-ocid="workers.cancel_button"
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={addWorker.isPending}
                data-ocid="workers.submit_button"
                className="h-8 text-xs"
              >
                {addWorker.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                ) : null}
                Add Worker
              </Button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Filters + Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search by name or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-ocid="workers.search_input"
            className="pl-9 h-9 text-sm bg-card"
          />
        </div>
        <div className="flex gap-1">
          {SPECIALTY_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              data-ocid="workers.filter.tab"
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Workers Grid */}
      {isLoading ? (
        <div
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          data-ocid="workers.loading_state"
        >
          {["a", "b", "c", "d", "e", "f"].map((k) => (
            <Skeleton key={k} className="h-36 rounded-xl bg-muted" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="workers.empty_state"
          className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3"
        >
          <Briefcase className="w-8 h-8 text-muted-foreground/30" />
          <p className="text-sm text-muted-foreground">No workers found</p>
        </motion.div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((worker, idx) => (
            <WorkerCard key={String(worker.id)} worker={worker} idx={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
