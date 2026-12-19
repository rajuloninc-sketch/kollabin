import { redirect } from "next/navigation";
import { AppNavbar } from "@/components/layout/app-navbar";
import { AccountSettingsClient } from "@/components/settings/account-settings-client";
import { getCurrentUserProfile, getNavbarCounts } from "@/lib/data/user";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const supabase = await createClient();
  const [counts, blockedRes] = await Promise.all([
    getNavbarCounts(profile.id),
    supabase
      ? supabase
          .from("blocked_users")
          .select(
            "id, blocked_id, blocked_user:users!blocked_users_blocked_id_fkey(id, full_name, instagram_handle, avatar_url)"
          )
          .eq("blocker_id", profile.id)
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
  ]);

  const initialBlocked = ((blockedRes.data as unknown[]) ?? []).map((row) => {
    const r = row as {
      id: string;
      blocked_id: string;
      blocked_user:
        | {
            id: string;
            full_name: string;
            instagram_handle: string;
            avatar_url: string | null;
          }
        | {
            id: string;
            full_name: string;
            instagram_handle: string;
            avatar_url: string | null;
          }[]
        | null;
    };
    return {
      id: r.id,
      blocked_id: r.blocked_id,
      blocked_user: Array.isArray(r.blocked_user)
        ? r.blocked_user[0] ?? null
        : r.blocked_user,
    };
  });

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
            Settings &amp; Privacy
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage blocked accounts, legal policies, and account deletion.
          </p>
        </div>

        <AccountSettingsClient
          profile={profile}
          initialBlocked={initialBlocked}
        />
      </main>
    </div>
  );
}
