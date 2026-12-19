"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Clock, Loader2, MessageSquare, Send, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { Connection } from "@/types/database";

interface ConnectButtonProps {
  currentUserId: string | null;
  targetUserId: string;
  targetName: string;
  postId?: string;
  postTitle?: string;
  initialConnection?: Connection | null;
  variant?: "connect" | "interest";
  size?: "sm" | "default";
}

export function ConnectButton({
  currentUserId,
  targetUserId,
  targetName,
  postId,
  postTitle,
  initialConnection,
  variant = "connect",
  size = "sm",
}: ConnectButtonProps) {
  const router = useRouter();
  const [connection, setConnection] = useState<Connection | null>(
    initialConnection ?? null
  );
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  if (currentUserId === targetUserId) {
    return null;
  }

  if (!currentUserId) {
    return (
      <Button asChild size={size} variant="accent">
        <Link href="/login">
          <UserPlus className="h-4 w-4" />
          {variant === "interest" ? "Express Interest" : "Connect"}
        </Link>
      </Button>
    );
  }

  if (connection?.status === "accepted") {
    return (
      <Button asChild size={size} variant="mint">
        <Link href={`/messages/${connection.id}`}>
          <MessageSquare className="h-4 w-4" />
          Message
        </Link>
      </Button>
    );
  }

  if (connection?.status === "pending") {
    const isIncoming = connection.recipient_id === currentUserId;
    if (isIncoming) {
      return (
        <Button asChild size={size} variant="outline">
          <Link href="/network">
            <Check className="h-4 w-4 text-[#10B981]" />
            Respond to Request
          </Link>
        </Button>
      );
    }
    return (
      <Button size={size} variant="outline" disabled>
        <Clock className="h-4 w-4 text-amber-600" />
        Request Sent
      </Button>
    );
  }

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;

    setLoading(true);
    try {
      // If previously declined, allow updating back to pending or insert fresh
      if (connection && connection.status === "declined") {
        const { data, error } = await supabase
          .from("connections")
          .update({
            requester_id: currentUserId,
            recipient_id: targetUserId,
            post_id: postId ?? null,
            request_type: postId ? "interest" : "connect",
            note: note.trim(),
            status: "pending",
          })
          .eq("id", connection.id)
          .select("*")
          .single();

        if (error) throw error;
        setConnection(data as Connection);
      } else {
        const { data, error } = await supabase
          .from("connections")
          .insert({
            requester_id: currentUserId,
            recipient_id: targetUserId,
            post_id: postId ?? null,
            request_type: postId ? "interest" : "connect",
            note: note.trim(),
            status: "pending",
          })
          .select("*")
          .single();

        if (error) throw error;
        setConnection(data as Connection);
      }

      toast.success(
        postId
          ? `Interest pitch sent to ${targetName}!`
          : `Connection request sent to ${targetName}!`
      );
      setOpen(false);
      setNote("");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not send request."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size={size} variant="accent">
          {variant === "interest" ? (
            <>
              <Send className="h-3.5 w-3.5" />
              I&apos;m Interested
            </>
          ) : (
            <>
              <UserPlus className="h-3.5 w-3.5" />
              Connect
            </>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {postId ? `Pitch ${targetName}` : `Connect with ${targetName}`}
          </DialogTitle>
          <DialogDescription>
            {postTitle
              ? `Regarding: "${postTitle}". Add a brief note explaining why your Instagram audience or brand is a great fit.`
              : "Send a short collaboration note to introduce yourself."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSendRequest} className="space-y-4">
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Hi! Love your content & niche focus. Here's why we'd be a great collab fit..."
            rows={4}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="accent" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "Send Request"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
