import { redirect } from "next/navigation";
import { AppNavbar } from "@/components/layout/app-navbar";
import { ProfileEditForm } from "@/components/profile/profile-edit-form";
import { getCurrentUserProfile, getNavbarCounts } from "@/lib/data/user";

export default async function EditProfilePage() {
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
          <h1 className="text-2xl font-extrabold text-[#0F3D2E]">
            Edit Profile
          </h1>
          <p className="text-sm text-gray-500">
            Update your media kit, past collabs, and discovery tags.
          </p>
        </div>
        <ProfileEditForm profile={profile} />
      </main>
    </div>
  );
}
