"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Bell,
  CheckCheck,
  MessageSquare,
  Sparkles,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn, formatRelativeTime } from "@/lib/utils";
import type { Notification, NotificationType } from "@/types/database";

function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case "post_interest":
      return <Sparkles className="h-5 w-5 text-[#10B981]" />;
    case "connection_accepted":
      return <UserCheck className="h-5 w-5 text-[#10B981]" />;
    case "new_message":
      return <MessageSquare className="h-5 w-5 text-[#0F3D2E]" />;
    case "verification_success":
      return <BadgeCheck className="h-5 w-5 text-[#10B981]" />;
    default:
      return <UserPlus className="h-5 w-5 text-[#0F3D2E]" />;
  }
}

export function NotificationsList({
  userId,
  initialNotifications,
}: {
  userId: string;
  initialNotifications: Notification[];
}) {
  const router = useRouter();
  const [notifications, setNotifications] = useState(initialNotifications);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    const channel = supabase
      .channel(`notifications-list-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const incoming = payload.new as Notification;
          setNotifications((prev) => [incoming, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAllRead = async () => {
    const supabase = createClient();
    if (!supabase) return;

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", userId)
      .eq("is_read", false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    toast.success("All notifications marked as read.");
    router.refresh();
  };

  const handleOpen = async (n: Notification) => {
    const supabase = createClient();
    if (supabase && !n.is_read) {
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", n.id);
      setNotifications((prev) =>
        prev.map((item) =>
          item.id === n.id ? { ...item, is_read: true } : item
        )
      );
    }
    if (n.link) {
      router.push(n.link);
    }
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {unreadCount > 0
            ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
            : "You're all caught up!"}
        </p>
        {unreadCount > 0 && (
          <Button variant="mint" size="sm" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4" />
            Mark all as read
          </Button>
        )}
      </div>

      {notifications.length > 0 ? (
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <Card
              key={n.id}
              onClick={() => handleOpen(n)}
              className={cn(
                "flex cursor-pointer items-start gap-4 p-4 transition-all hover:shadow-card-hover",
                !n.is_read && "border-[#10B981]/40 bg-[#ECFDF5]/60"
              )}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D1FAE5]">
                {getNotificationIcon(n.type)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#0F3D2E]">{n.title}</p>
                  <span className="shrink-0 text-xs text-gray-400">
                    {formatRelativeTime(n.created_at)}
                  </span>
                </div>
                {n.body && (
                  <p className="mt-0.5 text-xs text-gray-600">{n.body}</p>
                )}
              </div>
              {!n.is_read && (
                <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#10B981]" />
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-10 text-center space-y-2">
          <Bell className="mx-auto h-9 w-9 text-[#10B981]" />
          <p className="font-bold text-[#0F3D2E]">No notifications yet</p>
          <p className="text-xs text-gray-500">
            Connection requests, collab interest pitches, and message alerts
            will show up here in real time.
          </p>
        </Card>
      )}
    </div>
  );
}
