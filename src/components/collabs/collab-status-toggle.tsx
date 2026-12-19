"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import type { CollabStatus } from "@/types/database";

export function CollabStatusToggle({
  postId,
  initialStatus,
}: {
  postId: string;
  initialStatus: CollabStatus;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<CollabStatus>(initialStatus);
  const [loading, setLoading] = useState(false);

  const toggleStatus = async () => {
    const supabase = createClient();
    if (!supabase) return;

    const nextStatus: CollabStatus = status === "open" ? "closed" : "open";
    setLoading(true);
    const { error } = await supabase
      .from("collab_posts")
      .update({ status: nextStatus })
      .eq("id", postId);
    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setStatus(nextStatus);
    toast.success(`Collab marked as ${nextStatus.toUpperCase()}.`);
    router.refresh();
  };

  return (
    <Button
      type="button"
      variant={status === "open" ? "outline" : "mint"}
      size="sm"
      onClick={toggleStatus}
      disabled={loading}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : status === "open" ? (
        <>
          <Lock className="h-3.5 w-3.5" />
          Close Collab
        </>
      ) : (
        <>
          <CheckCircle2 className="h-3.5 w-3.5" />
          Reopen Collab
        </>
      )}
    </Button>
  );
}
