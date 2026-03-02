import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import type { Principal } from "@icp-sdk/core/principal";
import {
  CheckCircle2,
  Loader2,
  MapPin,
  Shield,
  ShoppingCart,
  Store,
  Users,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useGetAllFranchises,
  useGetAllOrders,
  useGetAllProducts,
  useGetAllUsers,
  useIsAdmin,
  useUpdateFranchiseStatus,
  useUpdateOrderStatus,
} from "../hooks/useQueries";

const ORDER_STATUSES = [
  "Paid",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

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
  const [updatingOrderId, setUpdatingOrderId] = useState<bigint | null>(null);
  const [updatingFranchiseId, setUpdatingFranchiseId] = useState<bigint | null>(
    null,
  );

  const { data: orders = [], isLoading: ordersLoading } = useGetAllOrders();
  const { data: users = [], isLoading: usersLoading } = useGetAllUsers();
  const { data: franchises = [], isLoading: franchisesLoading } =
    useGetAllFranchises();
  const { data: products = [] } = useGetAllProducts();

  const updateOrderStatus = useUpdateOrderStatus();
  const updateFranchiseStatus = useUpdateFranchiseStatus();

  const getProductName = (productId: bigint) => {
    const product = products.find((p) => p.id === productId);
    return product?.name ?? `Product #${String(productId)}`;
  };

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
            Manage users, orders &amp; franchise applications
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
        <TabsList className="bg-secondary border border-border h-9 p-0.5 gap-0.5">
          <TabsTrigger
            value="orders"
            data-ocid="admin.orders.tab"
            className="text-xs px-4 h-8 data-[state=active]:bg-destructive/10 data-[state=active]:text-destructive data-[state=active]:shadow-none"
          >
            <ShoppingCart className="w-3.5 h-3.5 mr-1.5" />
            All Orders
          </TabsTrigger>
          <TabsTrigger
            value="users"
            data-ocid="admin.users.tab"
            className="text-xs px-4 h-8 data-[state=active]:bg-destructive/10 data-[state=active]:text-destructive data-[state=active]:shadow-none"
          >
            <Users className="w-3.5 h-3.5 mr-1.5" />
            Users
          </TabsTrigger>
          <TabsTrigger
            value="franchise"
            data-ocid="admin.franchise.tab"
            className="text-xs px-4 h-8 data-[state=active]:bg-destructive/10 data-[state=active]:text-destructive data-[state=active]:shadow-none"
          >
            <Store className="w-3.5 h-3.5 mr-1.5" />
            Franchise
          </TabsTrigger>
        </TabsList>

        {/* All Orders Tab */}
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

        {/* Users Tab */}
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

        {/* Franchise Tab */}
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
      </Tabs>
    </div>
  );
}
