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
import { GitBranch, Loader2, MapPin, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { HierarchyNode } from "../backend.d";
import {
  useAddHierarchyNode,
  useGetAllHierarchyNodes,
  useIsAdmin,
} from "../hooks/useQueries";

const LEVELS = [
  "National",
  "State",
  "District",
  "Franchise",
  "Worker",
] as const;

const LEVEL_STYLES: Record<string, string> = {
  National: "border-red-400/40 text-red-400 bg-red-400/5",
  State: "border-orange-400/40 text-orange-400 bg-orange-400/5",
  District: "border-amber-400/40 text-amber-400 bg-amber-400/5",
  Franchise: "border-emerald-400/40 text-emerald-400 bg-emerald-400/5",
  Worker: "border-blue-400/40 text-blue-400 bg-blue-400/5",
};

const LEVEL_INDENT: Record<string, number> = {
  National: 0,
  State: 1,
  District: 2,
  Franchise: 3,
  Worker: 4,
};

function NodeCard({ node, idx }: { node: HierarchyNode; idx: number }) {
  const indent = LEVEL_INDENT[node.level] ?? 0;
  const levelStyle =
    LEVEL_STYLES[node.level] ?? "border-border text-muted-foreground";

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.04 }}
      data-ocid={`hierarchy.item.${idx + 1}`}
      style={{ marginLeft: `${indent * 20}px` }}
      className="rounded-lg border border-border bg-card p-3 flex items-center gap-3"
    >
      <div
        className={`w-2 h-2 rounded-full flex-shrink-0 ${
          node.level === "National"
            ? "bg-red-400"
            : node.level === "State"
              ? "bg-orange-400"
              : node.level === "District"
                ? "bg-amber-400"
                : node.level === "Franchise"
                  ? "bg-emerald-400"
                  : "bg-blue-400"
        }`}
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground truncate">
          {node.name}
        </p>
        <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
          <MapPin className="w-2.5 h-2.5" />
          {node.region}
        </p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <Badge
          variant="outline"
          className={`text-[10px] px-2 py-0.5 font-medium ${levelStyle}`}
        >
          {node.level}
        </Badge>
        {node.parentId !== BigInt(0) && (
          <span className="font-mono text-[10px] text-muted-foreground/60">
            ↑ #{String(node.parentId)}
          </span>
        )}
      </div>
    </motion.div>
  );
}

export default function HierarchySection() {
  const { data: isAdmin } = useIsAdmin();
  const { data: nodes = [], isLoading } = useGetAllHierarchyNodes();

  const [filterLevel, setFilterLevel] = useState<
    "All" | (typeof LEVELS)[number]
  >("All");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newLevel, setNewLevel] = useState<(typeof LEVELS)[number]>("State");
  const [newRegion, setNewRegion] = useState("");
  const [newParentId, setNewParentId] = useState("0");

  const addNode = useAddHierarchyNode();

  const filtered =
    filterLevel === "All"
      ? nodes
      : nodes.filter((n) => n.level === filterLevel);

  // Sort by level order
  const levelOrder: Record<string, number> = {};
  LEVELS.forEach((l, i) => {
    levelOrder[l] = i;
  });
  const sorted = [...filtered].sort(
    (a, b) => (levelOrder[a.level] ?? 99) - (levelOrder[b.level] ?? 99),
  );

  const handleAddNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newRegion.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await addNode.mutateAsync({
        name: newName.trim(),
        level: newLevel,
        region: newRegion.trim(),
        parentId: BigInt(newParentId || "0"),
      });
      toast.success("Node added to hierarchy");
      setNewName("");
      setNewRegion("");
      setNewParentId("0");
      setShowAddForm(false);
    } catch {
      toast.error("Failed to add node");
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
          <div className="w-9 h-9 rounded-xl bg-amber-400/10 border border-amber-400/25 flex items-center justify-center">
            <GitBranch className="w-4.5 h-4.5 text-amber-400" />
          </div>
          <div>
            <h2 className="font-display font-bold text-foreground text-lg">
              Hierarchy
            </h2>
            <p className="text-xs text-muted-foreground">
              National → State → District → Franchise → Worker
            </p>
          </div>
        </div>
        {isAdmin && (
          <Button
            size="sm"
            onClick={() => setShowAddForm((v) => !v)}
            data-ocid="hierarchy.open_modal_button"
            className="h-8 text-xs gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Node
          </Button>
        )}
      </motion.div>

      {/* Level Legend */}
      <div className="flex flex-wrap gap-2">
        {LEVELS.map((level) => (
          <span
            key={level}
            className={`text-[11px] px-2.5 py-1 rounded-full border font-medium ${LEVEL_STYLES[level]}`}
          >
            {level}
          </span>
        ))}
      </div>

      {/* Add Node Form */}
      {isAdmin && showAddForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          data-ocid="hierarchy.modal"
          className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-5"
        >
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-amber-400" />
            Add Hierarchy Node
          </h3>
          <form onSubmit={handleAddNode} className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="node-name"
                className="text-xs text-muted-foreground"
              >
                Name
              </Label>
              <Input
                id="node-name"
                placeholder="Maharashtra State Office"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                data-ocid="hierarchy.input"
                className="h-9 text-sm bg-background"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="node-level"
                className="text-xs text-muted-foreground"
              >
                Level
              </Label>
              <Select
                value={newLevel}
                onValueChange={(v) => setNewLevel(v as (typeof LEVELS)[number])}
              >
                <SelectTrigger
                  id="node-level"
                  data-ocid="hierarchy.select"
                  className="h-9 text-sm bg-background"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEVELS.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="node-region"
                className="text-xs text-muted-foreground"
              >
                Region
              </Label>
              <Input
                id="node-region"
                placeholder="Maharashtra"
                value={newRegion}
                onChange={(e) => setNewRegion(e.target.value)}
                data-ocid="hierarchy.input"
                className="h-9 text-sm bg-background"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="node-parent"
                className="text-xs text-muted-foreground"
              >
                Parent Node ID
              </Label>
              <Input
                id="node-parent"
                placeholder="0 (root)"
                type="number"
                value={newParentId}
                onChange={(e) => setNewParentId(e.target.value)}
                data-ocid="hierarchy.input"
                className="h-9 text-sm bg-background"
              />
            </div>
            <div className="sm:col-span-2 flex gap-2 justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowAddForm(false)}
                data-ocid="hierarchy.cancel_button"
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={addNode.isPending}
                data-ocid="hierarchy.submit_button"
                className="h-8 text-xs"
              >
                {addNode.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                ) : null}
                Add Node
              </Button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(["All", ...LEVELS] as const).map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setFilterLevel(level)}
            data-ocid="hierarchy.filter.tab"
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filterLevel === level
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      {/* Nodes Tree */}
      {isLoading ? (
        <div className="space-y-2" data-ocid="hierarchy.loading_state">
          {["a", "b", "c", "d", "e", "f", "g", "h"].map((k) => (
            <Skeleton key={k} className="h-14 rounded-lg bg-muted" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="hierarchy.empty_state"
          className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3"
        >
          <GitBranch className="w-8 h-8 text-muted-foreground/30" />
          <p className="text-sm text-muted-foreground">No hierarchy nodes</p>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {sorted.map((node, idx) => (
            <NodeCard key={String(node.id)} node={node} idx={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
