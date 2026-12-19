import { redirect } from "next/navigation";
import { AppNavbar } from "@/components/layout/app-navbar";
import { NetworkManager } from "@/components/network/network-manager";
import { getUserConnections } from "@/lib/data/network";
import { getCurrentUserProfile, getNavbarCounts } from "@/lib/data/user";

export default async function NetworkPage() {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const [counts, connections] = await Promise.all([
    getNavbarCounts(profile.id),
    getUserConnections(profile.id),
  ]);

  return (
    <div className="min-h-screen bg-[#F8FAF9] pb-24">
      <AppNavbar
        profile={profile}
        initialUnreadNotifications={counts.unreadNotifications}
        initialUnreadMessages={counts.unreadMessages}
      />

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F3D2E] sm:text-3xl">
            My Collaboration Network
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage connection & collab interest requests. Accepted connections
            unlock 1:1 real-time messaging.
          </p>
        </div>

        <NetworkManager
          currentUserId={profile.id}
          initialConnections={connections}
        />
      </main>
    </div>
  );
}
