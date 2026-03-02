import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, Bot, Heart, RefreshCw, Wrench } from "lucide-react";
import { motion } from "motion/react";
import { useGetAIRecommendation } from "../hooks/useQueries";

export default function AIAdvisorSection() {
  const {
    data: recommendation,
    isLoading,
    refetch,
    isFetching,
  } = useGetAIRecommendation();

  const cards = [
    {
      icon: Bot,
      label: "AI Recommendation",
      value: recommendation?.recommendation,
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/20",
    },
    {
      icon: Heart,
      label: "Battery Health",
      value: recommendation?.health,
      color: "text-emerald-400",
      bg: "bg-emerald-400/10",
      border: "border-emerald-400/20",
    },
    {
      icon: Wrench,
      label: "Service Due",
      value: recommendation?.service,
      color: "text-amber-400",
      bg: "bg-amber-400/10",
      border: "border-amber-400/20",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-primary" />
          <h3 className="font-display font-semibold text-foreground">
            AI Advisor
          </h3>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => refetch()}
          disabled={isFetching}
          className="h-8 text-xs border-border text-muted-foreground hover:text-foreground"
        >
          <RefreshCw
            className={`w-3 h-3 mr-1.5 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* AI Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background p-6 relative overflow-hidden"
      >
        {/* Background pattern */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "radial-gradient(oklch(0.78 0.15 195) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center flex-shrink-0">
            <motion.div
              animate={{ scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }}
              transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
            >
              <Bot className="w-5 h-5 text-primary" />
            </motion.div>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="font-display font-semibold text-foreground text-sm">
                Nanotic AI Advisor
              </p>
              <div className="flex items-center gap-1 bg-primary/10 border border-primary/20 rounded-full px-2 py-0.5">
                <Activity className="w-2.5 h-2.5 text-primary" />
                <span className="text-[10px] font-mono text-primary">
                  Active
                </span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Real-time insights for your EV fleet — battery health, upcoming
              service needs, and personalized recommendations powered by AI.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Info Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1, duration: 0.4 }}
              className="rounded-xl border border-border bg-card p-5 card-glow"
            >
              <div className="flex items-center gap-2 mb-3">
                <div
                  className={`w-7 h-7 rounded-lg ${card.bg} border ${card.border} flex items-center justify-center`}
                >
                  <Icon className={`w-3.5 h-3.5 ${card.color}`} />
                </div>
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                  {card.label}
                </p>
              </div>
              {isLoading ? (
                <Skeleton className="h-5 w-full bg-muted" />
              ) : (
                <p className={`font-semibold text-sm ${card.color}`}>
                  {card.value ?? "N/A"}
                </p>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
