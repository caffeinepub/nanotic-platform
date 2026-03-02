import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  IndianRupee,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetStats, useIsAdmin } from "../hooks/useQueries";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function DashboardSection({
  profileName,
}: {
  profileName?: string;
}) {
  const { identity } = useInternetIdentity();
  const { data: stats, isLoading: statsLoading } = useGetStats();
  const { data: isAdmin } = useIsAdmin();

  const principalStr = identity?.getPrincipal().toString() ?? "";
  const shortPrincipal = principalStr
    ? `${principalStr.slice(0, 8)}...${principalStr.slice(-5)}`
    : null;

  const statItems = [
    {
      label: "Total Users",
      value: stats ? String(stats.totalUsers) : "—",
      icon: Users,
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/20",
    },
    {
      label: "Total Orders",
      value: stats ? String(stats.totalOrders) : "—",
      icon: ShoppingCart,
      color: "text-emerald-400",
      bg: "bg-emerald-400/10",
      border: "border-emerald-400/20",
    },
    {
      label: "Total Revenue",
      value: stats
        ? `₹${Number(stats.totalRevenue).toLocaleString("en-IN")}`
        : "—",
      icon: IndianRupee,
      color: "text-amber-400",
      bg: "bg-amber-400/10",
      border: "border-amber-400/20",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Panel */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-2xl border border-border"
      >
        <div
          className="absolute inset-0 bg-cover bg-center opacity-15"
          style={{
            backgroundImage:
              "url('/assets/generated/nanotic-hero-bg.dim_1400x500.jpg')",
          }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
        <div className="relative px-8 py-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary" />
            </div>
            <Badge
              variant="outline"
              className="text-[10px] font-mono tracking-widest border-primary/30 text-primary uppercase"
            >
              Nanotic Platform
            </Badge>
          </div>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-foreground mb-2">
            Welcome back,{" "}
            <span className="text-primary">{profileName ?? "Explorer"}</span>
          </h2>
          <p className="text-muted-foreground text-sm max-w-md">
            Manage your EV & Solar ecosystem — companies, products, rentals,
            franchise, and more.
          </p>
          {shortPrincipal && (
            <p className="font-mono text-xs text-muted-foreground/60 mt-3">
              Principal: {shortPrincipal}
            </p>
          )}
        </div>
      </motion.div>

      {/* Admin Stats */}
      {isAdmin && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-primary" />
            <h3 className="font-display font-semibold text-foreground">
              Platform Stats
            </h3>
            <Badge
              variant="outline"
              className="text-[10px] font-mono border-primary/30 text-primary"
            >
              Admin
            </Badge>
          </div>
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid sm:grid-cols-3 gap-4"
          >
            {statItems.map((stat) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  variants={item}
                  className="stat-card rounded-xl border border-border p-5 card-glow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      {stat.label}
                    </p>
                    <div
                      className={`w-8 h-8 rounded-lg ${stat.bg} border ${stat.border} flex items-center justify-center`}
                    >
                      <Icon className={`w-4 h-4 ${stat.color}`} />
                    </div>
                  </div>
                  {statsLoading ? (
                    <Skeleton className="h-8 w-24 bg-muted" />
                  ) : (
                    <p
                      className={`font-display font-bold text-2xl ${stat.color}`}
                    >
                      {stat.value}
                    </p>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      )}

      {/* Quick Access Cards */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Package className="w-4 h-4 text-primary" />
          <h3 className="font-display font-semibold text-foreground">
            Quick Overview
          </h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-card/60 p-5 space-y-2">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
              Platform
            </p>
            <p className="font-display font-semibold text-foreground">
              Nanotic EV & Solar
            </p>
            <p className="text-sm text-muted-foreground">
              India's next-gen clean energy marketplace. Manage companies, list
              products, rent EVs, apply for franchise, and track your vehicles.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card/60 p-5 space-y-2">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
              Powered By
            </p>
            <p className="font-display font-semibold text-foreground">
              Internet Computer (ICP)
            </p>
            <p className="text-sm text-muted-foreground">
              Fully decentralized backend on the Internet Computer blockchain.
              Your data, your control — no central server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
