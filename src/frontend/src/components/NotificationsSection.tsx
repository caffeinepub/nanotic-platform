import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, BellOff, CheckCheck, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { Notification } from "../backend.d";
import {
  useGetMyNotifications,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
} from "../hooks/useQueries";

const CATEGORY_CLASSES: Record<string, string> = {
  job: "border-purple-400/40 text-purple-400 bg-purple-400/5",
  payment: "border-emerald-400/40 text-emerald-400 bg-emerald-400/5",
  system: "border-blue-400/40 text-blue-400 bg-blue-400/5",
};

const CATEGORY_ICONS: Record<string, string> = {
  job: "💼",
  payment: "💰",
  system: "🔔",
};

function NotificationItem({
  notification,
  idx,
  onMarkRead,
  isMarking,
}: {
  notification: Notification;
  idx: number;
  onMarkRead: (id: bigint) => void;
  isMarking: boolean;
}) {
  const categoryCls =
    CATEGORY_CLASSES[notification.category] ??
    "border-border text-muted-foreground bg-muted/5";
  const icon = CATEGORY_ICONS[notification.category] ?? "🔔";

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: idx * 0.04 }}
      data-ocid={`notifications.item.${idx + 1}`}
      onClick={() => !notification.read && onMarkRead(notification.id)}
      className={`rounded-xl border p-4 flex items-start gap-3 transition-all cursor-pointer ${
        notification.read
          ? "border-border bg-card/40 opacity-60"
          : "border-primary/20 bg-primary/5 hover:bg-primary/8"
      }`}
    >
      <div
        className={`w-8 h-8 rounded-lg border flex items-center justify-center text-base flex-shrink-0 ${categoryCls}`}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p
            className={`text-sm leading-snug ${notification.read ? "text-muted-foreground" : "text-foreground font-medium"}`}
          >
            {notification.message}
          </p>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <Badge
              variant="outline"
              className={`text-[10px] px-1.5 py-0.5 font-medium capitalize ${categoryCls}`}
            >
              {notification.category}
            </Badge>
            {!notification.read && (
              <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
            )}
          </div>
        </div>
        {isMarking && !notification.read && (
          <Loader2 className="w-3 h-3 animate-spin text-muted-foreground mt-1" />
        )}
      </div>
    </motion.div>
  );
}

export default function NotificationsSection() {
  const { data: notifications = [], isLoading } = useGetMyNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = async (id: bigint) => {
    try {
      await markRead.mutateAsync(id);
    } catch {
      toast.error("Failed to mark as read");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllRead.mutateAsync();
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark all as read");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3">
          <div className="relative w-9 h-9 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center">
            <Bell className="w-4.5 h-4.5 text-primary" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </div>
          <div>
            <h2 className="font-display font-bold text-foreground text-lg">
              Notifications
            </h2>
            <p className="text-xs text-muted-foreground">
              {unreadCount > 0 ? `${unreadCount} unread` : "All caught up!"}
            </p>
          </div>
        </div>
        {unreadCount > 0 && (
          <Button
            size="sm"
            variant="outline"
            onClick={handleMarkAllRead}
            disabled={markAllRead.isPending}
            data-ocid="notifications.primary_button"
            className="h-8 text-xs gap-1.5"
          >
            {markAllRead.isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <CheckCheck className="w-3.5 h-3.5" />
            )}
            Mark All Read
          </Button>
        )}
      </motion.div>

      {/* Category Legend */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(CATEGORY_CLASSES).map(([cat, cls]) => (
          <span
            key={cat}
            className={`text-[11px] px-2.5 py-1 rounded-full border font-medium capitalize ${cls}`}
          >
            {CATEGORY_ICONS[cat]} {cat}
          </span>
        ))}
      </div>

      {/* Notifications List */}
      {isLoading ? (
        <div className="space-y-3" data-ocid="notifications.loading_state">
          {["a", "b", "c", "d", "e"].map((k) => (
            <Skeleton key={k} className="h-16 rounded-xl bg-muted" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          data-ocid="notifications.empty_state"
          className="rounded-xl border border-dashed border-border bg-card/40 py-20 flex flex-col items-center justify-center gap-3"
        >
          <BellOff className="w-10 h-10 text-muted-foreground/20" />
          <div className="text-center">
            <p className="text-sm font-medium text-foreground">
              No notifications
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              You're all caught up! Check back later.
            </p>
          </div>
        </motion.div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notification, idx) => (
            <NotificationItem
              key={String(notification.id)}
              notification={notification}
              idx={idx}
              onMarkRead={handleMarkRead}
              isMarking={markRead.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
}
