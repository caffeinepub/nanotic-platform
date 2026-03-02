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
  Battery,
  Building2,
  ChevronRight,
  Cpu,
  Loader2,
  Plus,
  Sun,
  Zap,
} from "lucide-react";
import { AnimatePresence, type Variants, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAddCompany,
  useGetAllCompanies,
  useIsAdmin,
} from "../hooks/useQueries";

const CATEGORIES = [
  { value: "EV", label: "Electric Vehicle", icon: Zap },
  { value: "Solar", label: "Solar Energy", icon: Sun },
  { value: "Battery", label: "Battery Storage", icon: Battery },
  { value: "Charging", label: "Charging Infrastructure", icon: Cpu },
  { value: "Other", label: "Other", icon: ChevronRight },
];

const CATEGORY_COLORS: Record<string, string> = {
  EV: "bg-primary/10 text-primary border-primary/20",
  Solar: "bg-amber-400/10 text-amber-400 border-amber-400/20",
  Battery: "bg-blue-400/10 text-blue-400 border-blue-400/20",
  Charging: "bg-purple-400/10 text-purple-400 border-purple-400/20",
  Other: "bg-muted text-muted-foreground border-border",
};

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.3 } },
};

export default function CompaniesSection() {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");

  const { data: companies = [], isLoading } = useGetAllCompanies();
  const { data: isAdmin } = useIsAdmin();
  const addCompany = useAddCompany();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !category) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      await addCompany.mutateAsync({ name: name.trim(), category });
      toast.success(`${name} added successfully!`);
      setName("");
      setCategory("");
    } catch {
      toast.error("Failed to add company. Please try again.");
    }
  };

  return (
    <div className="grid lg:grid-cols-[380px_1fr] gap-6 items-start">
      {/* Add Company Form — Admin only */}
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
                Add Company
              </h3>
              <p className="text-[11px] text-muted-foreground">
                Register a new EV/Solar company
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="company-name"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
              >
                Company Name
              </Label>
              <Input
                id="company-name"
                placeholder="e.g. Tata Motors EV"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-secondary border-border focus:border-primary/50 focus:ring-primary/20 h-10 text-sm placeholder:text-muted-foreground/50"
                autoComplete="off"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="company-category"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
              >
                Category
              </Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger
                  id="company-category"
                  className="bg-secondary border-border focus:border-primary/50 h-10 text-sm"
                >
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {CATEGORIES.map(({ value, label, icon: Icon }) => (
                    <SelectItem
                      key={value}
                      value={value}
                      className="text-sm hover:bg-accent"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                        <span>{label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              disabled={addCompany.isPending}
              className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-sm transition-all"
            >
              {addCompany.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Company
                </>
              )}
            </Button>
          </form>
        </motion.div>
      )}

      {/* Companies List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-primary" />
            <h3 className="font-display font-semibold text-foreground">
              Companies
            </h3>
          </div>
          {!isLoading && (
            <span className="font-mono text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-md border border-border">
              {companies.length} registered
            </span>
          )}
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-[88px] rounded-xl border border-border bg-card animate-pulse"
              />
            ))}
          </div>
        ) : companies.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3 text-center"
          >
            <div className="w-12 h-12 rounded-xl border border-border bg-secondary flex items-center justify-center">
              <Building2 className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                No companies yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Add your first EV or Solar company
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
              {companies.map((company, idx) => {
                const colorClass =
                  CATEGORY_COLORS[company.category] ?? CATEGORY_COLORS.Other;
                const catInfo = CATEGORIES.find(
                  (c) => c.value === company.category,
                );
                const Icon = catInfo?.icon ?? Building2;
                return (
                  <motion.div
                    key={`${company.name}-${idx}`}
                    variants={itemVariants}
                    className="group rounded-xl border border-border bg-card p-4 card-glow transition-all cursor-default"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-lg border flex items-center justify-center flex-shrink-0 ${colorClass}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-foreground truncate">
                            {company.name}
                          </p>
                          <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                            ID #{String(idx + 1).padStart(3, "0")}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-[10px] px-2 py-0.5 border font-medium flex-shrink-0 ${colorClass}`}
                      >
                        {company.category}
                      </Badge>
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
