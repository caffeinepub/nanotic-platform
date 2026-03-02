import { Badge } from "@/components/ui/badge";
import { ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import { useGetAllProducts, useGetMyOrders } from "../hooks/useQueries";

function getStatusClass(status: string) {
  const s = status.toLowerCase();
  if (s === "completed" || s === "delivered") return "status-completed";
  if (s === "pending" || s === "processing") return "status-pending";
  if (s === "cancelled" || s === "failed") return "status-failed";
  return "status-pending";
}

export default function OrdersSection() {
  const { data: orders = [], isLoading } = useGetMyOrders();
  const { data: products = [] } = useGetAllProducts();

  const getProductName = (productId: bigint) => {
    const product = products.find((p) => p.id === productId);
    return product?.name ?? `Product #${String(productId)}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 text-primary" />
          <h3 className="font-display font-semibold text-foreground">
            My Orders
          </h3>
        </div>
        {!isLoading && (
          <span className="font-mono text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-md border border-border">
            {orders.length} orders
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 rounded-xl border border-border bg-card animate-pulse"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="orders.empty_state"
          className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3 text-center"
        >
          <ShoppingCart className="w-8 h-8 text-muted-foreground/40" />
          <div>
            <p className="text-sm font-medium text-foreground">No orders yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Browse Products and place your first order
            </p>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-3"
        >
          {orders.map((order, idx) => (
            <motion.div
              key={String(order.id)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06, duration: 0.3 }}
              data-ocid={`orders.item.${idx + 1}`}
              className="rounded-xl border border-border bg-card p-4 card-glow"
            >
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <ShoppingCart className="w-4 h-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-foreground truncate">
                      {getProductName(order.productId)}
                    </p>
                    <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                      Order #{String(order.id)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0 flex-wrap">
                  <span className="font-display font-bold text-primary text-base">
                    ₹{Number(order.amount).toLocaleString("en-IN")}
                  </span>
                  <Badge
                    variant="outline"
                    className={`text-xs font-medium capitalize px-2.5 py-0.5 border ${getStatusClass(order.status)}`}
                  >
                    {order.status}
                  </Badge>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
