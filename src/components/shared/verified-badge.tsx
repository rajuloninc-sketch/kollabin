import { BadgeCheck, Building2, Clock, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AccountType, VerificationStatus } from "@/types/database";

export function VerifiedBadge({
  status,
  showUnverified = false,
}: {
  status: VerificationStatus;
  showUnverified?: boolean;
}) {
  if (status === "verified") {
    return (
      <Badge variant="emerald" title="Verified Instagram Account">
        <BadgeCheck className="h-3.5 w-3.5 text-[#10B981]" />
        Verified IG
      </Badge>
    );
  }

  if (status === "pending") {
    return (
      <Badge variant="amber" title="Verification Pending">
        <Clock className="h-3 w-3" />
        Pending Verification
      </Badge>
    );
  }

  if (showUnverified) {
    return <Badge variant="muted">Unverified</Badge>;
  }

  return null;
}

export function AccountTypeBadge({ type }: { type: AccountType }) {
  if (type === "brand") {
    return (
      <Badge variant="default">
        <Building2 className="h-3 w-3" />
        Brand
      </Badge>
    );
  }

  return (
    <Badge variant="mint">
      <Sparkles className="h-3 w-3 text-[#10B981]" />
      Influencer
    </Badge>
  );
}
