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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { Principal } from "@icp-sdk/core/principal";
import {
  Briefcase,
  CheckCircle2,
  CreditCard,
  GitBranch,
  Loader2,
  MapPin,
  MessageCircle,
  Plus,
  Shield,
  ShoppingCart,
  Store,
  UserCheck,
  UserPlus,
  Users,
  Wrench,
  XCircle,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Job, SupportTicket, Worker } from "../backend.d";
import {
  useAddWorker,
  useAutoAssignWorker,
  useGetAllFranchises,
  useGetAllJobs,
  useGetAllOrders,
  useGetAllProducts,
  useGetAllSupportTickets,
  useGetAllUsers,
  useGetAllWorkers,
  useGetAllWorkforceApplications,
  useGetPaymentSplits,
  useIsAdmin,
  useResolveSupportTicket,
  useUpdateFranchiseStatus,
  useUpdateOrderStatus,
  useUpdateWorkerAvailability,
  useUpdateWorkforceApplicationStatus,
  useVerifyAndCompleteJob,
} from "../hooks/useQueries";

const ORDER_STATUSES = [
  "Paid",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const JOB_STATUS_CLASSES: Record<string, string> = {
  Pending: "border-amber-400/40 text-amber-400 bg-amber-400/5",
  Assigned: "border-blue-400/40 text-blue-400 bg-blue-400/5",
  InProgress: "border-purple-400/40 text-purple-400 bg-purple-400/5",
  Completed: "border-emerald-400/40 text-emerald-400 bg-emerald-400/5",
  Verified: "border-teal-400/40 text-teal-400 bg-teal-400/5",
};

function truncatePrincipal(p: Principal | string): string {
  const str = typeof p === "string" ? p : p.toString();
  if (str.length <= 14) return str;
  return `${str.slice(0, 8)}…${str.slice(-5)}`;
}

function getFranchiseStatusClass(status: string) {
  const s = status.toLowerCase();
  if (s === "approved")
    return "border-emerald-400/30 text-emerald-400 bg-emerald-400/5";
  if (s === "rejected") return "border-red-400/30 text-red-400 bg-red-400/5";
  return "border-amber-400/30 text-amber-400 bg-amber-400/5";
}

function getOrderStatusClass(status: string) {
  const s = status.toLowerCase();
  if (s === "delivered" || s === "paid") return "status-completed";
  if (s === "cancelled") return "status-failed";
  return "status-pending";
}

export default function AdminSection() {
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const [activeTab, setActiveTab] = useState("orders");

  // Orders
  const [updatingOrderId, setUpdatingOrderId] = useState<bigint | null>(null);
  const { data: orders = [], isLoading: ordersLoading } = useGetAllOrders();
  const { data: products = [] } = useGetAllProducts();
  const updateOrderStatus = useUpdateOrderStatus();

  // Franchises
  const [updatingFranchiseId, setUpdatingFranchiseId] = useState<bigint | null>(
    null,
  );
  const { data: franchises = [], isLoading: franchisesLoading } =
    useGetAllFranchises();
  const updateFranchiseStatus = useUpdateFranchiseStatus();

  // Users
  const { data: users = [], isLoading: usersLoading } = useGetAllUsers();

  // Workers
  const [showWorkerForm, setShowWorkerForm] = useState(false);
  const [workerName, setWorkerName] = useState("");
  const [workerSpecialty, setWorkerSpecialty] = useState("EV");
  const [workerLocation, setWorkerLocation] = useState("");
  const [workerFranchiseId, setWorkerFranchiseId] = useState("0");
  const [togglingWorkerId, setTogglingWorkerId] = useState<bigint | null>(null);
  const { data: workers = [], isLoading: workersLoading } = useGetAllWorkers();
  const addWorker = useAddWorker();
  const updateWorkerAvailability = useUpdateWorkerAvailability();

  // Jobs
  const [assigningJobId, setAssigningJobId] = useState<bigint | null>(null);
  const [verifyingJobId, setVerifyingJobId] = useState<bigint | null>(null);
  const { data: jobs = [], isLoading: jobsLoading } = useGetAllJobs();
  const autoAssignWorker = useAutoAssignWorker();
  const verifyAndCompleteJob = useVerifyAndCompleteJob();

  // Payment Splits
  const { data: paymentSplits = [], isLoading: splitsLoading } =
    useGetPaymentSplits();

  // Workforce Applications
  const [updatingAppId, setUpdatingAppId] = useState<bigint | null>(null);
  const { data: workforceApps = [], isLoading: workforceLoading } =
    useGetAllWorkforceApplications();
  const updateWorkforceStatus = useUpdateWorkforceApplicationStatus();

  // Support Tickets
  const [resolveTicketId, setResolveTicketId] = useState<bigint | null>(null);
  const [resolveResponse, setResolveResponse] = useState("");
  const [resolvingId, setResolvingId] = useState<bigint | null>(null);
  const { data: supportTickets = [], isLoading: supportLoading } =
    useGetAllSupportTickets();
  const resolveTicketMutation = useResolveSupportTicket();

  const getProductName = (productId: bigint) => {
    const product = products.find((p) => p.id === productId);
    return product?.name ?? `Product #${String(productId)}`;
  };

  const workerNames = new Map(workers.map((w) => [String(w.id), w.name]));

  // Handlers
  const handleOrderStatus = async (id: bigint, status: string) => {
    setUpdatingOrderId(id);
    try {
      await updateOrderStatus.mutateAsync({ id, status });
      toast.success("Order status updated");
    } catch {
      toast.error("Failed to update order status");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleFranchiseStatus = async (
    id: bigint,
    status: string,
    name: string,
  ) => {
    setUpdatingFranchiseId(id);
    try {
      await updateFranchiseStatus.mutateAsync({ id, status });
      toast.success(
        `Franchise application for ${name} ${status.toLowerCase()}`,
      );
    } catch {
      toast.error("Failed to update franchise status");
    } finally {
      setUpdatingFranchiseId(null);
    }
  };

  const handleAddWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workerName.trim() || !workerLocation.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await addWorker.mutateAsync({
        name: workerName.trim(),
        specialty: workerSpecialty,
        location: workerLocation.trim(),
        franchiseId: BigInt(workerFranchiseId || "0"),
      });
      toast.success("Worker added");
      setWorkerName("");
      setWorkerLocation("");
      setShowWorkerForm(false);
    } catch {
      toast.error("Failed to add worker");
    }
  };

  const handleToggleWorker = async (worker: Worker) => {
    setTogglingWorkerId(worker.id);
    try {
      await updateWorkerAvailability.mutateAsync({
        id: worker.id,
        available: !worker.available,
      });
      toast.success(`${worker.name} availability updated`);
    } catch {
      toast.error("Failed to update availability");
    } finally {
      setTogglingWorkerId(null);
    }
  };

  const handleAutoAssign = async (jobId: bigint) => {
    setAssigningJobId(jobId);
    try {
      await autoAssignWorker.mutateAsync(jobId);
      toast.success("Worker assigned automatically");
    } catch {
      toast.error("Failed to auto-assign worker");
    } finally {
      setAssigningJobId(null);
    }
  };

  const handleVerifyJob = async (jobId: bigint) => {
    setVerifyingJobId(jobId);
    try {
      await verifyAndCompleteJob.mutateAsync(jobId);
      toast.success("Job verified & payment released");
    } catch {
      toast.error("Failed to verify job");
    } finally {
      setVerifyingJobId(null);
    }
  };

  const handleWorkforceStatus = async (
    id: bigint,
    status: string,
    name: string,
  ) => {
    setUpdatingAppId(id);
    try {
      await updateWorkforceStatus.mutateAsync({ id, status });
      toast.success(`Application for ${name} ${status.toLowerCase()}`);
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdatingAppId(null);
    }
  };

  const handleResolveTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolveTicketId || !resolveResponse.trim()) {
      toast.error("Please write a response");
      return;
    }
    setResolvingId(resolveTicketId);
    try {
      await resolveTicketMutation.mutateAsync({
        id: resolveTicketId,
        response: resolveResponse.trim(),
      });
      toast.success("Ticket resolved");
      setResolveTicketId(null);
      setResolveResponse("");
    } catch {
      toast.error("Failed to resolve ticket");
    } finally {
      setResolvingId(null);
    }
  };

  if (adminLoading) {
    return (
      <div
        className="flex items-center justify-center py-24"
        data-ocid="admin.loading_state"
      >
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        className="rounded-xl border border-destructive/20 bg-destructive/5 py-16 flex flex-col items-center justify-center gap-3 text-center"
        data-ocid="admin.error_state"
      >
        <Shield className="w-8 h-8 text-destructive/50" />
        <div>
          <p className="text-sm font-medium text-foreground">Access Denied</p>
          <p className="text-xs text-muted-foreground mt-1">
            Admin privileges required
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-3"
      >
        <div className="w-9 h-9 rounded-xl bg-destructive/10 border border-destructive/25 flex items-center justify-center">
          <Shield className="w-4.5 h-4.5 text-destructive" />
        </div>
        <div>
          <h2 className="font-display font-bold text-foreground text-lg">
            Admin Panel
          </h2>
          <p className="text-xs text-muted-foreground">
            Manage all platform data
          </p>
        </div>
        <Badge
          variant="outline"
          className="ml-auto text-[10px] font-mono border-destructive/30 text-destructive"
        >
          Admin Only
        </Badge>
      </motion.div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-5"
      >
        <div className="overflow-x-auto pb-1">
          <TabsList className="bg-secondary border border-border h-9 p-0.5 gap-0.5 w-max">
            <TabsTrigger
              value="orders"
              data-ocid="admin.orders.tab"
              className="text-xs px-3 h-8 data-[state=active]:bg-destructive/10 data-[state=active]:text-destructive data-[state=active]:shadow-none"
            >
              <ShoppingCart className="w-3 h-3 mr-1.5" />
              Orders
            </TabsTrigger>
            <TabsTrigger
              value="users"
              data-ocid="admin.users.tab"
              className="text-xs px-3 h-8 data-[state=active]:bg-destructive/10 data-[state=active]:text-destructive data-[state=active]:shadow-none"
            >
              <Users className="w-3 h-3 mr-1.5" />
              Users
            </TabsTrigger>
            <TabsTrigger
              value="franchise"
              data-ocid="admin.franchise.tab"
              className="text-xs px-3 h-8 data-[state=active]:bg-destructive/10 data-[state=active]:text-destructive data-[state=active]:shadow-none"
            >
              <Store className="w-3 h-3 mr-1.5" />
              Franchise
            </TabsTrigger>
            <TabsTrigger
              value="workers"
              data-ocid="admin.workers.tab"
              className="text-xs px-3 h-8 data-[state=active]:bg-destructive/10 data-[state=active]:text-destructive data-[state=active]:shadow-none"
            >
              <Wrench className="w-3 h-3 mr-1.5" />
              Workers
            </TabsTrigger>
            <TabsTrigger
              value="jobs"
              data-ocid="admin.jobs.tab"
              className="text-xs px-3 h-8 data-[state=active]:bg-destructive/10 data-[state=active]:text-destructive data-[state=active]:shadow-none"
            >
              <Briefcase className="w-3 h-3 mr-1.5" />
              Jobs
            </TabsTrigger>
            <TabsTrigger
              value="workforce"
              data-ocid="admin.workforce.tab"
              className="text-xs px-3 h-8 data-[state=active]:bg-destructive/10 data-[state=active]:text-destructive data-[state=active]:shadow-none"
            >
              <UserPlus className="w-3 h-3 mr-1.5" />
              Workforce
            </TabsTrigger>
            <TabsTrigger
              value="support"
              data-ocid="admin.support.tab"
              className="text-xs px-3 h-8 data-[state=active]:bg-destructive/10 data-[state=active]:text-destructive data-[state=active]:shadow-none"
            >
              <MessageCircle className="w-3 h-3 mr-1.5" />
              Support
            </TabsTrigger>
            <TabsTrigger
              value="payment-splits"
              data-ocid="admin.payment-splits.tab"
              className="text-xs px-3 h-8 data-[state=active]:bg-destructive/10 data-[state=active]:text-destructive data-[state=active]:shadow-none"
            >
              <CreditCard className="w-3 h-3 mr-1.5" />
              Splits
            </TabsTrigger>
          </TabsList>
        </div>

        {/* ─── Orders Tab ─── */}
        <TabsContent value="orders" className="mt-0">
          {ordersLoading ? (
            <div
              className="flex items-center justify-center py-12"
              data-ocid="admin.orders.loading_state"
            >
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : orders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              data-ocid="admin.orders.empty_state"
              className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3 text-center"
            >
              <ShoppingCart className="w-8 h-8 text-muted-foreground/40" />
              <p className="text-sm text-foreground font-medium">
                No orders yet
              </p>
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
                      <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        Order
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        Product
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        User
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        Amount
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        Status
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider text-right">
                        Update
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <AnimatePresence>
                      {orders.map((order, idx) => (
                        <TableRow
                          key={String(order.id)}
                          data-ocid={`admin.orders.row.${idx + 1}`}
                          className="border-border hover:bg-secondary/30 transition-colors"
                        >
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            #{String(order.id)}
                          </TableCell>
                          <TableCell className="text-sm font-medium text-foreground max-w-[160px] truncate">
                            {getProductName(order.productId)}
                          </TableCell>
                          <TableCell className="font-mono text-[11px] text-muted-foreground">
                            {truncatePrincipal(order.user)}
                          </TableCell>
                          <TableCell className="font-display font-bold text-primary text-sm">
                            ₹{Number(order.amount).toLocaleString("en-IN")}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={`text-[10px] px-2 py-0.5 border font-medium capitalize ${getOrderStatusClass(order.status)}`}
                            >
                              {order.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Select
                              value={order.status}
                              onValueChange={(val) =>
                                handleOrderStatus(order.id, val)
                              }
                              disabled={updatingOrderId === order.id}
                            >
                              <SelectTrigger
                                data-ocid={`admin.orders.row.${idx + 1}`}
                                className="h-7 text-xs bg-secondary border-border w-28 ml-auto"
                              >
                                {updatingOrderId === order.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <SelectValue />
                                )}
                              </SelectTrigger>
                              <SelectContent className="bg-popover border-border">
                                {ORDER_STATUSES.map((s) => (
                                  <SelectItem
                                    key={s}
                                    value={s}
                                    className="text-xs"
                                  >
                                    {s}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                      ))}
                    </AnimatePresence>
                  </TableBody>
                </Table>
              </div>
            </motion.div>
          )}
        </TabsContent>

        {/* ─── Users Tab ─── */}
        <TabsContent value="users" className="mt-0">
          {usersLoading ? (
            <div
              className="flex items-center justify-center py-12"
              data-ocid="admin.users.loading_state"
            >
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : users.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              data-ocid="admin.users.empty_state"
              className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3 text-center"
            >
              <Users className="w-8 h-8 text-muted-foreground/40" />
              <p className="text-sm text-foreground font-medium">
                No users registered
              </p>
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
                      <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        Name
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                        Principal
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user, idx) => (
                      <TableRow
                        key={String(user.principal)}
                        data-ocid={`admin.users.row.${idx + 1}`}
                        className="border-border hover:bg-secondary/30 transition-colors"
                      >
                        <TableCell className="text-sm font-medium text-foreground">
                          {user.name || "—"}
                        </TableCell>
                        <TableCell className="font-mono text-[11px] text-muted-foreground">
                          {truncatePrincipal(user.principal)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </motion.div>
          )}
        </TabsContent>

        {/* ─── Franchise Tab ─── */}
        <TabsContent value="franchise" className="mt-0 space-y-3">
          {franchisesLoading ? (
            <div
              className="flex items-center justify-center py-12"
              data-ocid="admin.franchise.loading_state"
            >
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : franchises.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              data-ocid="admin.franchise.empty_state"
              className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3 text-center"
            >
              <Store className="w-8 h-8 text-muted-foreground/40" />
              <p className="text-sm text-foreground font-medium">
                No franchise applications yet
              </p>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3"
            >
              {franchises.map((franchise, idx) => (
                <motion.div
                  key={String(franchise.id)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  data-ocid={`admin.franchise.item.${idx + 1}`}
                  className="rounded-xl border border-border bg-card p-4 flex items-center gap-4 card-glow"
                >
                  <div className="w-10 h-10 rounded-xl bg-secondary border border-border flex items-center justify-center flex-shrink-0">
                    <Store className="w-4.5 h-4.5 text-muted-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-foreground truncate">
                      {franchise.name}
                    </p>
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="w-2.5 h-2.5" />
                      {franchise.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge
                      variant="outline"
                      className={`text-[10px] px-2 py-0.5 border font-medium capitalize ${getFranchiseStatusClass(franchise.status)}`}
                    >
                      {franchise.status}
                    </Badge>
                    {franchise.status === "Pending" && (
                      <>
                        <Button
                          size="sm"
                          onClick={() =>
                            handleFranchiseStatus(
                              franchise.id,
                              "Approved",
                              franchise.name,
                            )
                          }
                          disabled={updatingFranchiseId === franchise.id}
                          data-ocid={`admin.franchise.item.${idx + 1}`}
                          className="h-7 text-xs bg-emerald-400/10 text-emerald-400 border border-emerald-400/30 hover:bg-emerald-400 hover:text-black transition-all"
                          variant="outline"
                        >
                          {updatingFranchiseId === franchise.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                          )}
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          onClick={() =>
                            handleFranchiseStatus(
                              franchise.id,
                              "Rejected",
                              franchise.name,
                            )
                          }
                          disabled={updatingFranchiseId === franchise.id}
                          data-ocid={`admin.franchise.item.${idx + 1}`}
                          className="h-7 text-xs bg-red-400/10 text-red-400 border border-red-400/30 hover:bg-red-400 hover:text-white transition-all"
                          variant="outline"
                        >
                          <XCircle className="w-3 h-3 mr-1" />
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </TabsContent>

        {/* ─── Workers Tab ─── */}
        <TabsContent value="workers" className="mt-0 space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={() => setShowWorkerForm((v) => !v)}
              data-ocid="admin.workers.open_modal_button"
              className="h-8 text-xs gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Worker
            </Button>
          </div>

          {showWorkerForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              data-ocid="admin.workers.modal"
              className="rounded-xl border border-primary/20 bg-primary/5 p-4"
            >
              <form
                onSubmit={handleAddWorker}
                className="grid sm:grid-cols-2 gap-3"
              >
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Name</Label>
                  <Input
                    placeholder="Worker name"
                    value={workerName}
                    onChange={(e) => setWorkerName(e.target.value)}
                    data-ocid="admin.workers.input"
                    className="h-8 text-xs bg-background"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Specialty
                  </Label>
                  <Select
                    value={workerSpecialty}
                    onValueChange={setWorkerSpecialty}
                  >
                    <SelectTrigger
                      data-ocid="admin.workers.select"
                      className="h-8 text-xs bg-background"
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
                  <Label className="text-xs text-muted-foreground">
                    Location
                  </Label>
                  <Input
                    placeholder="City, State"
                    value={workerLocation}
                    onChange={(e) => setWorkerLocation(e.target.value)}
                    data-ocid="admin.workers.input"
                    className="h-8 text-xs bg-background"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">
                    Franchise ID
                  </Label>
                  <Input
                    placeholder="0"
                    type="number"
                    value={workerFranchiseId}
                    onChange={(e) => setWorkerFranchiseId(e.target.value)}
                    data-ocid="admin.workers.input"
                    className="h-8 text-xs bg-background"
                  />
                </div>
                <div className="sm:col-span-2 flex gap-2 justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowWorkerForm(false)}
                    data-ocid="admin.workers.cancel_button"
                    className="h-8 text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={addWorker.isPending}
                    data-ocid="admin.workers.submit_button"
                    className="h-8 text-xs"
                  >
                    {addWorker.isPending ? (
                      <Loader2 className="w-3 h-3 animate-spin mr-1" />
                    ) : null}
                    Add
                  </Button>
                </div>
              </form>
            </motion.div>
          )}

          {workersLoading ? (
            <div
              className="flex items-center justify-center py-12"
              data-ocid="admin.workers.loading_state"
            >
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : workers.length === 0 ? (
            <div
              data-ocid="admin.workers.empty_state"
              className="rounded-xl border border-dashed border-border bg-card/40 py-12 flex flex-col items-center gap-2"
            >
              <Wrench className="w-7 h-7 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">No workers yet</p>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Name
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Specialty
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Location
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Earnings
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider text-right">
                        Available
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {workers.map((worker, idx) => (
                      <TableRow
                        key={String(worker.id)}
                        data-ocid={`admin.workers.row.${idx + 1}`}
                        className="border-border hover:bg-secondary/30"
                      >
                        <TableCell className="text-sm font-medium text-foreground">
                          {worker.name}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${worker.specialty === "EV" ? "border-cyan-400/30 text-cyan-400" : "border-amber-400/30 text-amber-400"}`}
                          >
                            {worker.specialty}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {worker.location}
                        </TableCell>
                        <TableCell className="text-xs text-primary font-semibold">
                          ₹{Number(worker.earnings).toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell className="text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleWorker(worker)}
                            disabled={togglingWorkerId === worker.id}
                            data-ocid={`admin.workers.toggle.${idx + 1}`}
                            className={`w-10 h-5 rounded-full relative transition-colors ${worker.available ? "bg-emerald-500" : "bg-muted"}`}
                          >
                            <span
                              className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${worker.available ? "translate-x-5" : "translate-x-0.5"}`}
                            />
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </TabsContent>

        {/* ─── Jobs Tab ─── */}
        <TabsContent value="jobs" className="mt-0">
          {jobsLoading ? (
            <div
              className="flex items-center justify-center py-12"
              data-ocid="admin.jobs.loading_state"
            >
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : jobs.length === 0 ? (
            <div
              data-ocid="admin.jobs.empty_state"
              className="rounded-xl border border-dashed border-border bg-card/40 py-12 flex flex-col items-center gap-2"
            >
              <Briefcase className="w-7 h-7 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">No jobs yet</p>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        ID
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Type
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Description
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Amount
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Worker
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
                    {jobs.map((job, idx) => (
                      <TableRow
                        key={String(job.id)}
                        data-ocid={`admin.jobs.row.${idx + 1}`}
                        className="border-border hover:bg-secondary/30"
                      >
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          #{String(job.id)}
                        </TableCell>
                        <TableCell className="text-xs font-medium text-foreground">
                          {job.jobType}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[140px] truncate">
                          {job.description}
                        </TableCell>
                        <TableCell className="text-xs text-primary font-semibold">
                          ₹{Number(job.amount).toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {job.workerId !== BigInt(0)
                            ? (workerNames.get(String(job.workerId)) ??
                              `#${String(job.workerId)}`)
                            : "—"}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-1.5 py-0 border font-medium ${JOB_STATUS_CLASSES[job.status] ?? "border-border text-muted-foreground"}`}
                          >
                            {job.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center gap-1.5 justify-end">
                            {job.status === "Pending" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleAutoAssign(job.id)}
                                disabled={assigningJobId === job.id}
                                data-ocid={`admin.jobs.row.${idx + 1}`}
                                className="h-6 text-[10px] border-blue-400/30 text-blue-400 hover:bg-blue-400/10"
                              >
                                {assigningJobId === job.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <UserCheck className="w-3 h-3 mr-1" />
                                )}
                                Assign
                              </Button>
                            )}
                            {job.status === "Completed" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleVerifyJob(job.id)}
                                disabled={verifyingJobId === job.id}
                                data-ocid={`admin.jobs.row.${idx + 1}`}
                                className="h-6 text-[10px] border-teal-400/30 text-teal-400 hover:bg-teal-400/10"
                              >
                                {verifyingJobId === job.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                )}
                                Verify
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </TabsContent>

        {/* ─── Workforce Tab ─── */}
        <TabsContent value="workforce" className="mt-0">
          {workforceLoading ? (
            <div
              className="flex items-center justify-center py-12"
              data-ocid="admin.workforce.loading_state"
            >
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : workforceApps.length === 0 ? (
            <div
              data-ocid="admin.workforce.empty_state"
              className="rounded-xl border border-dashed border-border bg-card/40 py-12 flex flex-col items-center gap-2"
            >
              <UserPlus className="w-7 h-7 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">
                No applications yet
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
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
                    {workforceApps.map((app, idx) => (
                      <TableRow
                        key={String(app.id)}
                        data-ocid={`admin.workforce.row.${idx + 1}`}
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
                          {app.location}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-2 py-0.5 border font-medium ${app.status === "Approved" ? "border-emerald-400/30 text-emerald-400 bg-emerald-400/5" : app.status === "Rejected" ? "border-red-400/30 text-red-400 bg-red-400/5" : "border-amber-400/30 text-amber-400 bg-amber-400/5"}`}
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
                                  handleWorkforceStatus(
                                    app.id,
                                    "Approved",
                                    app.name,
                                  )
                                }
                                disabled={updatingAppId === app.id}
                                data-ocid={`admin.workforce.row.${idx + 1}`}
                                className="h-6 text-[10px] border-emerald-400/30 text-emerald-400 hover:bg-emerald-400/10"
                              >
                                {updatingAppId === app.id ? (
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
                                  handleWorkforceStatus(
                                    app.id,
                                    "Rejected",
                                    app.name,
                                  )
                                }
                                disabled={updatingAppId === app.id}
                                data-ocid={`admin.workforce.row.${idx + 1}`}
                                className="h-6 text-[10px] border-red-400/30 text-red-400 hover:bg-red-400/10"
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
            </div>
          )}
        </TabsContent>

        {/* ─── Support Tab ─── */}
        <TabsContent value="support" className="mt-0 space-y-4">
          {resolveTicketId && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              data-ocid="admin.support.dialog"
              className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4"
            >
              <h3 className="text-sm font-semibold text-foreground mb-3">
                Resolving Ticket #{String(resolveTicketId)}
              </h3>
              <form onSubmit={handleResolveTicket} className="space-y-3">
                <Textarea
                  placeholder="Write your resolution response..."
                  value={resolveResponse}
                  onChange={(e) => setResolveResponse(e.target.value)}
                  rows={3}
                  data-ocid="admin.support.textarea"
                  className="text-sm bg-background resize-none"
                />
                <div className="flex gap-2 justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setResolveTicketId(null)}
                    data-ocid="admin.support.cancel_button"
                    className="h-8 text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={resolveTicketMutation.isPending}
                    data-ocid="admin.support.confirm_button"
                    className="h-8 text-xs"
                  >
                    {resolveTicketMutation.isPending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    )}
                    Resolve
                  </Button>
                </div>
              </form>
            </motion.div>
          )}

          {supportLoading ? (
            <div
              className="flex items-center justify-center py-12"
              data-ocid="admin.support.loading_state"
            >
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : supportTickets.length === 0 ? (
            <div
              data-ocid="admin.support.empty_state"
              className="rounded-xl border border-dashed border-border bg-card/40 py-12 flex flex-col items-center gap-2"
            >
              <MessageCircle className="w-7 h-7 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">
                No support tickets
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {supportTickets.map((ticket, idx) => (
                <motion.div
                  key={String(ticket.id)}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  data-ocid={`admin.support.item.${idx + 1}`}
                  className="rounded-xl border border-border bg-card p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">
                      {ticket.subject}
                    </p>
                    <Badge
                      variant="outline"
                      className={`text-[10px] px-2 py-0.5 border font-medium ${ticket.status === "Resolved" ? "border-emerald-400/30 text-emerald-400 bg-emerald-400/5" : "border-amber-400/30 text-amber-400 bg-amber-400/5"}`}
                    >
                      {ticket.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {ticket.message}
                  </p>
                  {ticket.response && (
                    <div className="rounded-lg bg-emerald-400/5 border border-emerald-400/20 p-2 text-xs text-foreground">
                      <span className="text-[10px] text-emerald-400 font-medium uppercase tracking-wider block mb-1">
                        Response
                      </span>
                      {ticket.response}
                    </div>
                  )}
                  {ticket.status === "Open" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setResolveTicketId(ticket.id);
                        setResolveResponse("");
                      }}
                      disabled={resolvingId === ticket.id}
                      data-ocid={`admin.support.item.${idx + 1}`}
                      className="h-7 text-[11px] border-emerald-400/30 text-emerald-400 hover:bg-emerald-400/10"
                    >
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Resolve
                    </Button>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ─── Payment Splits Tab ─── */}
        <TabsContent value="payment-splits" className="mt-0">
          {splitsLoading ? (
            <div
              className="flex items-center justify-center py-12"
              data-ocid="admin.payment-splits.loading_state"
            >
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : paymentSplits.length === 0 ? (
            <div
              data-ocid="admin.payment-splits.empty_state"
              className="rounded-xl border border-dashed border-border bg-card/40 py-12 flex flex-col items-center gap-2"
            >
              <CreditCard className="w-7 h-7 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">
                No payment splits yet
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        ID
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Job
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Worker (70%)
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Franchise (20%)
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Company (10%)
                      </TableHead>
                      <TableHead className="text-xs text-muted-foreground uppercase tracking-wider">
                        Released
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paymentSplits.map((split, idx) => (
                      <TableRow
                        key={String(split.id)}
                        data-ocid={`admin.payment-splits.row.${idx + 1}`}
                        className="border-border hover:bg-secondary/30"
                      >
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          #{String(split.id)}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          Job #{String(split.jobId)}
                        </TableCell>
                        <TableCell className="text-xs font-semibold text-primary">
                          ₹{Number(split.workerAmount).toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell className="text-xs font-semibold text-emerald-400">
                          ₹
                          {Number(split.franchiseAmount).toLocaleString(
                            "en-IN",
                          )}
                        </TableCell>
                        <TableCell className="text-xs font-semibold text-amber-400">
                          ₹{Number(split.companyAmount).toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`text-[10px] px-2 py-0.5 border font-medium ${split.released ? "border-emerald-400/30 text-emerald-400 bg-emerald-400/5" : "border-amber-400/30 text-amber-400 bg-amber-400/5"}`}
                          >
                            {split.released ? "Released" : "Held"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
