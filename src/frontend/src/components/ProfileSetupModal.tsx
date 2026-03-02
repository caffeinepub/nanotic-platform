import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, User, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useSaveCallerUserProfile } from "../hooks/useQueries";

export default function ProfileSetupModal({
  onComplete,
}: { onComplete: (name: string) => void }) {
  const [name, setName] = useState("");
  const saveProfile = useSaveCallerUserProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter your name");
      return;
    }
    try {
      await saveProfile.mutateAsync({ name: name.trim() });
      toast.success(`Welcome to Nanotic, ${name.trim()}!`);
      onComplete(name.trim());
    } catch {
      toast.error("Failed to save profile");
    }
  };

  return (
    <div className="min-h-screen bg-background grid-bg flex items-center justify-center p-4">
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: "oklch(0.78 0.15 195)" }}
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm relative z-10"
      >
        <div className="rounded-2xl border border-border bg-card/90 backdrop-blur-sm overflow-hidden">
          <div className="p-6 border-b border-border text-center">
            <div className="w-12 h-12 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center mx-auto mb-3">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <h2 className="font-display font-bold text-xl text-foreground">
              Complete Your Profile
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Tell us your name to get started
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="user-name"
                className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
              >
                Your Name
              </Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                  <User className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
                <Input
                  id="user-name"
                  placeholder="e.g. Arjun Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-secondary border-border h-11 text-sm pl-9 placeholder:text-muted-foreground/50"
                  autoComplete="name"
                  autoFocus
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={saveProfile.isPending}
              className="w-full h-11 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
            >
              {saveProfile.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Enter Platform →"
              )}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
