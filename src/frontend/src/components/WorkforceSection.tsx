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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CheckCircle2, Loader2, MapPin, UserPlus, XCircle } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useApplyForWorkforce,
  useGetAllWorkforceApplications,
  useGetMyWorkforceApplication,
  useIsAdmin,
  useUpdateWorkforceApplicationStatus,
} from "../hooks/useQueries";

const STATUS_CLASSES: Record<string, string> = {
  Pending: "border-amber-400/40 text-amber-400 bg-amber-400/5",
  Approved: "border-emerald-400/40 text-emerald-400 bg-emerald-400/5",
  Rejected: "border-red-400/40 text-red-400 bg-red-400/5",
};

const SKILLS = [
  "EV Technician",
  "Solar Installer",
  "Sales Executive",
  "Customer Support",
] as const;

export default function WorkforceSection() {
  const { data: isAdmin } = useIsAdmin();
  const { data: myApplication, isLoading: myAppLoading } =
    useGetMyWorkforceApplication();
  const { data: allApplications = [], isLoading: allLoading } =
    useGetAllWorkforceApplications();

  const [name, setName] = useState("");
  const [skill, setSkill] = useState<(typeof SKILLS)[number]>("EV Technician");
  const [experience, setExperience] = useState("");
  const [location, setLocation] = useState("");
  const [updatingId, setUpdatingId] = useState<bigint | null>(null);

  const applyForWorkforce = useApplyForWorkforce();
  const updateStatus = useUpdateWorkforceApplicationStatus();

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !experience || !location.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await applyForWorkforce.mutateAsync({
        name: name.trim(),
        skill,
        experience: BigInt(experience),
        location: location.trim(),
        appliedAt: new Date().toISOString(),
      });
      toast.success("Application submitted successfully!");
      setName("");
      setExperience("");
      setLocation("");
    } catch {
      toast.error("Failed to submit application");
    }
  };

  const handleStatus = async (
    id: bigint,
    status: string,
    applicantName?: string,
  ) => {
    setUpdatingId(id);
    try {
      await updateStatus.mutateAsync({ id, status });
      toast.success(
        `Application ${status.toLowerCase()}${applicantName ? ` for ${applicantName}` : ""}`,
      );
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <div className="w-9 h-9 rounded-xl bg-blue-400/10 border border-blue-400/25 flex items-center justify-center">
          <UserPlus className="w-4.5 h-4.5 text-blue-400" />
        </div>
        <div>
          <h2 className="font-display font-bold text-foreground text-lg">
            Join Workforce
          </h2>
          <p className="text-xs text-muted-foreground">
            Apply to become a Nanotic field worker
          </p>
        </div>
      </motion.div>

      {/* User: My Application Status */}
      {!isAdmin &&
        (myAppLoading ? (
          <Skeleton
            className="h-24 rounded-xl bg-muted"
            data-ocid="workforce.loading_state"
          />
        ) : myApplication ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            data-ocid="workforce.card"
            className="rounded-xl border border-border bg-card p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-foreground">
                Your Application
              </p>
              <Badge
                variant="outline"
                className={`text-[10px] px-2 py-0.5 border font-medium ${STATUS_CLASSES[myApplication.status] ?? "border-border text-muted-foreground"}`}
              >
                {myApplication.status}
              </Badge>
            </div>
            <div className="grid sm:grid-cols-3 gap-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Name</p>
                <p className="font-medium text-foreground">
                  {myApplication.name}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Skill</p>
                <p className="font-medium text-foreground">
                  {myApplication.skill}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Location</p>
                <p className="font-medium text-foreground flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {myApplication.location}
                </p>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Applied:{" "}
              {new Date(myApplication.appliedAt).toLocaleDateString("en-IN", {
                dateStyle: "medium",
              })}
            </p>
            {myApplication.status === "Approved" && (
              <div
                className="rounded-lg bg-emerald-400/10 border border-emerald-400/20 px-3 py-2"
                data-ocid="workforce.success_state"
              >
                <p className="text-xs text-emerald-400 font-medium">
                  🎉 Congratulations! You have been accepted into the Nanotic
                  workforce. Our team will contact you shortly.
                </p>
              </div>
            )}
          </motion.div>
        ) : (
          /* Application Form */
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            data-ocid="workforce.card"
            className="rounded-xl border border-blue-400/20 bg-blue-400/5 p-5"
          >
            <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-blue-400" />
              Apply for Workforce
            </h3>
            <form onSubmit={handleApply} className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="wf-name"
                  className="text-xs text-muted-foreground"
                >
                  Full Name
                </Label>
                <Input
                  id="wf-name"
                  placeholder="Amit Singh"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  data-ocid="workforce.input"
                  className="h-9 text-sm bg-background"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="wf-skill"
                  className="text-xs text-muted-foreground"
                >
                  Skill
                </Label>
                <Select
                  value={skill}
                  onValueChange={(v) => setSkill(v as (typeof SKILLS)[number])}
                >
                  <SelectTrigger
                    id="wf-skill"
                    data-ocid="workforce.select"
                    className="h-9 text-sm bg-background"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SKILLS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="wf-exp"
                  className="text-xs text-muted-foreground"
                >
                  Experience (years)
                </Label>
                <Input
                  id="wf-exp"
                  type="number"
                  placeholder="3"
                  min="0"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  data-ocid="workforce.input"
                  className="h-9 text-sm bg-background"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="wf-location"
                  className="text-xs text-muted-foreground"
                >
                  Location
                </Label>
                <Input
                  id="wf-location"
                  placeholder="Pune, Maharashtra"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  data-ocid="workforce.input"
                  className="h-9 text-sm bg-background"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <Button
                  type="submit"
                  size="sm"
                  disabled={applyForWorkforce.isPending}
                  data-ocid="workforce.submit_button"
                  className="h-9 text-xs"
                >
                  {applyForWorkforce.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                  ) : (
                    <UserPlus className="w-3.5 h-3.5 mr-1.5" />
                  )}
                  Submit Application
                </Button>
              </div>
            </form>
          </motion.div>
        ))}

      {/* Admin: All Applications */}
      {isAdmin &&
        (allLoading ? (
          <div
            className="flex items-center justify-center py-12"
            data-ocid="workforce.loading_state"
          >
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : allApplications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            data-ocid="workforce.empty_state"
            className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3"
          >
            <UserPlus className="w-8 h-8 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">No applications yet</p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-xl border border-border bg-card overflow-hidden"
          >
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                      Name
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                      Skill
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                      Exp.
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                      Location
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                      Status
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground uppercase tracking-wider text-right">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allApplications.map((app, idx) => (
                    <TableRow
                      key={String(app.id)}
                      data-ocid={`workforce.row.${idx + 1}`}
                      className="border-border hover:bg-secondary/30"
                    >
                      <TableCell className="text-sm font-medium text-foreground">
                        {app.name}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {app.skill}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {String(app.experience)}y
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {app.location}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`text-[10px] px-2 py-0.5 border font-medium ${STATUS_CLASSES[app.status] ?? "border-border text-muted-foreground"}`}
                        >
                          {app.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {app.status === "Pending" && (
                          <div className="flex items-center gap-1.5 justify-end">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleStatus(app.id, "Approved", app.name)
                              }
                              disabled={updatingId === app.id}
                              data-ocid={`workforce.row.${idx + 1}`}
                              className="h-7 text-[11px] border-emerald-400/30 text-emerald-400 hover:bg-emerald-400/10"
                            >
                              {updatingId === app.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                              )}
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleStatus(app.id, "Rejected", app.name)
                              }
                              disabled={updatingId === app.id}
                              data-ocid={`workforce.row.${idx + 1}`}
                              className="h-7 text-[11px] border-red-400/30 text-red-400 hover:bg-red-400/10"
                            >
                              <XCircle className="w-3 h-3 mr-1" />
                              Reject
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </motion.div>
        ))}
    </div>
  );
}
