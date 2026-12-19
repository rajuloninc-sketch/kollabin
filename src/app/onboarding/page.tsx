import { redirect } from "next/navigation";
import { AppNavbar } from "@/components/layout/app-navbar";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { getCurrentUserProfile } from "@/lib/data/user";
import { createClient } from "@/lib/supabase/server";
import { generateBioCode, normalizeHandle } from "@/lib/utils";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ step?: string; ig_error?: string; ig_verified?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  if (!supabase) {
    redirect("/");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  let profile = await getCurrentUserProfile();

  // Safety net: create profile row if user signed up via email confirmation before row insert
  if (!profile) {
    const fallbackHandle = normalizeHandle(
      (user.user_metadata?.instagram_handle as string) ||
        user.email?.split("@")[0] ||
        `user_${user.id.slice(0, 8)}`
    );
    const { data: inserted } = await supabase
      .from("users")
      .insert({
        id: user.id,
        email: user.email ?? null,
        phone: user.phone ?? null,
        instagram_handle: fallbackHandle,
        full_name: (user.user_metadata?.full_name as string) || "",
        account_type:
          user.user_metadata?.account_type === "brand" ? "brand" : "influencer",
        bio_verification_code: generateBioCode(),
      })
      .select("*")
      .single();
    profile = inserted;
  }

  if (!profile) {
    redirect("/login");
  }

  const initialStep =
    params.step === "verify"
      ? "verify"
      : params.step === "profile"
      ? "profile"
      : "account";

  return (
    <div className="min-h-screen bg-[#F8FAF9] pb-20">
      <AppNavbar profile={profile} />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-extrabold text-[#0F3D2E] sm:text-3xl">
            Welcome to Kollabin
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Let&apos;s verify your Instagram and set up your collaboration profile.
          </p>
        </div>
        <OnboardingWizard
          profile={profile}
          initialStep={initialStep}
          igError={params.ig_error || null}
          igVerified={params.ig_verified === "1"}
        />
      </main>
    </div>
  );
}
