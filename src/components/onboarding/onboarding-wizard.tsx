"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Building2,
  Check,
  Copy,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { InstagramIcon } from "@/components/shared/instagram-icon";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { FOLLOWER_RANGES, NICHES } from "@/lib/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn, generateBioCode, getInitials, normalizeHandle } from "@/lib/utils";
import type { AccountType, UserProfile, VerificationStatus } from "@/types/database";

interface OnboardingWizardProps {
  profile: UserProfile;
  initialStep?: "account" | "verify" | "profile";
  igError?: string | null;
  igVerified?: boolean;
}

export function OnboardingWizard({
  profile,
  initialStep = "account",
  igError,
  igVerified,
}: OnboardingWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState<"account" | "verify" | "profile">(
    igVerified ? "profile" : initialStep
  );
  const [saving, setSaving] = useState(false);

  // Step 1
  const [accountType, setAccountType] = useState<AccountType>(
    profile.account_type || "influencer"
  );
  const [handle, setHandle] = useState(profile.instagram_handle || "");

  // Step 2
  const [bioCode, setBioCode] = useState(
    profile.bio_verification_code || generateBioCode()
  );
  const [verificationStatus, setVerificationStatus] =
    useState<VerificationStatus>(profile.verification_status);
  const [checkingBio, setCheckingBio] = useState(false);
  const [bioCheckNote, setBioCheckNote] = useState<string | null>(
    igError === "instagram_oauth_not_configured"
      ? "Instagram Graph API OAuth requires INSTAGRAM_CLIENT_ID & INSTAGRAM_CLIENT_SECRET in .env.local. Use Bio-Code verification below or add your Meta App credentials."
      : igError
      ? "Instagram login could not be completed. You can retry or verify via Bio-Code."
      : null
  );

  // Step 3
  const [fullName, setFullName] = useState(profile.full_name || "");
  const [headline, setHeadline] = useState(profile.headline || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [niches, setNiches] = useState<string[]>(profile.niches || []);
  const [followerRange, setFollowerRange] = useState(
    profile.follower_range || "1K-10K"
  );
  const [location, setLocation] = useState(profile.location || "");
  const [websiteUrl, setWebsiteUrl] = useState(profile.website_url || "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || "");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const toggleNiche = (niche: string) => {
    setNiches((prev) =>
      prev.includes(niche)
        ? prev.filter((n) => n !== niche)
        : prev.length < 4
        ? [...prev, niche]
        : prev
    );
  };

  const handleSaveStep1 = async () => {
    const supabase = createClient();
    if (!supabase) return;
    const clean = normalizeHandle(handle);
    if (!clean) {
      toast.error("Enter a valid Instagram handle.");
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from("users")
      .update({
        account_type: accountType,
        instagram_handle: clean,
        bio_verification_code: bioCode,
      })
      .eq("id", profile.id);
    setSaving(false);

    if (error) {
      toast.error(error.message);
      return;
    }
    setHandle(clean);
    setStep("verify");
  };

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(bioCode);
    toast.success(`Copied ${bioCode} to clipboard!`);
  };

  const handleRegenerateCode = async () => {
    setCheckingBio(true);
    try {
      const res = await fetch("/api/verify/bio-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate", handle }),
      });
      const data = (await res.json()) as { code?: string; error?: string };
      if (data.code) {
        setBioCode(data.code);
        toast.success("Generated a fresh verification code.");
      } else if (data.error) {
        toast.error(data.error);
      }
    } finally {
      setCheckingBio(false);
    }
  };

  const handleCheckBioCode = async () => {
    setCheckingBio(true);
    setBioCheckNote(null);
    try {
      const res = await fetch("/api/verify/bio-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "check", handle }),
      });
      const data = (await res.json()) as {
        status?: string;
        message?: string;
        error?: string;
      };

      if (data.status === "verified") {
        setVerificationStatus("verified");
        toast.success(data.message || "Instagram verified!");
        setBioCheckNote(data.message || null);
      } else {
        setBioCheckNote(data.message || data.error || "Could not verify yet.");
        toast.info("Verification check completed — see status note.");
      }
    } finally {
      setCheckingBio(false);
    }
  };

  const handleSubmitPending = async () => {
    setCheckingBio(true);
    try {
      const res = await fetch("/api/verify/bio-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit_pending", handle }),
      });
      const data = (await res.json()) as { status?: string; message?: string };
      if (data.status === "pending") {
        setVerificationStatus("pending");
        toast.success("Submitted for verification review!");
        setStep("profile");
      }
    } finally {
      setCheckingBio(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const supabase = createClient();
    if (!supabase) return;

    setUploadingAvatar(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `${profile.id}/avatar-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      setAvatarUrl(urlData.publicUrl);
      toast.success("Profile photo uploaded!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to upload avatar."
      );
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleCompleteOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;

    if (!fullName.trim()) {
      toast.error("Please enter your name or brand name.");
      return;
    }
    if (niches.length === 0) {
      toast.error("Select at least 1 niche so we can personalize your feed.");
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from("users")
      .update({
        full_name: fullName.trim(),
        headline: headline.trim(),
        bio: bio.trim(),
        niches,
        follower_range: followerRange,
        location: location.trim(),
        website_url: websiteUrl.trim(),
        avatar_url: avatarUrl || null,
        onboarding_completed: true,
      })
      .eq("id", profile.id);
    setSaving(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Welcome to Kollabin! Your profile is live.");
    router.push("/feed");
    router.refresh();
  };

  const stepsMeta = [
    { key: "account", label: "1. Role & Handle" },
    { key: "verify", label: "2. IG Verification" },
    { key: "profile", label: "3. Profile Setup" },
  ] as const;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Progress Bar */}
      <div className="grid grid-cols-3 gap-2">
        {stepsMeta.map((s) => {
          const active = step === s.key;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => setStep(s.key)}
              className={cn(
                "rounded-xl border px-3 py-2.5 text-xs font-bold transition-all cursor-pointer",
                active
                  ? "border-[#10B981] bg-[#0F3D2E] text-white shadow-xs"
                  : "border-gray-200 bg-white text-gray-600 hover:border-[#10B981]/50"
              )}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Step 1: Account Type & Handle */}
      {step === "account" && (
        <Card className="p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-extrabold text-[#0F3D2E]">
              Confirm your Instagram & Role
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Your profile experience adapts to whether you are a creator or a
              brand.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setAccountType("influencer")}
              className={cn(
                "flex items-start gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                accountType === "influencer"
                  ? "border-[#10B981] bg-[#D1FAE5]/40 ring-2 ring-[#10B981]/25"
                  : "border-gray-200 bg-white"
              )}
            >
              <Sparkles className="mt-0.5 h-5 w-5 text-[#10B981]" />
              <div>
                <p className="font-bold text-[#0F3D2E]">Influencer / Creator</p>
                <p className="mt-0.5 text-xs text-gray-500">
                  Showcase your portfolio, audience range & pitch brands.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setAccountType("brand")}
              className={cn(
                "flex items-start gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                accountType === "brand"
                  ? "border-[#10B981] bg-[#D1FAE5]/40 ring-2 ring-[#10B981]/25"
                  : "border-gray-200 bg-white"
              )}
            >
              <Building2 className="mt-0.5 h-5 w-5 text-[#0F3D2E]" />
              <div>
                <p className="font-bold text-[#0F3D2E]">Brand / Agency</p>
                <p className="mt-0.5 text-xs text-gray-500">
                  Post structured campaign briefs & discover vetted creators.
                </p>
              </div>
            </button>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="onboard-handle">Instagram Handle</Label>
            <div className="relative">
              <InstagramIcon className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-gray-400" />
              <Input
                id="onboard-handle"
                className="pl-10"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="yourhandle"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={handleSaveStep1}
              variant="accent"
              size="lg"
              disabled={saving}
            >
              {saving ? "Saving..." : "Next: Verify Instagram"}
            </Button>
          </div>
        </Card>
      )}

      {/* Step 2: Verification */}
      {step === "verify" && (
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-[#0F3D2E]">
                Verify @{normalizeHandle(handle)}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Verified accounts rank higher in discovery and build instant
                collab trust.
              </p>
            </div>
            {verificationStatus === "verified" ? (
              <Badge variant="emerald">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified
              </Badge>
            ) : verificationStatus === "pending" ? (
              <Badge variant="amber">Pending Review</Badge>
            ) : null}
          </div>

          {/* Method A: Bio-Code */}
          <div className="rounded-2xl border border-emerald-950/10 bg-[#F8FAF9] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#0F3D2E]">
                Method A: Bio-Code Verification (Quick MVP)
              </span>
              <Badge variant="mint">All IG Accounts</Badge>
            </div>
            <p className="text-xs leading-relaxed text-gray-600">
              Add this unique code temporarily to your Instagram bio, save your
              profile, and click <strong>Verify Bio</strong>. You can remove it
              right after verification.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex-1 rounded-xl border border-dashed border-[#10B981] bg-white px-4 py-3 font-mono text-base font-bold tracking-wider text-[#0F3D2E]">
                {bioCode}
              </div>
              <Button type="button" variant="outline" onClick={handleCopyCode}>
                <Copy className="h-4 w-4" />
                Copy
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleRegenerateCode}
                title="Generate new code"
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>

            {bioCheckNote && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                {bioCheckNote}
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              <Button
                type="button"
                variant="accent"
                onClick={handleCheckBioCode}
                disabled={checkingBio}
              >
                {checkingBio ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Checking Instagram...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    Verify My Bio Now
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={handleSubmitPending}
                disabled={checkingBio}
              >
                Mark as Pending Review
              </Button>
            </div>
          </div>

          {/* Method B: Instagram Graph API */}
          <div className="rounded-2xl border border-emerald-950/10 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#0F3D2E]">
                Method B: Instagram Graph API Login
              </span>
              <Badge variant="default">Creator / Business IG</Badge>
            </div>
            <p className="text-xs leading-relaxed text-gray-600">
              Connect your Professional Instagram account directly via Meta
              OAuth to verify instantly and auto-fill your avatar, bio, and
              follower count.
            </p>
            <Button asChild variant="default">
              <a href="/api/auth/instagram">
                <InstagramIcon className="h-4 w-4" />
                Connect with Instagram Graph API
              </a>
            </Button>
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button type="button" variant="ghost" onClick={() => setStep("account")}>
              Back
            </Button>
            <Button type="button" variant="mint" onClick={() => setStep("profile")}>
              {verificationStatus === "verified"
                ? "Continue to Profile"
                : "Skip for Now & Complete Profile"}
            </Button>
          </div>
        </Card>
      )}

      {/* Step 3: Profile Setup */}
      {step === "profile" && (
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleCompleteOnboarding} className="space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#0F3D2E]">
                Complete your{" "}
                {accountType === "brand" ? "Brand" : "Creator"} Profile
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Help partners understand your aesthetic, audience, and niche
                focus.
              </p>
            </div>

            {/* Avatar Upload */}
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={avatarUrl || undefined} alt={fullName} />
                <AvatarFallback className="text-lg">
                  {getInitials(fullName, handle)}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-1.5">
                <Label htmlFor="avatar-upload" className="cursor-pointer">
                  <span className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F3D2E] hover:border-[#10B981]">
                    {uploadingAvatar ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5 text-[#10B981]" />
                    )}
                    {uploadingAvatar ? "Uploading..." : "Upload Profile Photo"}
                  </span>
                </Label>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
                <p className="text-[11px] text-gray-400">
                  PNG, JPG up to 5MB
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="p-name">
                  {accountType === "brand" ? "Brand Name *" : "Full Name *"}
                </Label>
                <Input
                  id="p-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Follower Range *</Label>
                <Select value={followerRange} onValueChange={setFollowerRange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select follower range" />
                  </SelectTrigger>
                  <SelectContent>
                    {FOLLOWER_RANGES.map((range) => (
                      <SelectItem key={range} value={range}>
                        {range}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-headline">Professional Headline</Label>
              <Input
                id="p-headline"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder={
                  accountType === "brand"
                    ? "e.g. Clean Botanical Skincare • Partnering with Micro-Creators"
                    : "e.g. Clean Beauty & GRWM Creator • High-Converting Reels"
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="p-bio">Bio & Collaboration Focus</Label>
              <Textarea
                id="p-bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your story, audience demographics, or what kind of Instagram collaborations you love..."
              />
            </div>

            {/* Niches multi-select */}
            <div className="space-y-2">
              <Label>Select up to 4 Niches *</Label>
              <div className="flex flex-wrap gap-2">
                {NICHES.map((niche) => {
                  const selected = niches.includes(niche);
                  return (
                    <button
                      key={niche}
                      type="button"
                      onClick={() => toggleNiche(niche)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                        selected
                          ? "border-[#10B981] bg-[#D1FAE5] text-[#0F3D2E]"
                          : "border-gray-200 bg-white text-gray-600 hover:border-[#10B981]/50"
                      )}
                    >
                      {selected && <Check className="h-3 w-3 text-[#10B981]" />}
                      {niche}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="p-location">Location</Label>
                <Input
                  id="p-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Los Angeles, CA"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="p-website">
                  {accountType === "brand"
                    ? "Brand Website"
                    : "Media Kit / Portfolio Link"}
                </Label>
                <Input
                  id="p-website"
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep("verify")}
              >
                Back
              </Button>
              <Button
                type="submit"
                variant="accent"
                size="lg"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving Profile...
                  </>
                ) : (
                  "Launch My Kollabin Profile"
                )}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
