import { redirect } from "next/navigation";
import { AppNavbar } from "@/components/layout/app-navbar";
import { CollabCreateForm } from "@/components/collabs/collab-create-form";
import { getCurrentUserProfile, getNavbarCounts } from "@/lib/data/user";

export default async function NewCollabPage() {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  const counts = await getNavbarCounts(profile.id);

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
            Post a &ldquo;Looking to Collab&rdquo; Brief
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Choose a niche, answer the 5 fit questions, and connect with aligned
            Instagram creators or brands.
          </p>
        </div>
        <CollabCreateForm profile={profile} />
      </main>
    </div>
  );
}
