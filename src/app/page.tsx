import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { InstagramIcon } from "@/components/shared/instagram-icon";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AppNavbar } from "@/components/layout/app-navbar";
import { SetupBanner } from "@/components/shared/setup-banner";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUserProfile } from "@/lib/data/user";

export default async function HomePage() {
  const supabaseReady = isSupabaseConfigured();
  const profile = supabaseReady ? await getCurrentUserProfile() : null;

  return (
    <div className="min-h-screen bg-[#F8FAF9]">
      <AppNavbar profile={profile} />

      {!supabaseReady && <SetupBanner />}

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-emerald-950/[0.06] bg-gradient-to-b from-[#ECFDF5]/80 via-[#F8FAF9] to-[#F8FAF9] py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <Badge variant="mint" className="px-3 py-1 text-xs">
              <InstagramIcon className="h-3.5 w-3.5 text-[#0F3D2E]" />
              Exclusively for Instagram Influencers & Brands
            </Badge>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#0F3D2E] sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              Where Verified Creators & Brands{" "}
              <span className="text-[#10B981]">Match on Fit</span>, Not Cold
              DMs.
            </h1>

            <p className="max-w-2xl text-lg leading-relaxed text-gray-600">
              Kollabin is the LinkedIn-style collaboration network built around
              your Instagram handle. Every collaboration brief includes{" "}
              <strong className="font-semibold text-[#0F3D2E]">
                5 structured niche questions
              </strong>{" "}
              so creators and brands evaluate fit in 30 seconds.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Button asChild variant="accent" size="lg">
                <Link href={profile ? "/feed" : "/signup"}>
                  {profile ? "Open Your Feed" : "Create Free Profile"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/discover">Browse Open Collabs</Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-4 text-sm text-gray-600">
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#10B981]" />
                Bio-Code & IG Graph Verified
              </span>
              <span className="flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 text-[#10B981]" />
                5-Question Fit Screening
              </span>
              <span className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#10B981]" />
                1:1 Real-time Chat
              </span>
            </div>
          </div>

          {/* Interactive Preview Card */}
          <div className="lg:col-span-5">
            <Card className="p-6 shadow-card-hover">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F3D2E] text-lg font-bold text-white">
                    VB
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-[#0F3D2E]">
                        Verdant Botanicals
                      </span>
                      <BadgeCheck className="h-4 w-4 text-[#10B981]" />
                    </div>
                    <p className="text-xs text-gray-500">
                      @verdantbotanicals • Brand • 50K-100K
                    </p>
                  </div>
                </div>
                <Badge variant="emerald">Open Collab</Badge>
              </div>

              <div className="mt-4 space-y-2">
                <Badge variant="mint">Fashion & Beauty</Badge>
                <h3 className="text-base font-bold text-[#0F3D2E]">
                  Spring Clean-Serum Launch — Seeking 5 Skincare Creators
                </h3>
                <p className="text-xs leading-relaxed text-gray-600">
                  Deliverables: 1 GRWM Reel + 3 Story frames • Budget: $500 -
                  $1,500 • Timeline: 2 - 4 Weeks
                </p>
              </div>

              <div className="mt-4 space-y-2.5 rounded-xl bg-[#F8FAF9] p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0F3D2E]">
                  5 Niche-Fit Answers Included
                </p>
                <div className="space-y-2 text-xs">
                  <div className="rounded-lg bg-white p-2.5 shadow-xs">
                    <p className="font-semibold text-[#0F3D2E]">
                      Q1. Target sub-category?
                    </p>
                    <p className="text-gray-600">
                      Minimalist barrier-repair skincare & glass-skin routines.
                    </p>
                  </div>
                  <div className="rounded-lg bg-white p-2.5 shadow-xs">
                    <p className="font-semibold text-[#0F3D2E]">
                      Q4. Usage rights or exclusivity?
                    </p>
                    <p className="text-gray-600">
                      30-day whitelisting included; no competitor serum for 14 days.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="text-xs font-medium text-gray-500">
                  3 more fit answers inside
                </span>
                <Button asChild size="sm" variant="default">
                  <Link href="/signup">Express Interest</Link>
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-2xl font-extrabold text-[#0F3D2E] sm:text-3xl">
            Built for high-trust Instagram collaborations
          </h2>
          <p className="mt-2 text-gray-600">
            Skip spammy inbox requests and vague briefs. Every profile and post
            is structured for fast, confident partnerships.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#0F3D2E]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-[#0F3D2E]">
              Dual IG Verification
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Verify ownership instantly with a unique bio code (
              <code>KLB-XXXXXX</code>) or connect via Instagram Graph API for
              professional accounts.
            </p>
          </Card>

          <Card className="p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#0F3D2E]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-[#0F3D2E]">
              Mandatory 5 Fit Questions
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Pick from 9 curated niches and answer 5 tailored questions—covering
              audience, deliverables, licensing, and proof points.
            </p>
          </Card>

          <Card className="p-6">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#0F3D2E]">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-[#0F3D2E]">
              Connect & Chat in Real Time
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Send targeted interest pitches on open collabs. Once accepted,
              unlock instant 1:1 messaging with live notifications.
            </p>
          </Card>
        </div>

        <Card className="mt-12 flex flex-col items-start justify-between gap-6 bg-gradient-to-r from-[#0F3D2E] to-[#14523E] p-8 text-white sm:flex-row sm:items-center">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6EE7B7]">
              <CheckCircle2 className="h-4 w-4" />
              Ready in under 2 minutes
            </div>
            <h3 className="text-2xl font-extrabold">
              Claim your @handle on Kollabin today
            </h3>
            <p className="text-sm text-emerald-100/90">
              Sign up with email or phone, verify your Instagram, and publish
              your first Looking-to-Collab post.
            </p>
          </div>
          <Button asChild variant="accent" size="lg" className="shrink-0">
            <Link href="/signup">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </Card>
      </section>

      <footer className="border-t border-emerald-950/[0.06] bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-gray-500 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} Kollabin. Professional Instagram Collaborations.</p>
          <div className="flex items-center gap-5 font-medium">
            <Link href="/privacy" className="hover:text-[#0F3D2E]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#0F3D2E]">
              Terms &amp; Guidelines
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
