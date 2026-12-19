import { redirect } from "next/navigation";
import { AppNavbar } from "@/components/layout/app-navbar";
import { NotificationsList } from "@/components/notifications/notifications-list";
import { getCurrentUserProfile, getNavbarCounts } from "@/lib/data/user";
import { createClient } from "@/lib/supabase/server";
import type { Notification } from "@/types/database";

export default async function NotificationsPage() {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const supabase = await createClient();
  const [counts, notifRes] = await Promise.all([
    getNavbarCounts(profile.id),
    supabase
      ? supabase
          .from("notifications")
          .select("*")
          .eq("user_id", profile.id)
          .order("created_at", { ascending: false })
          .limit(50)
      : Promise.resolve({ data: [] }),
  ]);

  return (
    <div className="min-h-screen bg-[#F8FAF9] pb-24">
      <AppNavbar
        profile={profile}
        initialUnreadNotifications={counts.unreadNotifications}
        initialUnreadMessages={counts.unreadMessages}
      />

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F3D2E] sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Real-time updates on connections, post interest, and direct messages.
          </p>
        </div>

        <NotificationsList
          userId={profile.id}
          initialNotifications={(notifRes.data as Notification[] | null) ?? []}
        />
      </main>
    </div>
  );
}
