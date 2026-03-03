import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
  Wallet,
  Wrench,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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

// Sample order data for chart (6 months)
const orderChartData = [
  { month: "Oct", orders: 3 },
  { month: "Nov", orders: 7 },
  { month: "Dec", orders: 12 },
  { month: "Jan", orders: 9 },
  { month: "Feb", orders: 15 },
  { month: "Mar", orders: 21 },
];

const revenueChartData = [
  { month: "Oct", revenue: 42000 },
  { month: "Nov", revenue: 95000 },
  { month: "Dec", revenue: 168000 },
  { month: "Jan", revenue: 120000 },
  { month: "Feb", revenue: 210000 },
  { month: "Mar", revenue: 295000 },
];

interface TooltipPayload {
  value: number;
  name: string;
}

interface TooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: TooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg">
        <p className="text-xs text-muted-foreground font-mono mb-1">{label}</p>
        <p className="text-sm font-semibold text-primary">
          {payload[0].name === "revenue"
            ? `₹${Number(payload[0].value).toLocaleString("en-IN")}`
            : payload[0].value}
        </p>
      </div>
    );
  }
  return null;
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

  const s = stats ?? null;
  const statItems = [
    {
      label: "Total Users",
      value: s ? String(s.totalUsers) : "—",
      icon: Users,
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/20",
    },
    {
      label: "Total Orders",
      value: s ? String(s.totalOrders) : "—",
      icon: ShoppingCart,
      color: "text-emerald-400",
      bg: "bg-emerald-400/10",
      border: "border-emerald-400/20",
    },
    {
      label: "Total Revenue",
      value: s ? `₹${Number(s.totalRevenue).toLocaleString("en-IN")}` : "—",
      icon: IndianRupee,
      color: "text-amber-400",
      bg: "bg-amber-400/10",
      border: "border-amber-400/20",
    },
    {
      label: "Total Workers",
      value: s ? String(s.totalWorkers) : "—",
      icon: Wrench,
      color: "text-cyan-400",
      bg: "bg-cyan-400/10",
      border: "border-cyan-400/20",
    },
    {
      label: "Total Jobs",
      value: s ? String(s.totalJobs) : "—",
      icon: Briefcase,
      color: "text-purple-400",
      bg: "bg-purple-400/10",
      border: "border-purple-400/20",
    },
    {
      label: "Completed Jobs",
      value: s ? String(s.completedJobs) : "—",
      icon: CheckCircle2,
      color: "text-teal-400",
      bg: "bg-teal-400/10",
      border: "border-teal-400/20",
    },
    {
      label: "Pending Jobs",
      value: s ? String(s.pendingJobs) : "—",
      icon: Clock,
      color: "text-orange-400",
      bg: "bg-orange-400/10",
      border: "border-orange-400/20",
    },
    {
      label: "Payment Released",
      value: s
        ? `₹${Number(s.totalPaymentReleased).toLocaleString("en-IN")}`
        : "—",
      icon: Wallet,
      color: "text-pink-400",
      bg: "bg-pink-400/10",
      border: "border-pink-400/20",
    },
  ];

  // Payment split donut data
  const splitData = [
    { name: "Worker (70%)", value: 70, color: "oklch(0.75 0.15 195)" },
    { name: "Franchise (20%)", value: 20, color: "oklch(0.75 0.18 150)" },
    { name: "Company (10%)", value: 10, color: "oklch(0.75 0.12 80)" },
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
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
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

          {/* Charts */}
          <div className="grid md:grid-cols-3 gap-4 mt-4">
            {/* Orders Chart */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center gap-2 mb-4">
                <ShoppingCart className="w-3.5 h-3.5 text-primary" />
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Orders (6M Trend)
                </p>
              </div>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart
                  data={orderChartData}
                  margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.22 0.015 240)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 10, fill: "oklch(0.55 0.01 230)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "oklch(0.55 0.01 230)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="orders"
                    fill="oklch(0.78 0.15 195 / 0.7)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Revenue Chart */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center gap-2 mb-4">
                <IndianRupee className="w-3.5 h-3.5 text-amber-400" />
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Revenue (6M Trend)
                </p>
              </div>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart
                  data={revenueChartData}
                  margin={{ top: 0, right: 0, left: -10, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="oklch(0.22 0.015 240)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 10, fill: "oklch(0.55 0.01 230)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "oklch(0.55 0.01 230)" }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar
                    dataKey="revenue"
                    fill="oklch(0.78 0.18 80 / 0.7)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Payment Split Donut */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center gap-2 mb-4">
                <Wallet className="w-3.5 h-3.5 text-pink-400" />
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Payment Split
                </p>
              </div>
              <ResponsiveContainer width="100%" height={120}>
                <PieChart>
                  <Pie
                    data={splitData}
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={55}
                    dataKey="value"
                    paddingAngle={3}
                  >
                    {splitData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      `${value}%`,
                      name,
                    ]}
                    contentStyle={{
                      background: "oklch(0.12 0.02 240)",
                      border: "1px solid oklch(0.22 0.015 240)",
                      borderRadius: "8px",
                      fontSize: "11px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1 mt-2">
                {splitData.map((d) => (
                  <div
                    key={d.name}
                    className="flex items-center gap-2 text-[11px]"
                  >
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: d.color }}
                    />
                    <span className="text-muted-foreground">{d.name}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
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
