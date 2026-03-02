import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, Car, MapPin, Navigation, RefreshCw } from "lucide-react";
import { motion } from "motion/react";
import { useGetTrackingInfo } from "../hooks/useQueries";

export default function TrackingSection() {
  const {
    data: tracking,
    isLoading,
    refetch,
    isFetching,
  } = useGetTrackingInfo();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Navigation className="w-4 h-4 text-primary" />
          <h3 className="font-display font-semibold text-foreground">
            Vehicle Tracking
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

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl border border-border bg-card overflow-hidden"
      >
        {/* Map Placeholder */}
        <div className="relative h-64 bg-gradient-to-br from-background to-card overflow-hidden">
          {/* Grid pattern */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(oklch(0.78 0.15 195 / 0.3) 1px, transparent 1px), linear-gradient(90deg, oklch(0.78 0.15 195 / 0.3) 1px, transparent 1px)",
              backgroundSize: "30px 30px",
            }}
          />
          {/* Roads */}
          <svg
            className="absolute inset-0 w-full h-full opacity-20"
            viewBox="0 0 400 250"
            fill="none"
            aria-hidden="true"
            role="presentation"
          >
            <title>Map roads</title>
            <line
              x1="0"
              y1="125"
              x2="400"
              y2="125"
              stroke="oklch(0.78 0.15 195)"
              strokeWidth="3"
            />
            <line
              x1="200"
              y1="0"
              x2="200"
              y2="250"
              stroke="oklch(0.78 0.15 195)"
              strokeWidth="3"
            />
            <line
              x1="0"
              y1="62"
              x2="400"
              y2="62"
              stroke="oklch(0.78 0.15 195)"
              strokeWidth="1.5"
            />
            <line
              x1="0"
              y1="188"
              x2="400"
              y2="188"
              stroke="oklch(0.78 0.15 195)"
              strokeWidth="1.5"
            />
            <line
              x1="100"
              y1="0"
              x2="100"
              y2="250"
              stroke="oklch(0.78 0.15 195)"
              strokeWidth="1.5"
            />
            <line
              x1="300"
              y1="0"
              x2="300"
              y2="250"
              stroke="oklch(0.78 0.15 195)"
              strokeWidth="1.5"
            />
          </svg>

          {/* Vehicle Blip */}
          <motion.div
            animate={{
              x: [0, 15, -10, 8, 0],
              y: [0, -8, 12, -5, 0],
            }}
            transition={{
              duration: 8,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <div className="relative">
              {/* Pulse rings */}
              <motion.div
                animate={{ scale: [1, 2.5], opacity: [0.5, 0] }}
                transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                className="absolute -inset-3 rounded-full bg-primary/30"
              />
              <motion.div
                animate={{ scale: [1, 2], opacity: [0.3, 0] }}
                transition={{
                  duration: 2,
                  repeat: Number.POSITIVE_INFINITY,
                  delay: 0.5,
                }}
                className="absolute -inset-3 rounded-full bg-primary/20"
              />
              <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center shadow-neon">
                <Car className="w-3.5 h-3.5 text-primary-foreground" />
              </div>
            </div>
          </motion.div>

          {/* Live Badge */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-background/80 backdrop-blur-sm border border-border rounded-full px-3 py-1.5">
            <motion.div
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
              className="w-1.5 h-1.5 rounded-full bg-primary"
            />
            <span className="text-[10px] font-mono text-primary uppercase tracking-wider">
              Live
            </span>
          </div>

          {/* Auto-refresh badge */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-background/80 backdrop-blur-sm border border-border rounded-full px-3 py-1.5">
            <Activity className="w-3 h-3 text-muted-foreground" />
            <span className="text-[10px] font-mono text-muted-foreground">
              Updates every 10s
            </span>
          </div>
        </div>

        {/* Info Panel */}
        <div className="p-5 border-t border-border">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                Vehicle
              </p>
              {isLoading ? (
                <Skeleton className="h-6 w-40 bg-muted" />
              ) : (
                <div className="flex items-center gap-2">
                  <Car className="w-4 h-4 text-primary" />
                  <p className="font-semibold text-foreground">
                    {tracking?.vehicle ?? "No vehicle assigned"}
                  </p>
                </div>
              )}
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                Location
              </p>
              {isLoading ? (
                <Skeleton className="h-6 w-48 bg-muted" />
              ) : (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  <p className="font-semibold text-foreground">
                    {tracking?.location ?? "Location unavailable"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
