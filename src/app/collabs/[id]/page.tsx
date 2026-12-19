import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CircleDollarSign,
  ClipboardList,
  MapPin,
  Sparkles,
} from "lucide-react";
import { InstagramIcon } from "@/components/shared/instagram-icon";
import { AppNavbar } from "@/components/layout/app-navbar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CollabStatusToggle } from "@/components/collabs/collab-status-toggle";
import { ConnectButton } from "@/components/network/connect-button";
import { SafetyActions } from "@/components/safety/safety-actions";
import {
  AccountTypeBadge,
  VerifiedBadge,
} from "@/components/shared/verified-badge";
import { getCollabPostById } from "@/lib/data/collabs";
import { getConnectionBetweenUsers } from "@/lib/data/network";
import { getCurrentUserProfile, getNavbarCounts } from "@/lib/data/user";
import { formatHandle, formatRelativeTime, getInitials } from "@/lib/utils";

export default async function CollabDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [post, currentUser] = await Promise.all([
    getCollabPostById(id),
    getCurrentUserProfile(),
  ]);

  if (!post) {
    notFound();
  }

  const isOwner = currentUser?.id === post.author_id;
  const [counts, connection] = await Promise.all([
    currentUser
      ? getNavbarCounts(currentUser.id)
      : Promise.resolve({ unreadNotifications: 0, unreadMessages: 0 }),
    currentUser && !isOwner
      ? getConnectionBetweenUsers(currentUser.id, post.author_id)
      : Promise.resolve(null),
  ]);

  const author = post.author;

  return (
    <div className="min-h-screen bg-[#F8FAF9] pb-24">
      <AppNavbar
        profile={currentUser}
        initialUnreadNotifications={counts.unreadNotifications}
        initialUnreadMessages={counts.unreadMessages}
      />

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <Link
          href="/feed"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D2E] hover:text-[#10B981]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Feed
        </Link>

        {/* Main Post Card */}
        <Card className="p-6 sm:p-8 space-y-6">
          {/* Author Row */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-5">
            <Link
              href={`/profile/${author.instagram_handle}`}
              className="flex items-center gap-3.5 group"
            >
              <Avatar className="h-14 w-14">
                <AvatarImage
                  src={author.avatar_url || undefined}
                  alt={author.full_name}
                />
                <AvatarFallback className="text-base">
                  {getInitials(author.full_name, author.instagram_handle)}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-base font-extrabold text-[#0F3D2E] group-hover:text-[#10B981]">
                    {author.full_name || formatHandle(author.instagram_handle)}
                  </span>
                  <VerifiedBadge status={author.verification_status} />
                  <AccountTypeBadge type={author.account_type} />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                  <span className="inline-flex items-center gap-1 font-medium text-[#0F3D2E]">
                    <InstagramIcon className="h-3.5 w-3.5 text-[#10B981]" />
                    {formatHandle(author.instagram_handle)}
                  </span>
                  <span>•</span>
                  <span>{author.follower_range} followers</span>
                  {author.location && (
                    <>
                      <span>•</span>
                      <span className="inline-flex items-center gap-0.5">
                        <MapPin className="h-3 w-3" />
                        {author.location}
                      </span>
                    </>
                  )}
                  <span>•</span>
                  <span>Posted {formatRelativeTime(post.created_at)}</span>
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              <Badge variant={post.status === "open" ? "emerald" : "muted"}>
                {post.status === "open" ? "Open Collab" : "Closed"}
              </Badge>
              {isOwner ? (
                <CollabStatusToggle postId={post.id} initialStatus={post.status} />
              ) : (
                <>
                  {post.status === "open" ? (
                    <ConnectButton
                      currentUserId={currentUser?.id ?? null}
                      targetUserId={author.id}
                      targetName={
                        author.full_name || formatHandle(author.instagram_handle)
                      }
                      postId={post.id}
                      postTitle={post.title}
                      initialConnection={connection}
                      variant="interest"
                      size="default"
                    />
                  ) : null}
                  <SafetyActions
                    currentUserId={currentUser?.id ?? null}
                    targetUserId={author.id}
                    targetLabel={formatHandle(author.instagram_handle)}
                    postId={post.id}
                  />
                </>
              )}
            </div>
          </div>

          {/* Post Overview */}
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="mint">{post.niche}</Badge>
              {post.budget_range && (
                <Badge variant="outline" className="gap-1">
                  <CircleDollarSign className="h-3.5 w-3.5 text-[#10B981]" />
                  {post.budget_range}
                </Badge>
              )}
              <Badge variant="outline" className="gap-1">
                <Calendar className="h-3.5 w-3.5 text-[#0F3D2E]" />
                {post.timeline}
              </Badge>
            </div>

            <h1 className="text-2xl font-extrabold text-[#0F3D2E] sm:text-3xl">
              {post.title}
            </h1>

            <p className="text-sm leading-relaxed text-gray-700 whitespace-pre-line sm:text-base">
              {post.description}
            </p>

            <div className="flex items-start gap-2.5 rounded-2xl bg-[#ECFDF5] p-4 text-sm text-[#0F3D2E]">
              <ClipboardList className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]" />
              <div>
                <p className="font-bold">Deliverables</p>
                <p className="mt-0.5 text-gray-700">{post.deliverables}</p>
              </div>
            </div>

            {post.media_urls && post.media_urls.length > 0 && (
              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                {post.media_urls.map((url, idx) => (
                  <a
                    key={url + idx}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="overflow-hidden rounded-2xl border border-emerald-950/10 bg-gray-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Collab reference ${idx + 1}`}
                      className="h-56 w-full object-cover transition-transform hover:scale-105"
                    />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* 5 Niche-Fit Q&A */}
          <div className="space-y-4 rounded-2xl border border-emerald-950/10 bg-[#F8FAF9] p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-[#0F3D2E]">
                <Sparkles className="h-5 w-5 text-[#10B981]" />
                5 Niche-Fit Questions & Answers
              </h2>
              <span className="text-xs font-semibold text-gray-500">
                {post.niche}
              </span>
            </div>

            <div className="space-y-3">
              {post.answers.map((ans) => (
                <div
                  key={ans.id}
                  className="rounded-2xl border border-emerald-950/[0.06] bg-white p-4 shadow-2xs"
                >
                  <p className="text-xs font-bold uppercase tracking-wide text-[#10B981]">
                    Question {ans.question_order} of 5
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#0F3D2E]">
                    {ans.question_text}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-gray-700 whitespace-pre-line">
                    {ans.answer_text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
