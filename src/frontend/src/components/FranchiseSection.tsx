import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, MapPin, Plus, Store } from "lucide-react";
import { AnimatePresence, type Variants, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useApplyFranchise, useGetAllFranchises } from "../hooks/useQueries";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function FranchiseSection() {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");

  const { data: franchises = [], isLoading } = useGetAllFranchises();
  const applyFranchise = useApplyFranchise();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !city.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await applyFranchise.mutateAsync({
        name: name.trim(),
        city: city.trim(),
      });
      toast.success(`Franchise application for ${name} in ${city} submitted!`);
      setName("");
      setCity("");
    } catch {
      toast.error("Failed to submit franchise application");
    }
  };

  return (
    <div className="grid lg:grid-cols-[360px_1fr] gap-6 items-start">
      {/* Apply Form */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-xl border border-border bg-card overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-border flex items-center gap-3">
          <div className="w-7 h-7 rounded-md bg-primary/10 border border-primary/25 flex items-center justify-center">
            <Store className="w-3.5 h-3.5 text-primary" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-sm text-foreground">
              Apply for Franchise
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Open a Nanotic outlet in your city
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="franchise-name"
              className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
            >
              Your Name
            </Label>
            <Input
              id="franchise-name"
              placeholder="e.g. Rajesh Kumar"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-secondary border-border h-10 text-sm placeholder:text-muted-foreground/50"
              autoComplete="name"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="franchise-city"
              className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
            >
              City
            </Label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
              <Input
                id="franchise-city"
                placeholder="e.g. Pune, Maharashtra"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="bg-secondary border-border h-10 text-sm pl-9 placeholder:text-muted-foreground/50"
                autoComplete="address-level2"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={applyFranchise.isPending}
            className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-sm"
          >
            {applyFranchise.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" />
                Submit Application
              </>
            )}
          </Button>
        </form>
      </motion.div>

      {/* Franchise List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-primary" />
            <h3 className="font-display font-semibold text-foreground">
              Franchise Applications
            </h3>
          </div>
          {!isLoading && (
            <span className="font-mono text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-md border border-border">
              {franchises.length} applications
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 rounded-xl border border-border bg-card animate-pulse"
              />
            ))}
          </div>
        ) : franchises.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3 text-center"
          >
            <Store className="w-8 h-8 text-muted-foreground/40" />
            <div>
              <p className="text-sm font-medium text-foreground">
                No applications yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Be the first to apply for a franchise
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
              {franchises.map((franchise) => (
                <motion.div
                  key={String(franchise.id)}
                  variants={itemVariants}
                  className="rounded-xl border border-border bg-card p-4 card-glow"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                      <Store className="w-4 h-4 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {franchise.name}
                      </p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <MapPin className="w-2.5 h-2.5 text-muted-foreground" />
                        <p className="text-[11px] text-muted-foreground truncate">
                          {franchise.city}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={`text-[10px] px-2 py-0.5 border font-medium capitalize flex-shrink-0 ${
                        franchise.status.toLowerCase() === "approved"
                          ? "border-emerald-400/30 text-emerald-400 bg-emerald-400/5"
                          : franchise.status.toLowerCase() === "rejected"
                            ? "border-red-400/30 text-red-400 bg-red-400/5"
                            : "border-amber-400/30 text-amber-400 bg-amber-400/5"
                      }`}
                    >
                      {franchise.status}
                    </Badge>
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
