"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { KollabinLogo } from "@/components/shared/kollabin-logo";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;

    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Password updated!");
    router.push("/onboarding");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#ECFDF5]/60 to-[#F8FAF9] px-4 py-10">
      <div className="mb-6">
        <KollabinLogo size="lg" />
      </div>
      <Card className="w-full max-w-md p-6 sm:p-8 space-y-5">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-[#0F3D2E]">
            Set a new password
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Enter a new password for your Kollabin account.
          </p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="new-password">New Password (min 6 chars)</Label>
            <Input
              id="new-password"
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button
            type="submit"
            variant="accent"
            size="lg"
            className="w-full"
            disabled={saving}
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              "Update Password & Continue"
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
}
