import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CheckCircle,
  CreditCard,
  Loader2,
  Search,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { PaymentStatus } from "../backend.d";
import { useVerifyPayment } from "../hooks/useQueries";

export default function PaymentSection() {
  const [paymentId, setPaymentId] = useState("");
  const [result, setResult] = useState<PaymentStatus | null>(null);

  const verifyPayment = useVerifyPayment();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentId.trim()) {
      toast.error("Please enter a payment ID");
      return;
    }
    setResult(null);
    try {
      const res = await verifyPayment.mutateAsync(paymentId.trim());
      setResult(res);
      if (res.status.toLowerCase() === "success") {
        toast.success("Payment verified successfully!");
      } else {
        toast.error(`Payment verification: ${res.message}`);
      }
    } catch {
      toast.error("Failed to verify payment");
    }
  };

  const isSuccess = result?.status.toLowerCase() === "success";

  return (
    <div className="max-w-xl space-y-6">
      <div className="flex items-center gap-2">
        <CreditCard className="w-4 h-4 text-primary" />
        <h3 className="font-display font-semibold text-foreground">
          Payment Verification
        </h3>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-xl border border-border bg-card overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-border">
          <p className="text-[11px] text-muted-foreground">
            Enter your payment ID to verify transaction status
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="payment-id"
              className="text-xs font-medium text-muted-foreground uppercase tracking-wider"
            >
              Payment ID
            </Label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <CreditCard className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
              <Input
                id="payment-id"
                placeholder="e.g. PAY_123456789"
                value={paymentId}
                onChange={(e) => setPaymentId(e.target.value)}
                className="bg-secondary border-border h-10 text-sm pl-9 font-mono placeholder:text-muted-foreground/50"
                autoComplete="off"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={verifyPayment.isPending}
            className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-sm"
          >
            {verifyPayment.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Verify Payment
              </>
            )}
          </Button>
        </form>

        {/* Result */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div
                className={`mx-5 mb-5 rounded-xl border p-4 flex items-start gap-3 ${
                  isSuccess
                    ? "bg-emerald-400/5 border-emerald-400/20"
                    : "bg-destructive/5 border-destructive/20"
                }`}
              >
                {isSuccess ? (
                  <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p
                      className={`font-semibold text-sm ${isSuccess ? "text-emerald-400" : "text-destructive"}`}
                    >
                      {isSuccess ? "Verified" : "Failed"}
                    </p>
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${
                        isSuccess ? "status-success" : "status-failed"
                      } border`}
                    >
                      {result.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-foreground/80">{result.message}</p>
                  <p className="font-mono text-[11px] text-muted-foreground mt-1">
                    ID: {paymentId}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Info Box */}
      <div className="rounded-xl border border-border bg-card/50 p-4 space-y-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Supported Formats
        </p>
        <div className="flex flex-wrap gap-2">
          {["PAY_xxx", "TXN_xxx", "ORDER_xxx", "INV_xxx"].map((fmt) => (
            <span
              key={fmt}
              className="font-mono text-[11px] bg-secondary border border-border px-2 py-1 rounded-md text-muted-foreground"
            >
              {fmt}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
