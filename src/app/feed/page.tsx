import Link from "next/link";
import { redirect } from "next/navigation";
import { Compass, PlusCircle, Sparkles } from "lucide-react";
import { AppNavbar } from "@/components/layout/app-navbar";
import { CollabPostCard } from "@/components/collabs/collab-post-card";
import { FeedFilterBar } from "@/components/feed/feed-filter-bar";
import { PersonCard } from "@/components/feed/person-card";
import { ProfileMiniCard } from "@/components/feed/profile-mini-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCollabPosts } from "@/lib/data/collabs";
import { getDiscoverProfiles, getUserConnections } from "@/lib/data/network";
import { getCurrentUserProfile, getNavbarCounts } from "@/lib/data/user";
import type { Connection } from "@/types/database";

export default async function FeedPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    niche?: string;
    type?: string;
    followers?: string;
    location?: string;
  }>;
}) {
  const params = await searchParams;
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect("/login");
  }

  if (!profile.onboarding_completed) {
    redirect("/onboarding");
  }

  const [counts, posts, suggestedPeople, connections] = await Promise.all([
    getNavbarCounts(profile.id),
    getCollabPosts({
      search: params.q,
      niche: params.niche,
      accountType: params.type,
      followerRange: params.followers,
      location: params.location,
      status: "open",
      limit: 30,
    }),
    getDiscoverProfiles({
      excludeUserId: profile.id,
      accountType: profile.account_type === "influencer" ? "brand" : "influencer",
    }),
    getUserConnections(profile.id),
  ]);

  // Build map of targetUserId -> Connection
  const connectionMap = new Map<string, Connection>();
  for (const c of connections) {
    const otherId = c.requester_id === profile.id ? c.recipient_id : c.requester_id;
    connectionMap.set(otherId, c);
  }

  // Personalize feed order: prioritize posts matching user's niches when no explicit niche filter
  const sortedPosts = [...posts].sort((a, b) => {
    if (!params.niche) {
      const aMatch = profile.niches?.includes(a.niche) ? 1 : 0;
      const bMatch = profile.niches?.includes(b.niche) ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  return (
    <div className="min-h-screen bg-[#F8FAF9] pb-24">
      <AppNavbar
        profile={profile}
        initialUnreadNotifications={counts.unreadNotifications}
        initialUnreadMessages={counts.unreadMessages}
      />

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Left Rail */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-22 space-y-4">
            <ProfileMiniCard profile={profile} />
          </div>
        </aside>

        {/* Center Feed */}
        <section className="space-y-4 lg:col-span-6">
          {/* Quick Post Banner */}
          <Card className="flex items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#0F3D2E]">
                <Sparkles className="h-5 w-5 text-[#10B981]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0F3D2E]">
                  Looking for your next Instagram collab?
                </p>
                <p className="text-xs text-gray-500">
                  Answer 5 niche-fit questions so partners can evaluate fast.
                </p>
              </div>
            </div>
            <Button asChild variant="accent" size="sm" className="shrink-0">
              <Link href="/collabs/new">
                <PlusCircle className="h-4 w-4" />
                Post Brief
              </Link>
            </Button>
          </Card>

          <FeedFilterBar />

          {sortedPosts.length > 0 ? (
            <div className="space-y-4">
              {sortedPosts.map((post) => (
                <CollabPostCard
                  key={post.id}
                  post={post}
                  currentUserId={profile.id}
                  connection={connectionMap.get(post.author_id) ?? null}
                />
              ))}
            </div>
          ) : (
            <Card className="p-10 text-center space-y-3">
              <Compass className="mx-auto h-10 w-10 text-[#10B981]" />
              <h2 className="text-lg font-extrabold text-[#0F3D2E]">
                No matching open collabs yet
              </h2>
              <p className="mx-auto max-w-md text-sm text-gray-500">
                Try clearing your filters or be the first to publish a
                Looking-to-Collab brief in your niche!
              </p>
              <div className="pt-2">
                <Button asChild variant="accent">
                  <Link href="/collabs/new">Create Collab Post</Link>
                </Button>
              </div>
            </Card>
          )}
        </section>

        {/* Right Rail: Suggested People */}
        <aside className="space-y-4 lg:col-span-3">
          <div className="sticky top-22 space-y-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#0F3D2E]">
                Suggested{" "}
                {profile.account_type === "influencer" ? "Brands" : "Creators"}
              </h2>
              <Link
                href="/discover?tab=people"
                className="text-xs font-semibold text-[#10B981] hover:underline"
              >
                See all
              </Link>
            </div>

            {suggestedPeople.length > 0 ? (
              <div className="space-y-3">
                {suggestedPeople.slice(0, 4).map((person) => (
                  <PersonCard
                    key={person.id}
                    person={person}
                    currentUserId={profile.id}
                    connection={connectionMap.get(person.id) ?? null}
                    compact
                  />
                ))}
              </div>
            ) : (
              <Card className="p-5 text-center text-xs text-gray-500">
                More {profile.account_type === "influencer" ? "brands" : "creators"} will appear here as they join Kollabin.
              </Card>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}
