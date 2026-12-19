import { notFound, redirect } from "next/navigation";
import { AppNavbar } from "@/components/layout/app-navbar";
import { ChatClient } from "@/components/messages/chat-client";
import { getUserConnections } from "@/lib/data/network";
import { getCurrentUserProfile, getNavbarCounts } from "@/lib/data/user";
import { createClient } from "@/lib/supabase/server";
import type { Message } from "@/types/database";

export default async function MessageThreadPage({
  params,
}: {
  params: Promise<{ connectionId: string }>;
}) {
  const { connectionId } = await params;
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const supabase = await createClient();
  if (!supabase) {
    redirect("/messages");
  }

  const [counts, connections, messagesRes] = await Promise.all([
    getNavbarCounts(profile.id),
    getUserConnections(profile.id),
    supabase
      .from("messages")
      .select("*")
      .eq("connection_id", connectionId)
      .order("created_at", { ascending: true }),
  ]);

  const accepted = connections.filter((c) => c.status === "accepted");
  const activeConnection = accepted.find((c) => c.id === connectionId);

  if (!activeConnection) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#F8FAF9] pb-24">
      <AppNavbar
        profile={profile}
        initialUnreadNotifications={counts.unreadNotifications}
        initialUnreadMessages={counts.unreadMessages}
      />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <ChatClient
          currentUser={profile}
          connections={accepted}
          activeConnection={activeConnection}
          initialMessages={(messagesRes.data as Message[] | null) ?? []}
        />
      </main>
    </div>
  );
}
