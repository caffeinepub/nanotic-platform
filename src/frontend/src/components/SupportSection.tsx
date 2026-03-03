import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2,
  HelpCircle,
  Loader2,
  MessageCircle,
  Plus,
  Send,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { SupportTicket } from "../backend.d";
import {
  useCreateSupportTicket,
  useGetAllSupportTickets,
  useGetMySupportTickets,
  useIsAdmin,
  useResolveSupportTicket,
} from "../hooks/useQueries";

const STATUS_CLASSES: Record<string, string> = {
  Open: "border-amber-400/40 text-amber-400 bg-amber-400/5",
  Resolved: "border-emerald-400/40 text-emerald-400 bg-emerald-400/5",
  Closed: "border-muted-foreground/20 text-muted-foreground bg-muted/5",
};

function TicketCard({
  ticket,
  idx,
  isAdmin,
  onResolve,
  resolvingId,
}: {
  ticket: SupportTicket;
  idx: number;
  isAdmin: boolean;
  onResolve: (ticket: SupportTicket) => void;
  resolvingId: bigint | null;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.05 }}
      data-ocid={`support.item.${idx + 1}`}
      className="rounded-xl border border-border bg-card p-4 space-y-3 card-glow"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-secondary border border-border flex items-center justify-center flex-shrink-0">
            <MessageCircle className="w-3.5 h-3.5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground leading-tight">
              {ticket.subject}
            </p>
            <p className="font-mono text-[10px] text-muted-foreground">
              Ticket #{String(ticket.id)}
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className={`text-[10px] px-2 py-0.5 border font-medium ${STATUS_CLASSES[ticket.status] ?? "border-border text-muted-foreground"}`}
        >
          {ticket.status}
        </Badge>
      </div>

      <p className="text-xs text-muted-foreground line-clamp-3">
        {ticket.message}
      </p>

      {ticket.response && (
        <div className="rounded-lg bg-emerald-400/5 border border-emerald-400/20 p-3">
          <p className="text-[10px] font-medium text-emerald-400 mb-1 uppercase tracking-wider">
            Admin Response
          </p>
          <p className="text-xs text-foreground">{ticket.response}</p>
        </div>
      )}

      {isAdmin && ticket.status === "Open" && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => onResolve(ticket)}
          disabled={resolvingId === ticket.id}
          data-ocid={`support.item.${idx + 1}`}
          className="h-7 text-[11px] w-full border-emerald-400/30 text-emerald-400 hover:bg-emerald-400/10"
        >
          {resolvingId === ticket.id ? (
            <Loader2 className="w-3 h-3 animate-spin mr-1" />
          ) : (
            <CheckCircle2 className="w-3 h-3 mr-1" />
          )}
          Resolve Ticket
        </Button>
      )}
    </motion.div>
  );
}

