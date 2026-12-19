"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { SafetyActions } from "@/components/safety/safety-actions";
import { cn, formatHandle, formatRelativeTime, getInitials } from "@/lib/utils";
import type { ConnectionWithUsers, Message, UserProfile } from "@/types/database";

interface ChatClientProps {
  currentUser: UserProfile;
  connections: ConnectionWithUsers[];
  activeConnection: ConnectionWithUsers | null;
  initialMessages: Message[];
}

export function ChatClient({
  currentUser,
  connections,
  activeConnection,
  initialMessages,
}: ChatClientProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages, activeConnection?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    if (!activeConnection) return;
    const supabase = createClient();
    if (!supabase) return;

    // Mark unread messages from the other participant as read
    const markUnreadAsRead = async () => {
      await supabase
        .from("messages")
        .update({ read_at: new Date().toISOString() })
        .eq("connection_id", activeConnection.id)
        .eq("receiver_id", currentUser.id)
        .is("read_at", null);
    };
    markUnreadAsRead();

    const channel = supabase
      .channel(`chat-${activeConnection.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `connection_id=eq.${activeConnection.id}`,
        },
        (payload) => {
          const incoming = payload.new as Message;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
          if (incoming.receiver_id === currentUser.id) {
            supabase
              .from("messages")
              .update({ read_at: new Date().toISOString() })
              .eq("id", incoming.id)
              .then(() => {});
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeConnection, currentUser.id]);

  const partner = activeConnection
    ? activeConnection.requester_id === currentUser.id
      ? activeConnection.recipient
      : activeConnection.requester
    : null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConnection || !partner) return;
    const text = draft.trim();
    if (!text) return;

    const supabase = createClient();
    if (!supabase) return;

    setSending(true);
    const { data, error } = await supabase
      .from("messages")
      .insert({
        connection_id: activeConnection.id,
        sender_id: currentUser.id,
        receiver_id: partner.id,
        content: text,
      })
      .select("*")
      .single();
    setSending(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setDraft("");
    if (data) {
      const created = data as Message;
      setMessages((prev) =>
        prev.some((m) => m.id === created.id) ? prev : [...prev, created]
      );
    }
  };

  return (
    <Card className="grid min-h-[70vh] overflow-hidden md:grid-cols-12">
      {/* Conversations List */}
      <div
        className={cn(
          "border-r border-gray-100 bg-white md:col-span-4",
          activeConnection ? "hidden md:block" : "block"
        )}
      >
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="text-base font-extrabold text-[#0F3D2E]">
            Messages ({connections.length})
          </h2>
          <p className="text-xs text-gray-500">
            Real-time 1:1 chat with accepted connections
          </p>
        </div>

        <div className="divide-y divide-gray-100">
          {connections.length > 0 ? (
            connections.map((conn) => {
              const other =
                conn.requester_id === currentUser.id
                  ? conn.recipient
                  : conn.requester;
              const selected = activeConnection?.id === conn.id;
              return (
                <Link
                  key={conn.id}
                  href={`/messages/${conn.id}`}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[#F8FAF9]",
                    selected && "bg-[#ECFDF5]"
                  )}
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage
                      src={other.avatar_url || undefined}
                      alt={other.full_name}
                    />
                    <AvatarFallback>
                      {getInitials(other.full_name, other.instagram_handle)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold text-[#0F3D2E]">
                        {other.full_name || formatHandle(other.instagram_handle)}
                      </p>
                      <Badge variant="mint" className="text-[10px] capitalize">
                        {other.account_type}
                      </Badge>
                    </div>
                    <p className="truncate text-xs text-gray-500">
                      {formatHandle(other.instagram_handle)}
                    </p>
                  </div>
                </Link>
              );
            })
          ) : (
            <div className="p-6 text-center text-xs text-gray-500 space-y-3">
              <p>No active chats yet. Accept or send a connection first.</p>
              <Button asChild size="sm" variant="accent">
                <Link href="/network">Go to Network</Link>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Chat Thread */}
      <div
        className={cn(
          "flex flex-col bg-[#F8FAF9] md:col-span-8",
          !activeConnection ? "hidden md:flex" : "flex"
        )}
      >
        {activeConnection && partner ? (
          <>
            {/* Thread Header */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-white px-5 py-3.5">
              <div className="flex items-center gap-3">
                <Link
                  href="/messages"
                  className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 md:hidden"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  href={`/profile/${partner.instagram_handle}`}
                  className="flex items-center gap-3"
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage
                      src={partner.avatar_url || undefined}
                      alt={partner.full_name}
                    />
                    <AvatarFallback>
                      {getInitials(partner.full_name, partner.instagram_handle)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-extrabold text-[#0F3D2E]">
                        {partner.full_name ||
                          formatHandle(partner.instagram_handle)}
                      </span>
                      <VerifiedBadge status={partner.verification_status} />
                    </div>
                    <p className="text-xs text-gray-500">
                      {formatHandle(partner.instagram_handle)} •{" "}
                      {partner.follower_range}
                    </p>
                  </div>
                </Link>
              </div>

              <div className="flex items-center gap-2">
                {activeConnection.post && (
                  <Link
                    href={`/collabs/${activeConnection.post.id}`}
                    className="hidden items-center gap-1.5 rounded-full bg-[#D1FAE5]/70 px-3 py-1 text-xs font-semibold text-[#0F3D2E] sm:inline-flex"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
                    {activeConnection.post.title}
                  </Link>
                )}
                <SafetyActions
                  currentUserId={currentUser.id}
                  targetUserId={partner.id}
                  targetLabel={formatHandle(partner.instagram_handle)}
                />
              </div>
            </div>

            {/* Messages Scroll */}
            <div className="flex-1 space-y-3 overflow-y-auto p-5 max-h-[54vh]">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center text-sm text-gray-500">
                  <p className="font-semibold text-[#0F3D2E]">
                    You&apos;re connected with{" "}
                    {partner.full_name || formatHandle(partner.instagram_handle)}!
                  </p>
                  <p className="mt-1 text-xs">
                    Say hello and align on deliverables, rates, or timeline.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.sender_id === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex flex-col",
                        isMine ? "items-end" : "items-start"
                      )}
                    >
                      <div
                        className={cn(
                          "max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-2xs",
                          isMine
                            ? "rounded-br-sm bg-[#0F3D2E] text-white"
                            : "rounded-bl-sm border border-emerald-950/10 bg-white text-[#1F2937]"
                        )}
                      >
                        <p className="whitespace-pre-wrap break-words">
                          {msg.content}
                        </p>
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-gray-400">
                        {formatRelativeTime(msg.created_at)}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-gray-100 bg-white p-4"
            >
              <Input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message ${
                  partner.full_name || formatHandle(partner.instagram_handle)
                }...`}
                className="flex-1"
              />
              <Button
                type="submit"
                variant="accent"
                disabled={sending || !draft.trim()}
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Send
              </Button>
            </form>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <p className="text-base font-bold text-[#0F3D2E]">
              Select a conversation
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Choose an accepted connection on the left to start chatting in
              real time.
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
