import Link from "next/link";
import { MapPin, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ConnectButton } from "@/components/network/connect-button";
import {
  AccountTypeBadge,
  VerifiedBadge,
} from "@/components/shared/verified-badge";
import { formatHandle, getInitials } from "@/lib/utils";
import type { Connection, UserProfile } from "@/types/database";

export function PersonCard({
  person,
  currentUserId,
  connection,
  compact = false,
}: {
  person: UserProfile;
  currentUserId: string | null;
  connection?: Connection | null;
  compact?: boolean;
}) {
  return (
    <Card className={compact ? "p-4" : "p-5 transition-shadow hover:shadow-card-hover"}>
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/profile/${person.instagram_handle}`}
          className="flex items-center gap-3 min-w-0 group"
        >
          <Avatar className={compact ? "h-10 w-10" : "h-12 w-12"}>
            <AvatarImage
              src={person.avatar_url || undefined}
              alt={person.full_name}
            />
            <AvatarFallback>
              {getInitials(person.full_name, person.instagram_handle)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-bold text-[#0F3D2E] group-hover:text-[#10B981]">
                {person.full_name || formatHandle(person.instagram_handle)}
              </span>
              <VerifiedBadge status={person.verification_status} />
            </div>
            <p className="truncate text-xs text-gray-500">
              {formatHandle(person.instagram_handle)}
            </p>
          </div>
        </Link>

        {!compact && <AccountTypeBadge type={person.account_type} />}
      </div>

      {!compact && person.headline && (
        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-gray-600">
          {person.headline}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-500">
        <span className="inline-flex items-center gap-1">
          <Users className="h-3.5 w-3.5 text-[#10B981]" />
          {person.follower_range}
        </span>
        {person.location && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
            {person.location}
          </span>
        )}
      </div>

      {person.niches && person.niches.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {person.niches.slice(0, compact ? 2 : 3).map((n) => (
            <Badge key={n} variant="mint" className="text-[11px]">
              {n}
            </Badge>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
        <Link
          href={`/profile/${person.instagram_handle}`}
          className="text-xs font-semibold text-[#0F3D2E] hover:text-[#10B981]"
        >
          View Profile
        </Link>
        <ConnectButton
          currentUserId={currentUserId}
          targetUserId={person.id}
          targetName={person.full_name || formatHandle(person.instagram_handle)}
          initialConnection={connection}
          size="sm"
        />
      </div>
    </Card>
  );
}