export default function SupportSection() {
  const { data: isAdmin } = useIsAdmin();
  const { data: myTickets = [], isLoading: myLoading } =
    useGetMySupportTickets();
  const { data: allTickets = [], isLoading: allLoading } =
    useGetAllSupportTickets();

  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  // Resolve state
  const [resolveTicket, setResolveTicket] = useState<SupportTicket | null>(
    null,
  );
  const [response, setResponse] = useState("");
  const [resolvingId, setResolvingId] = useState<bigint | null>(null);

  const createTicket = useCreateSupportTicket();
  const resolveTicketMutation = useResolveSupportTicket();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await createTicket.mutateAsync({
        subject: subject.trim(),
        message: message.trim(),
      });
      toast.success("Support ticket created");
      setSubject("");
      setMessage("");
      setShowForm(false);
    } catch {
      toast.error("Failed to create ticket");
    }
  };

  const handleResolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolveTicket || !response.trim()) {
      toast.error("Please provide a response");
      return;
    }
    setResolvingId(resolveTicket.id);
    try {
      await resolveTicketMutation.mutateAsync({
        id: resolveTicket.id,
        response: response.trim(),
      });
      toast.success("Ticket resolved");
      setResolveTicket(null);
      setResponse("");
    } catch {
      toast.error("Failed to resolve ticket");
    } finally {
      setResolvingId(null);
    }
  };

  const tickets = isAdmin ? allTickets : myTickets;
  const isLoading = isAdmin ? allLoading : myLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-orange-400/10 border border-orange-400/25 flex items-center justify-center">
            <HelpCircle className="w-4.5 h-4.5 text-orange-400" />
          </div>
          <div>
            <h2 className="font-display font-bold text-foreground text-lg">
              Support
            </h2>
            <p className="text-xs text-muted-foreground">
              {isAdmin ? "Manage all tickets" : "Get help from our team"}
            </p>
          </div>
        </div>
        {!isAdmin && (
          <Button
            size="sm"
            onClick={() => setShowForm((v) => !v)}
            data-ocid="support.open_modal_button"
            className="h-8 text-xs gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Raise Ticket
          </Button>
        )}
      </motion.div>

      {/* Create Ticket Form */}
      {!isAdmin && showForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          data-ocid="support.modal"
          className="rounded-xl border border-orange-400/20 bg-orange-400/5 p-5"
        >
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Plus className="w-4 h-4 text-orange-400" />
            Raise a Support Ticket
          </h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="support-subject"
                className="text-xs text-muted-foreground"
              >
                Subject
              </Label>
              <Input
                id="support-subject"
                placeholder="Unable to book a technician"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                data-ocid="support.input"
                className="h-9 text-sm bg-background"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="support-message"
                className="text-xs text-muted-foreground"
              >
                Message
              </Label>
              <Textarea
                id="support-message"
                placeholder="Describe your issue in detail..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                data-ocid="support.textarea"
                className="text-sm bg-background resize-none"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowForm(false)}
                data-ocid="support.cancel_button"
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={createTicket.isPending}
                data-ocid="support.submit_button"
                className="h-8 text-xs"
              >
                {createTicket.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                ) : (
                  <Send className="w-3.5 h-3.5 mr-1" />
                )}
                Submit Ticket
              </Button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Resolve Ticket Form (Admin) */}
      {isAdmin && resolveTicket && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          data-ocid="support.dialog"
          className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-5"
        >
          <h3 className="text-sm font-semibold text-foreground mb-2">
            Resolving:{" "}
            <span className="text-primary">{resolveTicket.subject}</span>
          </h3>
          <form onSubmit={handleResolve} className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Response</Label>
              <Textarea
                placeholder="Write your resolution response..."
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                rows={3}
                data-ocid="support.textarea"
                className="text-sm bg-background resize-none"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setResolveTicket(null)}
                data-ocid="support.cancel_button"
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={resolveTicketMutation.isPending}
                data-ocid="support.confirm_button"
                className="h-8 text-xs"
              >
                {resolveTicketMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                )}
                Send Resolution
              </Button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Tickets List */}
      {isLoading ? (
        <div
          className="grid sm:grid-cols-2 gap-4"
          data-ocid="support.loading_state"
        >
          {["a", "b", "c", "d"].map((k) => (
            <Skeleton key={k} className="h-40 rounded-xl bg-muted" />
          ))}
        </div>
      ) : tickets.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="support.empty_state"
          className="rounded-xl border border-dashed border-border bg-card/40 py-16 flex flex-col items-center justify-center gap-3"
        >
          <MessageCircle className="w-8 h-8 text-muted-foreground/30" />
          <p className="text-sm text-muted-foreground">No tickets yet</p>
          {!isAdmin && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowForm(true)}
              data-ocid="support.primary_button"
              className="text-xs mt-1"
            >
              Raise your first ticket
            </Button>
          )}
        </motion.div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {tickets.map((ticket, idx) => (
            <TicketCard
              key={String(ticket.id)}
              ticket={ticket}
              idx={idx}
              isAdmin={!!isAdmin}
              onResolve={(t) => {
                setResolveTicket(t);
                setResponse("");
              }}
              resolvingId={resolvingId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
