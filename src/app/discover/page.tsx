import Link from "next/link";
import { Briefcase, Users } from "lucide-react";
import { AppNavbar } from "@/components/layout/app-navbar";
import { CollabPostCard } from "@/components/collabs/collab-post-card";
import { FeedFilterBar } from "@/components/feed/feed-filter-bar";
import { PersonCard } from "@/components/feed/person-card";
import { Card } from "@/components/ui/card";
import { getCollabPosts } from "@/lib/data/collabs";
import { getDiscoverProfiles, getUserConnections } from "@/lib/data/network";
import { getCurrentUserProfile, getNavbarCounts } from "@/lib/data/user";
import { cn } from "@/lib/utils";
import type { Connection } from "@/types/database";

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    q?: string;
    niche?: string;
    type?: string;
    followers?: string;
    location?: string;
  }>;
}) {
  const params = await searchParams;
  const activeTab = params.tab === "people" ? "people" : "collabs";
  const currentUser = await getCurrentUserProfile();

  const [counts, posts, people, connections] = await Promise.all([
    currentUser
      ? getNavbarCounts(currentUser.id)
      : Promise.resolve({ unreadNotifications: 0, unreadMessages: 0 }),
    getCollabPosts({
      search: params.q,
      niche: params.niche,
      accountType: params.type,
      followerRange: params.followers,
      location: params.location,
      status: "open",
      limit: 40,
    }),
    getDiscoverProfiles({
      search: params.q,
      niche: params.niche,
      accountType: params.type,
      followerRange: params.followers,
      location: params.location,
      excludeUserId: currentUser?.id,
    }),
    currentUser ? getUserConnections(currentUser.id) : Promise.resolve([]),
  ]);

  const connectionMap = new Map<string, Connection>();
  if (currentUser) {
    for (const c of connections) {
      const otherId =
        c.requester_id === currentUser.id ? c.recipient_id : c.requester_id;
      connectionMap.set(otherId, c);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAF9] pb-24">
      <AppNavbar
        profile={currentUser}
        initialUnreadNotifications={counts.unreadNotifications}
        initialUnreadMessages={counts.unreadMessages}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-extrabold text-[#0F3D2E] sm:text-3xl">
              Discover Creators, Brands & Collabs
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Filter by niche, Instagram follower range, account type, or
              location.
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-[#ECFDF5] p-1">
            <Link
              href="/discover?tab=collabs"
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all",
                activeTab === "collabs"
                  ? "bg-white text-[#0F3D2E] shadow-xs"
                  : "text-gray-600 hover:text-[#0F3D2E]"
              )}
            >
              <Briefcase className="h-4 w-4 text-[#10B981]" />
              Collab Posts ({posts.length})
            </Link>
            <Link
              href="/discover?tab=people"
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all",
                activeTab === "people"
                  ? "bg-white text-[#0F3D2E] shadow-xs"
                  : "text-gray-600 hover:text-[#0F3D2E]"
              )}
            >
              <Users className="h-4 w-4 text-[#10B981]" />
              People ({people.length})
            </Link>
          </div>
        </div>

        <FeedFilterBar defaultTab={activeTab} />

        {activeTab === "collabs" ? (
          posts.length > 0 ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {posts.map((post) => (
                <CollabPostCard
                  key={post.id}
                  post={post}
                  currentUserId={currentUser?.id ?? null}
                  connection={connectionMap.get(post.author_id) ?? null}
                />
              ))}
            </div>
          ) : (
            <Card className="p-10 text-center text-sm text-gray-500">
              No collaboration posts matched your filters.
            </Card>
          )
        ) : people.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {people.map((person) => (
              <PersonCard
                key={person.id}
                person={person}
                currentUserId={currentUser?.id ?? null}
                connection={connectionMap.get(person.id) ?? null}
              />
            ))}
          </div>
        ) : (
          <Card className="p-10 text-center text-sm text-gray-500">
            No profiles matched your filters.
          </Card>
        )}
      </main>
    </div>
  );
}
