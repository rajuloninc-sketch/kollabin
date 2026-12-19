"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Ban,
  FileText,
  Loader2,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { VerifiedBadge } from "@/components/shared/verified-badge";
import { formatHandle, getInitials } from "@/lib/utils";
import type { UserProfile } from "@/types/database";

interface BlockedEntry {
  id: string;
  blocked_id: string;
  blocked_user: Pick<
    UserProfile,
    "id" | "full_name" | "instagram_handle" | "avatar_url"
  > | null;
}

export function AccountSettingsClient({
  profile,
  initialBlocked,
}: {
  profile: UserProfile;
  initialBlocked: BlockedEntry[];
}) {
  const router = useRouter();
  const [blocked, setBlocked] = useState(initialBlocked);
  const [unblockingId, setUnblockingId] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const handleUnblock = async (blockId: string) => {
    const supabase = createClient();
    if (!supabase) return;

    setUnblockingId(blockId);
    const { error } = await supabase
      .from("blocked_users")
      .delete()
      .eq("id", blockId);
    setUnblockingId(null);

    if (error) {
      toast.error(error.message);
      return;
    }

    setBlocked((prev) => prev.filter((b) => b.id !== blockId));
    toast.success("User unblocked.");
    router.refresh();
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmText.trim().toUpperCase() !== "DELETE") {
      toast.error('Type "DELETE" to confirm account removal.');
      return;
    }

    setDeleting(true);
    try {
      const res = await fetch("/api/account/delete", { method: "POST" });
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete account.");
      }
      toast.success("Your Kollabin account has been permanently deleted.");
      router.push("/");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Account deletion failed."
      );
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Account Summary */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#0F3D2E]">
              Account &amp; Verification
            </h2>
            <p className="text-xs text-gray-500">
              Signed in as {formatHandle(profile.instagram_handle)}
              {profile.email ? ` • ${profile.email}` : ""}
              {profile.phone ? ` • ${profile.phone}` : ""}
            </p>
          </div>
          <VerifiedBadge status={profile.verification_status} showUnverified />
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button asChild variant="outline" size="sm">
            <Link href="/profile/edit">Edit Profile</Link>
          </Button>
          {profile.verification_status !== "verified" && (
            <Button asChild variant="mint" size="sm">
              <Link href="/onboarding?step=verify">
                <ShieldCheck className="h-4 w-4" />
                Verify Instagram
              </Link>
            </Button>
          )}
        </div>
      </Card>

      {/* Blocked Users */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Ban className="h-5 w-5 text-[#0F3D2E]" />
          <h2 className="text-lg font-extrabold text-[#0F3D2E]">
            Blocked Accounts ({blocked.length})
          </h2>
        </div>

        {blocked.length > 0 ? (
          <div className="space-y-2.5">
            {blocked.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-[#F8FAF9] px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarImage
                      src={b.blocked_user?.avatar_url || undefined}
                      alt={b.blocked_user?.full_name || "Blocked user"}
                    />
                    <AvatarFallback>
                      {getInitials(
                        b.blocked_user?.full_name,
                        b.blocked_user?.instagram_handle
                      )}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-bold text-[#0F3D2E]">
                      {b.blocked_user?.full_name ||
                        formatHandle(b.blocked_user?.instagram_handle || "")}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatHandle(b.blocked_user?.instagram_handle || "")}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleUnblock(b.id)}
                  disabled={unblockingId === b.id}
                >
                  {unblockingId === b.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Unblock"
                  )}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            You haven&apos;t blocked any accounts.
          </p>
        )}
      </Card>

      {/* Legal & Policies */}
      <Card className="p-6 space-y-3">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-[#10B981]" />
          <h2 className="text-lg font-extrabold text-[#0F3D2E]">
            Legal &amp; Safety Policies
          </h2>
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          <Button asChild variant="outline" size="sm">
            <Link href="/privacy">Privacy Policy</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/terms">Terms &amp; Community Guidelines</Link>
          </Button>
        </div>
      </Card>

      {/* Danger Zone: Account Deletion */}
      <Card className="border-red-200 bg-red-50/40 p-6 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-red-900">
              Delete Account
            </h2>
            <p className="text-xs leading-relaxed text-red-800">
              Permanently deletes your Kollabin profile, collab briefs, niche
              answers, connections, messages, notifications, and uploaded media.
              This cannot be undone.
            </p>
          </div>
        </div>

        <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive" size="sm">
              <Trash2 className="h-4 w-4" />
              Delete My Account
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-red-700">
                Permanently Delete Kollabin Account?
              </DialogTitle>
              <DialogDescription>
                All your profile data, collab posts, connections, and chat
                history will be erased immediately. Type <strong>DELETE</strong>{" "}
                below to confirm.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleDeleteAccount} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="confirm-delete">Confirmation</Label>
                <Input
                  id="confirm-delete"
                  placeholder="Type DELETE"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setDeleteOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={
                    deleting || confirmText.trim().toUpperCase() !== "DELETE"
                  }
                >
                  {deleting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    "Permanently Delete"
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </Card>
    </div>
  );
}
