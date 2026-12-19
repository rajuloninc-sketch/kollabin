import Link from "next/link";
import {
  Calendar,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  MapPin,
  Sparkles,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AccountTypeBadge,
  VerifiedBadge,
} from "@/components/shared/verified-badge";
import { ConnectButton } from "@/components/network/connect-button";
import { formatHandle, formatRelativeTime, getInitials } from "@/lib/utils";
import type { CollabPostWithDetails, Connection } from "@/types/database";

interface CollabPostCardProps {
  post: CollabPostWithDetails;
  currentUserId: string | null;
  connection?: Connection | null;
}

export function CollabPostCard({
  post,
  currentUserId,
  connection,
}: CollabPostCardProps) {
  const author = post.author;
  const previewAnswers = post.answers.slice(0, 2);

  return (
    <Card className="p-6 transition-shadow hover:shadow-card-hover">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Link
          href={`/profile/${author.instagram_handle}`}
          className="flex items-center gap-3 group"
        >
          <Avatar className="h-12 w-12">
            <AvatarImage src={author.avatar_url || undefined} alt={author.full_name} />
            <AvatarFallback>
              {getInitials(author.full_name, author.instagram_handle)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-bold text-[#0F3D2E] group-hover:text-[#10B981]">
                {author.full_name || formatHandle(author.instagram_handle)}
              </span>
              <VerifiedBadge status={author.verification_status} />
              <AccountTypeBadge type={author.account_type} />
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-gray-500">
              <span>{formatHandle(author.instagram_handle)}</span>
              <span>•</span>
              <span>{author.follower_range} followers</span>
              {author.location ? (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-0.5">
                    <MapPin className="h-3 w-3" />
                    {author.location}
                  </span>
                </>
              ) : null}
              <span>•</span>
              <span>{formatRelativeTime(post.created_at)}</span>
            </div>
          </div>
        </Link>

        <Badge variant={post.status === "open" ? "emerald" : "muted"}>
          {post.status === "open" ? "Open Collab" : "Closed"}
        </Badge>
      </div>

      {/* Body */}
      <div className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="mint">{post.niche}</Badge>
          {post.budget_range && (
            <Badge variant="outline" className="gap-1">
              <CircleDollarSign className="h-3 w-3 text-[#10B981]" />
              {post.budget_range}
            </Badge>
          )}
          <Badge variant="outline" className="gap-1">
            <Calendar className="h-3 w-3 text-[#0F3D2E]" />
            {post.timeline}
          </Badge>
        </div>

        <Link href={`/collabs/${post.id}`} className="block group">
          <h3 className="text-lg font-extrabold text-[#0F3D2E] group-hover:text-[#10B981]">
            {post.title}
          </h3>
          <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-gray-600">
            {post.description}
          </p>
        </Link>

        <div className="flex items-start gap-2 rounded-xl bg-[#ECFDF5]/60 px-3.5 py-2.5 text-xs text-[#0F3D2E]">
          <ClipboardList className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
          <div>
            <span className="font-bold">Deliverables: </span>
            <span>{post.deliverables}</span>
          </div>
        </div>

        {/* Media Thumbnails */}
        {post.media_urls && post.media_urls.length > 0 && (
          <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-3">
            {post.media_urls.slice(0, 3).map((url, idx) => (
              <Link
                key={url + idx}
                href={`/collabs/${post.id}`}
                className="overflow-hidden rounded-xl border border-emerald-950/10 bg-gray-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Collab media ${idx + 1}`}
                  className="h-32 w-full object-cover transition-transform hover:scale-105"
                />
              </Link>
            ))}
          </div>
        )}

        {/* 5-Question Fit Preview */}
        {previewAnswers.length > 0 && (
          <div className="space-y-2 rounded-2xl border border-emerald-950/[0.06] bg-[#F8FAF9] p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0F3D2E]">
                <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
                {post.answers.length} Niche-Fit Questions Answered
              </span>
              <Link
                href={`/collabs/${post.id}`}
                className="text-xs font-semibold text-[#10B981] hover:underline"
              >
                View all {post.answers.length} →
              </Link>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {previewAnswers.map((ans) => (
                <div
                  key={ans.id}
                  className="rounded-xl bg-white p-3 text-xs shadow-2xs"
                >
                  <p className="line-clamp-1 font-semibold text-[#0F3D2E]">
                    Q{ans.question_order}. {ans.question_text}
                  </p>
                  <p className="mt-1 line-clamp-2 text-gray-600">
                    {ans.answer_text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span>
            <strong className="text-[#0F3D2E]">{post.interest_count}</strong>{" "}
            interested
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href={`/collabs/${post.id}`}>
              Full Brief
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </Button>

          {post.status === "open" && (
            <ConnectButton
              currentUserId={currentUserId}
              targetUserId={author.id}
              targetName={author.full_name || formatHandle(author.instagram_handle)}
              postId={post.id}
              postTitle={post.title}
              initialConnection={connection}
              variant="interest"
              size="sm"
            />
          )}
        </div>
      </div>
    </Card>
  );
}
