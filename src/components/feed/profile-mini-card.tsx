import Link from "next/link";
import { MapPin, PlusCircle, ShieldCheck, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AccountTypeBadge,
  VerifiedBadge,
} from "@/components/shared/verified-badge";
import { formatHandle, getInitials } from "@/lib/utils";
import type { UserProfile } from "@/types/database";

export function ProfileMiniCard({ profile }: { profile: UserProfile }) {
  return (
    <Card className="overflow-hidden">
      <div className="h-16 bg-gradient-to-r from-[#0F3D2E] to-[#10B981]" />
      <div className="px-5 pb-5">
        <Link
          href={`/profile/${profile.instagram_handle}`}
          className="-mt-8 inline-block"
        >
          <Avatar className="h-16 w-16 border-4 border-white shadow-sm">
            <AvatarImage
              src={profile.avatar_url || undefined}
              alt={profile.full_name}
            />
            <AvatarFallback className="text-lg">
              {getInitials(profile.full_name, profile.instagram_handle)}
            </AvatarFallback>
          </Avatar>
        </Link>

        <div className="mt-2 space-y-1">
          <Link
            href={`/profile/${profile.instagram_handle}`}
            className="block font-extrabold text-[#0F3D2E] hover:text-[#10B981]"
          >
            {profile.full_name || formatHandle(profile.instagram_handle)}
          </Link>
          <p className="text-xs font-medium text-gray-500">
            {formatHandle(profile.instagram_handle)}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <AccountTypeBadge type={profile.account_type} />
            <VerifiedBadge status={profile.verification_status} />
          </div>
        </div>

        {profile.headline && (
          <p className="mt-3 text-xs leading-relaxed text-gray-600 line-clamp-2">
            {profile.headline}
          </p>
        )}

        <div className="mt-3 space-y-1.5 border-t border-gray-100 pt-3 text-xs text-gray-500">
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#10B981]" />
            <span>{profile.follower_range} followers</span>
          </div>
          {profile.location && (
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
              <span>{profile.location}</span>
            </div>
          )}
        </div>

        {profile.niches && profile.niches.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {profile.niches.slice(0, 3).map((n) => (
              <Badge key={n} variant="mint" className="text-[11px]">
                {n}
              </Badge>
            ))}
          </div>
        )}

        <div className="mt-4 space-y-2">
          <Button asChild variant="accent" size="sm" className="w-full">
            <Link href="/collabs/new">
              <PlusCircle className="h-4 w-4" />
              Post Looking to Collab
            </Link>
          </Button>
          {profile.verification_status !== "verified" && (
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link href="/onboarding?step=verify">
                <ShieldCheck className="h-4 w-4 text-amber-600" />
                Verify Instagram
              </Link>
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
