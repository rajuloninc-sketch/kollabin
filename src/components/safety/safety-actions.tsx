"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ban, Flag, Loader2, MoreVertical } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const REPORT_REASONS = [
  "Spam or Fake Account",
  "Instagram Impersonation",
  "Harassment or Abusive Messages",
  "Misleading or Scam Collab Offer",
  "Inappropriate Content",
] as const;

interface SafetyActionsProps {
  currentUserId: string | null;
  targetUserId: string;
  targetLabel: string;
  postId?: string;
}

export function SafetyActions({
  currentUserId,
  targetUserId,
  targetLabel,
  postId,
}: SafetyActionsProps) {
  const router = useRouter();
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState<string>(REPORT_REASONS[0]);
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!currentUserId || currentUserId === targetUserId) {
    return null;
  }

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;

    setSubmitting(true);
    const { error } = await supabase.from("reports").insert({
      reporter_id: currentUserId,
      reported_user_id: targetUserId,
      post_id: postId ?? null,
      reason,
      details: details.trim(),
    });
    setSubmitting(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Report submitted. Thank you for keeping Kollabin safe.");
    setReportOpen(false);
    setDetails("");
  };

  const handleBlock = async () => {
    const supabase = createClient();
    if (!supabase) return;

    setSubmitting(true);
    const { error } = await supabase.from("blocked_users").insert({
      blocker_id: currentUserId,
      blocked_id: targetUserId,
    });

    if (error) {
      setSubmitting(false);
      toast.error(error.message);
      return;
    }

    // Remove any existing connection between both users
    await supabase
      .from("connections")
      .delete()
      .or(
        `and(requester_id.eq.${currentUserId},recipient_id.eq.${targetUserId}),and(requester_id.eq.${targetUserId},recipient_id.eq.${currentUserId})`
      );

    setSubmitting(false);
    toast.success(`Blocked ${targetLabel}.`);
    router.push("/feed");
    router.refresh();
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Safety options"
            className="h-8 w-8 text-gray-500"
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setReportOpen(true)}>
            <Flag className="h-4 w-4 text-amber-600" />
            {postId ? "Report Collab Post" : "Report User"}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={handleBlock}
            disabled={submitting}
            className="text-red-600 focus:bg-red-50 focus:text-red-700"
          >
            <Ban className="h-4 w-4" />
            Block {targetLabel}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Report {postId ? "Collab Post" : targetLabel}
            </DialogTitle>
            <DialogDescription>
              Help us keep Kollabin safe and authentic. Our moderation team
              reviews every report.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReport} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Reason</Label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REPORT_REASONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Additional Details (Optional)</Label>
              <Textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share any context that helps us review this..."
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setReportOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="default" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Report"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
