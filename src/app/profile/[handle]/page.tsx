import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Award,
  Briefcase,
  ExternalLink,
  Globe,
  Layers,
  MapPin,
  Pencil,
  PlusCircle,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import { InstagramIcon } from "@/components/shared/instagram-icon";
import { AppNavbar } from "@/components/layout/app-navbar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CollabPostCard } from "@/components/collabs/collab-post-card";
import { ConnectButton } from "@/components/network/connect-button";
import { SafetyActions } from "@/components/safety/safety-actions";
import {
  AccountTypeBadge,
  VerifiedBadge,
} from "@/components/shared/verified-badge";
import { getCollabPosts } from "@/lib/data/collabs";
import { getConnectionBetweenUsers } from "@/lib/data/network";
import {
  getCurrentUserProfile,
  getNavbarCounts,
  getProfileByHandle,
} from "@/lib/data/user";
import { formatHandle, getInitials } from "@/lib/utils";

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const [profile, currentUser] = await Promise.all([
    getProfileByHandle(handle),
    getCurrentUserProfile(),
  ]);

  if (!profile) {
    notFound();
  }

  const isOwner = currentUser?.id === profile.id;
  const [counts, posts, connection] = await Promise.all([
    currentUser
      ? getNavbarCounts(currentUser.id)
      : Promise.resolve({ unreadNotifications: 0, unreadMessages: 0 }),
    getCollabPosts({ authorId: profile.id, status: "all", limit: 20 }),
    currentUser && !isOwner
      ? getConnectionBetweenUsers(currentUser.id, profile.id)
      : Promise.resolve(null),
  ]);

  const isBrand = profile.account_type === "brand";

  return (
    <div className="min-h-screen bg-[#F8FAF9] pb-24">
      <AppNavbar
        profile={currentUser}
        initialUnreadNotifications={counts.unreadNotifications}
        initialUnreadMessages={counts.unreadMessages}
      />

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        {/* Hero Profile Card */}
        <Card className="overflow-hidden">
          <div className="h-32 bg-gradient-to-r from-[#0F3D2E] via-[#14523E] to-[#10B981]/80 sm:h-40" />

          <div className="px-6 pb-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="-mt-12 flex items-end gap-4">
                <Avatar className="h-24 w-24 border-4 border-white shadow-md sm:h-28 sm:w-28">
                  <AvatarImage
                    src={profile.avatar_url || undefined}
                    alt={profile.full_name}
                  />
                  <AvatarFallback className="text-2xl">
                    {getInitials(profile.full_name, profile.instagram_handle)}
                  </AvatarFallback>
                </Avatar>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button asChild variant="outline" size="sm">
                  <a
                    href={`https://instagram.com/${profile.instagram_handle}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <InstagramIcon className="h-4 w-4 text-[#0F3D2E]" />
                    Instagram
                    <ExternalLink className="h-3 w-3 text-gray-400" />
                  </a>
                </Button>

                {isOwner ? (
                  <>
                    {profile.verification_status !== "verified" && (
                      <Button asChild variant="mint" size="sm">
                        <Link href="/onboarding?step=verify">
                          <ShieldAlert className="h-4 w-4" />
                          Verify IG
                        </Link>
                      </Button>
                    )}
                    <Button asChild variant="outline" size="sm">
                      <Link href="/profile/edit">
                        <Pencil className="h-3.5 w-3.5" />
                        Edit Profile
                      </Link>
                    </Button>
                    <Button asChild variant="accent" size="sm">
                      <Link href="/collabs/new">
                        <PlusCircle className="h-4 w-4" />
                        Post Collab
                      </Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <ConnectButton
                      currentUserId={currentUser?.id ?? null}
                      targetUserId={profile.id}
                      targetName={
                        profile.full_name || formatHandle(profile.instagram_handle)
                      }
                      initialConnection={connection}
                      size="sm"
                    />
                    <SafetyActions
                      currentUserId={currentUser?.id ?? null}
                      targetUserId={profile.id}
                      targetLabel={formatHandle(profile.instagram_handle)}
                    />
                  </>
                )}
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-[#0F3D2E]">
                  {profile.full_name || formatHandle(profile.instagram_handle)}
                </h1>
                <VerifiedBadge status={profile.verification_status} showUnverified />
                <AccountTypeBadge type={profile.account_type} />
              </div>

              {profile.headline && (
                <p className="text-base font-medium text-gray-700">
                  {profile.headline}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-sm text-gray-500">
                <span className="font-semibold text-[#0F3D2E]">
                  {formatHandle(profile.instagram_handle)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-4 w-4 text-[#10B981]" />
                  {profile.follower_range} followers
                  {profile.follower_count
                    ? ` (${profile.follower_count.toLocaleString()})`
                    : ""}
                </span>
                {profile.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-[#10B981]" />
                    {profile.location}
                  </span>
                )}
                {profile.website_url && (
                  <a
                    href={profile.website_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#0F3D2E] hover:text-[#10B981] hover:underline"
                  >
                    <Globe className="h-4 w-4 text-[#10B981]" />
                    {isBrand ? "Website" : "Media Kit"}
                  </a>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Two-column body */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left column: Role-emphasized metadata */}
          <div className="space-y-6 lg:col-span-4">
            <Card className="p-5 space-y-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#0F3D2E]">
                {isBrand ? "About the Brand" : "Creator Overview"}
              </h2>
              <p className="text-sm leading-relaxed text-gray-600 whitespace-pre-line">
                {profile.bio ||
                  (isOwner
                    ? "Add a bio to tell partners what you create and what collaborations you are looking for."
                    : "No bio added yet.")}
              </p>
            </Card>

            <Card className="p-5 space-y-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#0F3D2E]">
                {isBrand ? "Target Creator Niches" : "Content Niches"}
              </h2>
              {profile.niches && profile.niches.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profile.niches.map((niche) => (
                    <Badge key={niche} variant="mint">
                      {niche}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500">No niches selected yet.</p>
              )}
            </Card>

            {profile.links && profile.links.length > 0 && (
              <Card className="p-5 space-y-3">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#0F3D2E]">
                  Links
                </h2>
                <div className="space-y-2">
                  {profile.links.map((link, idx) => (
                    <a
                      key={idx}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-xl border border-gray-100 bg-[#F8FAF9] px-3.5 py-2.5 text-sm font-semibold text-[#0F3D2E] hover:border-[#10B981]/50"
                    >
                      <span className="truncate">{link.label}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                    </a>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Right column: Portfolio / Campaigns, Past Collabs, Active Posts */}
          <div className="space-y-6 lg:col-span-8">
            {/* Portfolio / Brand Showcases */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="h-5 w-5 text-[#10B981]" />
                  <h2 className="text-lg font-extrabold text-[#0F3D2E]">
                    {isBrand ? "Featured Brand Campaigns" : "Creator Portfolio & Media Kit"}
                  </h2>
                </div>
                {isOwner && (
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/profile/edit">Manage</Link>
                  </Button>
                )}
              </div>

              {profile.portfolio && profile.portfolio.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {profile.portfolio.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-emerald-950/[0.06] bg-[#F8FAF9] p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-[#0F3D2E]">{item.title}</h3>
                        {item.metrics && (
                          <Badge variant="emerald">{item.metrics}</Badge>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-gray-600">
                        {item.description}
                      </p>
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#10B981] hover:underline"
                        >
                          View Work <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-gray-200 p-6 text-center text-sm text-gray-500">
                  {isBrand
                    ? "No featured brand campaigns added yet."
                    : "No portfolio highlights added yet."}
                </div>
              )}
            </Card>

            {/* Past Collabs */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#10B981]" />
                <h2 className="text-lg font-extrabold text-[#0F3D2E]">
                  {isBrand ? "Past Creator Partnerships" : "Past Brand Collabs"}
                </h2>
              </div>

              {profile.past_collabs && profile.past_collabs.length > 0 ? (
                <div className="space-y-3">
                  {profile.past_collabs.map((c, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col justify-between gap-2 rounded-2xl border border-gray-100 bg-[#F8FAF9] p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-bold text-[#0F3D2E]">
                          {c.campaign_title}
                        </p>
                        <p className="text-xs text-gray-600">
                          with <strong>{c.partner_name}</strong>
                          {c.partner_handle ? ` (${formatHandle(c.partner_handle)})` : ""}
                          {c.date ? ` • ${c.date}` : ""}
                        </p>
                      </div>
                      {c.outcome && (
                        <Badge variant="mint" className="self-start sm:self-center">
                          {c.outcome}
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-gray-200 p-6 text-center text-sm text-gray-500">
                  No past collaborations listed yet.
                </div>
              )}
            </Card>

            {/* Collab Posts */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-[#10B981]" />
                  <h2 className="text-lg font-extrabold text-[#0F3D2E]">
                    Looking to Collab Posts ({posts.length})
                  </h2>
                </div>
                {isOwner && (
                  <Button asChild variant="accent" size="sm">
                    <Link href="/collabs/new">
                      <Sparkles className="h-3.5 w-3.5" />
                      New Collab Post
                    </Link>
                  </Button>
                )}
              </div>

              {posts.length > 0 ? (
                <div className="space-y-4">
                  {posts.map((post) => (
                    <CollabPostCard
                      key={post.id}
                      post={post}
                      currentUserId={currentUser?.id ?? null}
                      connection={connection}
                    />
                  ))}
                </div>
              ) : (
                <Card className="p-8 text-center text-sm text-gray-500">
                  {isOwner
                    ? "You haven't posted a Looking-to-Collab brief yet. Answer 5 niche questions to attract ideal partners!"
                    : "No collaboration posts published yet."}
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
