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
import { Textarea } from "@/components/ui/textarea";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  UserCheck,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Job } from "../backend.d";
import {
  useAutoAssignWorker,
  useCreateJob,
  useGetAllJobs,
  useGetAllWorkers,
  useGetMyJobs,
  useIsAdmin,
  useVerifyAndCompleteJob,
} from "../hooks/useQueries";

const JOB_STATUS_CLASSES: Record<string, string> = {
  Pending: "border-amber-400/40 text-amber-400 bg-amber-400/5",
  Assigned: "border-blue-400/40 text-blue-400 bg-blue-400/5",
  InProgress: "border-purple-400/40 text-purple-400 bg-purple-400/5",
  Completed: "border-emerald-400/40 text-emerald-400 bg-emerald-400/5",
  Verified: "border-teal-400/40 text-teal-400 bg-teal-400/5",
  Cancelled: "border-red-400/40 text-red-400 bg-red-400/5",
};

const JOB_TYPE_ICONS: Record<string, React.ReactNode> = {
  EV: <Zap className="w-3 h-3 text-cyan-400" />,
  Solar: <span className="text-[11px]">☀</span>,
  SparePart: <span className="text-[11px]">🔧</span>,
  Rental: <span className="text-[11px]">🚗</span>,
};

function JobCard({
  job,
  idx,
  isAdmin,
  workerNames,
  onAutoAssign,
  onVerify,
  assigningId,
  verifyingId,
}: {
  job: Job;
  idx: number;
  isAdmin: boolean;
  workerNames: Map<string, string>;
  onAutoAssign: (id: bigint) => void;
  onVerify: (id: bigint) => void;
  assigningId: bigint | null;
  verifyingId: bigint | null;
}) {
  const workerName =
    job.workerId !== BigInt(0)
      ? (workerNames.get(String(job.workerId)) ??
        `Worker #${String(job.workerId)}`)
      : "Unassigned";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.04 }}
      data-ocid={`jobs.item.${idx + 1}`}
      className="rounded-xl border border-border bg-card p-4 space-y-3 card-glow"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-secondary border border-border flex items-center justify-center">
            {JOB_TYPE_ICONS[job.jobType] ?? <Briefcase className="w-3 h-3" />}
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">
              {job.jobType}
            </p>
            <p className="font-mono text-[10px] text-muted-foreground">
              #{String(job.id)}
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className={`text-[10px] px-2 py-0.5 border font-medium capitalize ${JOB_STATUS_CLASSES[job.status] ?? "border-border text-muted-foreground"}`}
        >
          {job.status}
        </Badge>
      </div>

      <p className="text-xs text-muted-foreground line-clamp-2">
        {job.description}
      </p>

      <div className="flex items-center justify-between text-xs">
        <span className="text-primary font-semibold font-display">
          ₹{Number(job.amount).toLocaleString("en-IN")}
        </span>
        <span className="text-muted-foreground flex items-center gap-1">
          <UserCheck className="w-3 h-3" />
          {workerName}
        </span>
      </div>

      {isAdmin && (
        <div className="flex gap-2 pt-1">
          {job.status === "Pending" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onAutoAssign(job.id)}
              disabled={assigningId === job.id}
              data-ocid={`jobs.item.${idx + 1}`}
              className="h-7 text-[11px] flex-1 border-blue-400/30 text-blue-400 hover:bg-blue-400/10"
            >
              {assigningId === job.id ? (
                <Loader2 className="w-3 h-3 animate-spin mr-1" />
              ) : (
                <UserCheck className="w-3 h-3 mr-1" />
              )}
              Auto Assign
            </Button>
          )}
          {job.status === "Completed" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onVerify(job.id)}
              disabled={verifyingId === job.id}
              data-ocid={`jobs.item.${idx + 1}`}
              className="h-7 text-[11px] flex-1 border-teal-400/30 text-teal-400 hover:bg-teal-400/10"
            >
              {verifyingId === job.id ? (
                <Loader2 className="w-3 h-3 animate-spin mr-1" />
              ) : (
                <CheckCircle2 className="w-3 h-3 mr-1" />
              )}
              Verify Complete
            </Button>
          )}
        </div>
      )}
    </motion.div>
  );
}

