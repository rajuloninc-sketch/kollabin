import { redirect } from "next/navigation";
import { AppNavbar } from "@/components/layout/app-navbar";
import { ChatClient } from "@/components/messages/chat-client";
import { getUserConnections } from "@/lib/data/network";
import { getCurrentUserProfile, getNavbarCounts } from "@/lib/data/user";

export default async function MessagesPage() {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const [counts, connections] = await Promise.all([
    getNavbarCounts(profile.id),
    getUserConnections(profile.id),
  ]);

  const accepted = connections.filter((c) => c.status === "accepted");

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
          activeConnection={null}
          initialMessages={[]}
        />
      </main>
    </div>
  );
}
