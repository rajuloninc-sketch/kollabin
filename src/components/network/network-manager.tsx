"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Clock,
  Loader2,
  MessageSquare,
  Sparkles,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AccountTypeBadge,
  VerifiedBadge,
} from "@/components/shared/verified-badge";
import { formatHandle, formatRelativeTime, getInitials } from "@/lib/utils";
import type { ConnectionWithUsers } from "@/types/database";

export function NetworkManager({
  currentUserId,
  initialConnections,
}: {
  currentUserId: string;
  initialConnections: ConnectionWithUsers[];
}) {
  const router = useRouter();
  const [connections, setConnections] = useState(initialConnections);
  const [busyId, setBusyId] = useState<string | null>(null);

  const incoming = connections.filter(
    (c) => c.recipient_id === currentUserId && c.status === "pending"
  );
  const sent = connections.filter(
    (c) => c.requester_id === currentUserId && c.status === "pending"
  );
  const accepted = connections.filter((c) => c.status === "accepted");

  const handleDecision = async (
    id: string,
    status: "accepted" | "declined"
  ) => {
    const supabase = createClient();
    if (!supabase) return;

    setBusyId(id);
    const { error } = await supabase
      .from("connections")
      .update({ status })
      .eq("id", id);
    setBusyId(null);

    if (error) {
      toast.error(error.message);
      return;
    }

    setConnections((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status } : c))
    );
    toast.success(
      status === "accepted"
        ? "Connection accepted! You can now message each other."
        : "Request declined."
    );
    router.refresh();
  };

  const handleWithdraw = async (id: string) => {
    const supabase = createClient();
    if (!supabase) return;

    setBusyId(id);
    const { error } = await supabase.from("connections").delete().eq("id", id);
    setBusyId(null);

    if (error) {
      toast.error(error.message);
      return;
    }

    setConnections((prev) => prev.filter((c) => c.id !== id));
    toast.success("Request withdrawn.");
    router.refresh();
  };

  const renderPersonRow = (conn: ConnectionWithUsers, mode: "incoming" | "accepted" | "sent") => {
    const other =
      conn.requester_id === currentUserId ? conn.recipient : conn.requester;
    const isBusy = busyId === conn.id;

    return (
      <Card key={conn.id} className="p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <Link href={`/profile/${other.instagram_handle}`}>
              <Avatar className="h-12 w-12">
                <AvatarImage
                  src={other.avatar_url || undefined}
                  alt={other.full_name}
                />
                <AvatarFallback>
                  {getInitials(other.full_name, other.instagram_handle)}
                </AvatarFallback>
              </Avatar>
            </Link>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <Link
                  href={`/profile/${other.instagram_handle}`}
                  className="font-bold text-[#0F3D2E] hover:text-[#10B981]"
                >
                  {other.full_name || formatHandle(other.instagram_handle)}
                </Link>
                <VerifiedBadge status={other.verification_status} />
                <AccountTypeBadge type={other.account_type} />
              </div>
              <p className="text-xs text-gray-500">
                {formatHandle(other.instagram_handle)} • {other.follower_range}{" "}
                followers • {formatRelativeTime(conn.created_at)}
              </p>

              {conn.post && (
                <Link
                  href={`/collabs/${conn.post.id}`}
                  className="mt-1 inline-flex items-center gap-1 rounded-lg bg-[#D1FAE5]/60 px-2.5 py-1 text-xs font-semibold text-[#0F3D2E] hover:bg-[#D1FAE5]"
                >
                  <Sparkles className="h-3 w-3 text-[#10B981]" />
                  Collab Interest: {conn.post.title}
                </Link>
              )}

              {conn.note && (
                <p className="mt-1.5 rounded-xl bg-[#F8FAF9] px-3 py-2 text-xs text-gray-700">
                  &ldquo;{conn.note}&rdquo;
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {mode === "incoming" && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDecision(conn.id, "declined")}
                  disabled={isBusy}
                >
                  <X className="h-4 w-4" />
                  Decline
                </Button>
                <Button
                  size="sm"
                  variant="accent"
                  onClick={() => handleDecision(conn.id, "accepted")}
                  disabled={isBusy}
                >
                  {isBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  Accept
                </Button>
              </>
            )}

            {mode === "accepted" && (
              <>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/profile/${other.instagram_handle}`}>
                    Profile
                  </Link>
                </Button>
                <Button asChild size="sm" variant="accent">
                  <Link href={`/messages/${conn.id}`}>
                    <MessageSquare className="h-4 w-4" />
                    Message
                  </Link>
                </Button>
              </>
            )}

            {mode === "sent" && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleWithdraw(conn.id)}
                disabled={isBusy}
              >
                {isBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Withdraw"
                )}
              </Button>
            )}
          </div>
        </div>
      </Card>
    );
  };

  return (
    <Tabs defaultValue={incoming.length > 0 ? "incoming" : "accepted"}>
      <TabsList className="grid w-full grid-cols-3 sm:w-auto sm:inline-grid">
        <TabsTrigger value="incoming" className="gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          Requests ({incoming.length})
        </TabsTrigger>
        <TabsTrigger value="accepted" className="gap-1.5">
          <UserCheck className="h-3.5 w-3.5" />
          Connected ({accepted.length})
        </TabsTrigger>
        <TabsTrigger value="sent" className="gap-1.5">
          <Users className="h-3.5 w-3.5" />
          Sent ({sent.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="incoming" className="space-y-3">
        {incoming.length > 0 ? (
          incoming.map((c) => renderPersonRow(c, "incoming"))
        ) : (
          <Card className="p-8 text-center text-sm text-gray-500">
            No pending incoming requests.
          </Card>
        )}
      </TabsContent>

      <TabsContent value="accepted" className="space-y-3">
        {accepted.length > 0 ? (
          accepted.map((c) => renderPersonRow(c, "accepted"))
        ) : (
          <Card className="p-8 text-center space-y-3">
            <p className="text-sm text-gray-500">
              You don&apos;t have any connections yet. Explore creators & brands
              to start collaborating!
            </p>
            <Button asChild variant="accent" size="sm">
              <Link href="/discover?tab=people">Discover People</Link>
            </Button>
          </Card>
        )}
      </TabsContent>

      <TabsContent value="sent" className="space-y-3">
        {sent.length > 0 ? (
          sent.map((c) => renderPersonRow(c, "sent"))
        ) : (
          <Card className="p-8 text-center text-sm text-gray-500">
            No pending outgoing requests.
          </Card>
        )}
      </TabsContent>
    </Tabs>
  );
}