export default function JobsSection() {
  const { data: isAdmin } = useIsAdmin();
  const { data: myJobs = [], isLoading: myJobsLoading } = useGetMyJobs();
  const { data: allJobs = [], isLoading: allJobsLoading } = useGetAllJobs();
  const { data: workers = [] } = useGetAllWorkers();

  const [jobType, setJobType] = useState("EV");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [assigningId, setAssigningId] = useState<bigint | null>(null);
  const [verifyingId, setVerifyingId] = useState<bigint | null>(null);

  const createJob = useCreateJob();
  const autoAssign = useAutoAssignWorker();
  const verifyJob = useVerifyAndCompleteJob();

  const workerNames = new Map(workers.map((w) => [String(w.id), w.name]));

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await createJob.mutateAsync({
        jobType,
        description: description.trim(),
        amount: BigInt(amount),
      });
      toast.success("Job request submitted");
      setDescription("");
      setAmount("");
      setShowForm(false);
    } catch {
      toast.error("Failed to create job");
    }
  };

  const handleAutoAssign = async (jobId: bigint) => {
    setAssigningId(jobId);
    try {
      await autoAssign.mutateAsync(jobId);
      toast.success("Worker assigned automatically");
    } catch {
      toast.error("Failed to assign worker");
    } finally {
      setAssigningId(null);
    }
  };

  const handleVerify = async (jobId: bigint) => {
    setVerifyingId(jobId);
    try {
      await verifyJob.mutateAsync(jobId);
      toast.success("Job verified & payment released");
    } catch {
      toast.error("Failed to verify job");
    } finally {
      setVerifyingId(null);
    }
  };

  const jobsToShow = isAdmin ? allJobs : myJobs;
  const isLoading = isAdmin ? allJobsLoading : myJobsLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-400/10 border border-purple-400/25 flex items-center justify-center">
            <Briefcase className="w-4.5 h-4.5 text-purple-400" />
          </div>
          <div>
            <h2 className="font-display font-bold text-foreground text-lg">
              {isAdmin ? "All Jobs" : "My Jobs"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isAdmin ? "Manage & assign jobs" : "Track your service requests"}
            </p>
          </div>
        </div>
        {!isAdmin && (
          <Button
            size="sm"
            onClick={() => setShowForm((v) => !v)}
            data-ocid="jobs.open_modal_button"
            className="h-8 text-xs gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Request Job
          </Button>
        )}
      </motion.div>

      {/* Request Job Form */}
      {!isAdmin && showForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          data-ocid="jobs.modal"
          className="rounded-xl border border-purple-400/20 bg-purple-400/5 p-5"
        >
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-purple-400" />
            Request a Service Job
          </h3>
          <form onSubmit={handleCreateJob} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="job-type"
                  className="text-xs text-muted-foreground"
                >
                  Job Type
                </Label>
                <Select value={jobType} onValueChange={setJobType}>
                  <SelectTrigger
                    id="job-type"
                    data-ocid="jobs.select"
                    className="h-9 text-sm bg-background"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EV">EV Service</SelectItem>
                    <SelectItem value="Solar">Solar Installation</SelectItem>
                    <SelectItem value="SparePart">
                      Spare Part Fitting
                    </SelectItem>
                    <SelectItem value="Rental">Rental</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="job-amount"
                  className="text-xs text-muted-foreground"
                >
                  Budget (₹)
                </Label>
                <Input
                  id="job-amount"
                  type="number"
                  placeholder="5000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  data-ocid="jobs.input"
                  className="h-9 text-sm bg-background"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="job-desc"
                className="text-xs text-muted-foreground"
              >
                Description
              </Label>
              <Textarea
                id="job-desc"
                placeholder="Describe the service you need..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                data-ocid="jobs.textarea"
                className="text-sm bg-background resize-none"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowForm(false)}
                data-ocid="jobs.cancel_button"
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={createJob.isPending}
                data-ocid="jobs.submit_button"
                className="h-8 text-xs"
              >
                {createJob.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                ) : null}
                Submit Request
              </Button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Status Legend */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(JOB_STATUS_CLASSES).map(([status, cls]) => (
          <span
            key={status}
            className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${cls}`}
          >
            {status}
          </span>
        ))}
      </div>

      {/* Jobs Grid */}
      {isLoading ? (
        <div
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          data-ocid="jobs.loading_state"
        >
          {["a", "b", "c", "d", "e", "f"].map((k) => (
            <Skeleton key={k} className="h-40 rounded-xl bg-muted" />
          ))}
        </div>
      ) : jobsToShow.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="jobs.empty_state"
          className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3"
        >
          <Clock className="w-8 h-8 text-muted-foreground/30" />
          <p className="text-sm text-muted-foreground">No jobs yet</p>
          {!isAdmin && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowForm(true)}
              data-ocid="jobs.primary_button"
              className="text-xs mt-1"
            >
              Request your first job
            </Button>
          )}
        </motion.div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {jobsToShow.map((job, idx) => (
            <JobCard
              key={String(job.id)}
              job={job}
              idx={idx}
              isAdmin={!!isAdmin}
              workerNames={workerNames}
              onAutoAssign={handleAutoAssign}
              onVerify={handleVerify}
              assigningId={assigningId}
              verifyingId={verifyingId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
