import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { AppNavbar } from "@/components/layout/app-navbar";
import { Card } from "@/components/ui/card";
import { getCurrentUserProfile } from "@/lib/data/user";

export default async function TermsPage() {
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
              <FileText className="h-5 w-5 text-[#10B981]" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#0F3D2E]">
                Terms of Service &amp; Community Guidelines
              </h1>
              <p className="text-xs text-gray-500">
                Last updated: December 20, 2026
              </p>
            </div>
          </div>

          <div className="space-y-5 text-sm leading-relaxed text-gray-700">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#0F3D2E]">
                1. Eligibility &amp; Authentic Accounts
              </h2>
              <p>
                You must be at least 18 years old (or the age of majority in your
                jurisdiction) to enter into brand or creator collaborations on
                Kollabin. You may only register and verify an Instagram handle
                that you own or are authorized to represent.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#0F3D2E]">
                2. Acceptable Use &amp; Zero Tolerance for Abuse
              </h2>
              <p>Users on Kollabin agree NOT to:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  Impersonate another creator, brand, or public figure, or
                  falsify engagement metrics.
                </li>
                <li>
                  Post spam, deceptive offers, phishing links, hate speech,
                  harassment, or sexually explicit content.
                </li>
                <li>
                  Scrape, automate bulk outreach, or abuse direct messaging.
                </li>
              </ul>
              <p>
                Users can report or block abusive profiles, posts, and messages
                directly in the app. Violations may result in immediate account
                suspension or removal.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#0F3D2E]">
                3. Collaboration Agreements
              </h2>
              <p>
                Kollabin provides discovery, structured 5-question briefs, and
                1:1 messaging to connect Instagram creators and brands. Any
                commercial terms, deliverables, usage rights, and payments
                agreed between users are solely between those parties.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#0F3D2E]">
                4. Termination &amp; Account Deletion
              </h2>
              <p>
                You may delete your account at any time in{" "}
                <Link
                  href="/settings"
                  className="font-semibold text-[#10B981] hover:underline"
                >
                  Settings &amp; Privacy
                </Link>
                . We reserve the right to suspend accounts that violate these
                guidelines.
              </p>
            </section>
          </div>
        </Card>
      </main>
    </div>
  );
}
