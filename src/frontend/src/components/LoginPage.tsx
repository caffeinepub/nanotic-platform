import { Button } from "@/components/ui/button";
import { Globe, Loader2, LogIn, Shield, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background grid-bg flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-10"
        style={{
          backgroundImage:
            "url('/assets/generated/nanotic-hero-bg.dim_1400x500.jpg')",
        }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-transparent to-background/80" />

      {/* Radial glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: "oklch(0.78 0.15 195)" }}
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 w-full max-w-sm"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/15 border border-primary/30 mb-4"
            style={{ boxShadow: "0 0 40px oklch(0.78 0.15 195 / 0.2)" }}
          >
            <Zap className="w-8 h-8 text-primary" />
          </motion.div>
          <h1 className="font-display font-bold text-3xl text-foreground tracking-tight">
            Nanotic
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            EV &amp; Solar Marketplace
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-6 space-y-6">
          <div className="space-y-1 text-center">
            <h2 className="font-display font-semibold text-foreground text-lg">
              Welcome back
            </h2>
            <p className="text-sm text-muted-foreground">
              Sign in to access your dashboard
            </p>
          </div>

          <Button
            onClick={login}
            disabled={isLoggingIn}
            className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-sm"
            style={{ boxShadow: "0 0 20px oklch(0.78 0.15 195 / 0.3)" }}
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <LogIn className="mr-2 h-4 w-4" />
                Sign In
              </>
            )}
          </Button>

          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { icon: Shield, label: "Secure", desc: "Blockchain auth" },
              { icon: Globe, label: "Decentralized", desc: "On ICP" },
              { icon: Zap, label: "Instant", desc: "No password" },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="text-center space-y-1">
                <div className="w-7 h-7 rounded-lg bg-secondary border border-border flex items-center justify-center mx-auto">
                  <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
                <p className="text-[10px] font-medium text-foreground">
                  {label}
                </p>
                <p className="text-[10px] text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-center text-[11px] text-muted-foreground/60 mt-6">
          &copy; {new Date().getFullYear()} Nanotic &middot; Built with{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary/70 hover:text-primary transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </motion.div>
    </div>
  );
}
