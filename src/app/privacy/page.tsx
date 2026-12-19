import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AppNavbar } from "@/components/layout/app-navbar";
import { Card } from "@/components/ui/card";
import { getCurrentUserProfile } from "@/lib/data/user";

export default async function PrivacyPolicyPage() {
  const profile = await getCurrentUserProfile();

  return (
    <div className="min-h-screen bg-[#F8FAF9] pb-20">
      <AppNavbar profile={profile} />
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
        <Link
          href={profile ? "/feed" : "/"}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] hover:text-[#10B981]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Kollabin
        </Link>

        <Card className="p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#0F3D2E]">
              <ShieldCheck className="h-5 w-5 text-[#10B981]" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#0F3D2E]">
                Privacy Policy
              </h1>
              <p className="text-xs text-gray-500">
                Last updated: December 20, 2026
              </p>
            </div>
          </div>

          <div className="space-y-5 text-sm leading-relaxed text-gray-700">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#0F3D2E]">
                1. Information We Collect
              </h2>
              <p>
                Kollabin collects only the information needed to operate our
                Instagram creator and brand collaboration network:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>Account & Authentication Data:</strong> Email address
                  or phone number used for sign-in, plus your Instagram handle
                  and account type (Influencer or Brand).
                </li>
                <li>
                  <strong>Profile & Portfolio Data:</strong> Display name, bio,
                  niches, follower range, location, links, uploaded profile
                  photos, portfolio highlights, and past collaborations.
                </li>
                <li>
                  <strong>Verification Data:</strong> Temporary bio-verification
                  codes (<code>KLB-XXXXXX</code>) or, when you explicitly choose
                  Instagram Graph API Login, basic public Instagram profile
                  fields authorized via Meta OAuth.
                </li>
                <li>
                  <strong>Collaboration Activity:</strong> Collab posts, 5-question
                  niche answers, connection requests, direct messages, and safety
                  reports.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#0F3D2E]">
                2. How We Use Your Information
              </h2>
              <p>
                We use your data to display your professional collaboration
                profile, personalize your discovery feed, verify Instagram
                account ownership, deliver 1:1 messages and notifications, and
                keep the community safe from spam or abuse. We do not sell your
                personal data to third parties.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#0F3D2E]">
                3. Data Storage & Security
              </h2>
              <p>
                Your data is stored securely in Supabase (PostgreSQL, Auth,
                Realtime, and Storage) protected by Row Level Security (RLS)
                policies and HTTPS encryption in transit.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#0F3D2E]">
                4. Account & Data Deletion (Play Store Policy)
              </h2>
              <p>
                You can permanently delete your Kollabin account and all
                associated profile data, uploaded images, collab posts,
                connections, messages, and notifications at any time from{" "}
                <Link
                  href="/settings"
                  className="font-semibold text-[#10B981] hover:underline"
                >
                  Settings &amp; Privacy → Delete Account
                </Link>
                . Deletion is immediate and irreversible.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#0F3D2E]">
                5. Contact & Safety Inquiries
              </h2>
              <p>
                For privacy questions, data requests, or moderation appeals,
                contact us at{" "}
                <a
                  href="mailto:support@kollabin.app"
                  className="font-semibold text-[#10B981] hover:underline"
                >
                  support@kollabin.app
                </a>
                .
              </p>
            </section>
          </div>
        </Card>
      </main>
    </div>
  );
}
