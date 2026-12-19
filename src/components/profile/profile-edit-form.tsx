"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { FOLLOWER_RANGES, NICHES } from "@/lib/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { cn, getInitials } from "@/lib/utils";
import type {
  PastCollabItem,
  PortfolioItem,
  ProfileLink,
  UserProfile,
} from "@/types/database";

export function ProfileEditForm({ profile }: { profile: UserProfile }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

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
  const [links, setLinks] = useState<ProfileLink[]>(profile.links || []);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(
    profile.portfolio || []
  );
  const [pastCollabs, setPastCollabs] = useState<PastCollabItem[]>(
    profile.past_collabs || []
  );

  const toggleNiche = (niche: string) => {
    setNiches((prev) =>
      prev.includes(niche)
        ? prev.filter((n) => n !== niche)
        : prev.length < 4
        ? [...prev, niche]
        : prev
    );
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
      const { error } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });
      if (error) throw error;

      const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
      setAvatarUrl(data.publicUrl);
      toast.success("Photo uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;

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
        links: links.filter((l) => l.label.trim() && l.url.trim()),
        portfolio: portfolio.filter((p) => p.title.trim()),
        past_collabs: pastCollabs.filter(
          (c) => c.partner_name.trim() && c.campaign_title.trim()
        ),
        onboarding_completed: true,
      })
      .eq("id", profile.id);
    setSaving(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Profile updated!");
    router.push(`/profile/${profile.instagram_handle}`);
    router.refresh();
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <Card className="p-6 space-y-5">
        <h2 className="text-lg font-extrabold text-[#0F3D2E]">
          Basic Information
        </h2>

        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={avatarUrl || undefined} alt={fullName} />
            <AvatarFallback>
              {getInitials(fullName, profile.instagram_handle)}
            </AvatarFallback>
          </Avatar>
          <div>
            <Label htmlFor="edit-avatar" className="cursor-pointer">
              <span className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F3D2E] hover:border-[#10B981]">
                {uploadingAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5 text-[#10B981]" />
                )}
                Change Photo
              </span>
            </Label>
            <input
              id="edit-avatar"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarUpload}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>
              {profile.account_type === "brand" ? "Brand Name" : "Full Name"}
            </Label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label>Follower Range</Label>
            <Select value={followerRange} onValueChange={setFollowerRange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FOLLOWER_RANGES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Headline</Label>
          <Input
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="Your role, focus, or value proposition"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Bio</Label>
          <Textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={4}
          />
        </div>

        <div className="space-y-2">
          <Label>Niches (up to 4)</Label>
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
                      : "border-gray-200 bg-white text-gray-600"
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
            <Label>Location</Label>
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, Country"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Primary Website / Media Kit URL</Label>
            <Input
              type="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
        </div>
      </Card>

      {/* Portfolio Items */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#0F3D2E]">
              {profile.account_type === "brand"
                ? "Featured Campaigns"
                : "Portfolio Highlights"}
            </h2>
            <p className="text-xs text-gray-500">
              Showcase top-performing Reels, case studies, or media kits.
            </p>
          </div>
          <Button
            type="button"
            variant="mint"
            size="sm"
            onClick={() =>
              setPortfolio((prev) => [
                ...prev,
                { title: "", description: "", metrics: "", url: "" },
              ])
            }
          >
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
        </div>

        {portfolio.map((item, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-2xl border border-gray-200 bg-[#F8FAF9] p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0F3D2E]">
                Item #{idx + 1}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setPortfolio((prev) => prev.filter((_, i) => i !== idx))
                }
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                placeholder="Title (e.g. Summer SPF Launch Reel)"
                value={item.title}
                onChange={(e) =>
                  setPortfolio((prev) =>
                    prev.map((p, i) =>
                      i === idx ? { ...p, title: e.target.value } : p
                    )
                  )
                }
              />
              <Input
                placeholder="Key metric (e.g. 240K views / 5.2% ER)"
                value={item.metrics || ""}
                onChange={(e) =>
                  setPortfolio((prev) =>
                    prev.map((p, i) =>
                      i === idx ? { ...p, metrics: e.target.value } : p
                    )
                  )
                }
              />
            </div>
            <Textarea
              placeholder="Brief summary of creative & results"
              value={item.description}
              onChange={(e) =>
                setPortfolio((prev) =>
                  prev.map((p, i) =>
                    i === idx ? { ...p, description: e.target.value } : p
                  )
                )
              }
              rows={2}
            />
            <Input
              placeholder="Link to post or media kit (https://...)"
              value={item.url || ""}
              onChange={(e) =>
                setPortfolio((prev) =>
                  prev.map((p, i) =>
                    i === idx ? { ...p, url: e.target.value } : p
                  )
                )
              }
            />
          </div>
        ))}
      </Card>

      {/* Past Collabs */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#0F3D2E]">
              Past Collaborations
            </h2>
            <p className="text-xs text-gray-500">
              Build social proof with brands or creators you&apos;ve partnered with.
            </p>
          </div>
          <Button
            type="button"
            variant="mint"
            size="sm"
            onClick={() =>
              setPastCollabs((prev) => [
                ...prev,
                {
                  partner_name: "",
                  partner_handle: "",
                  campaign_title: "",
                  outcome: "",
                  date: "",
                },
              ])
            }
          >
            <Plus className="h-4 w-4" />
            Add Collab
          </Button>
        </div>

        {pastCollabs.map((collab, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-2xl border border-gray-200 bg-[#F8FAF9] p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0F3D2E]">
                Collab #{idx + 1}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setPastCollabs((prev) => prev.filter((_, i) => i !== idx))
                }
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                placeholder="Partner Name"
                value={collab.partner_name}
                onChange={(e) =>
                  setPastCollabs((prev) =>
                    prev.map((c, i) =>
                      i === idx ? { ...c, partner_name: e.target.value } : c
                    )
                  )
                }
              />
              <Input
                placeholder="Partner IG @handle (optional)"
                value={collab.partner_handle || ""}
                onChange={(e) =>
                  setPastCollabs((prev) =>
                    prev.map((c, i) =>
                      i === idx ? { ...c, partner_handle: e.target.value } : c
                    )
                  )
                }
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                placeholder="Campaign Title"
                value={collab.campaign_title}
                onChange={(e) =>
                  setPastCollabs((prev) =>
                    prev.map((c, i) =>
                      i === idx ? { ...c, campaign_title: e.target.value } : c
                    )
                  )
                }
              />
              <Input
                placeholder="Outcome (e.g. 3.4x ROAS)"
                value={collab.outcome || ""}
                onChange={(e) =>
                  setPastCollabs((prev) =>
                    prev.map((c, i) =>
                      i === idx ? { ...c, outcome: e.target.value } : c
                    )
                  )
                }
              />
              <Input
                placeholder="Date (e.g. Oct 2026)"
                value={collab.date || ""}
                onChange={(e) =>
                  setPastCollabs((prev) =>
                    prev.map((c, i) =>
                      i === idx ? { ...c, date: e.target.value } : c
                    )
                  )
                }
              />
            </div>
          </div>
        ))}
      </Card>

      {/* Extra Links */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[#0F3D2E]">
            Additional Links
          </h2>
          <Button
            type="button"
            variant="mint"
            size="sm"
            onClick={() =>
              setLinks((prev) => [...prev, { label: "", url: "" }])
            }
          >
            <Plus className="h-4 w-4" />
            Add Link
          </Button>
        </div>

        {links.map((link, idx) => (
          <div key={idx} className="flex flex-wrap items-center gap-2">
            <Input
              className="flex-1 min-w-[140px]"
              placeholder="Label (e.g. Rate Card)"
              value={link.label}
              onChange={(e) =>
                setLinks((prev) =>
                  prev.map((l, i) =>
                    i === idx ? { ...l, label: e.target.value } : l
                  )
                )
              }
            />
            <Input
              className="flex-[2] min-w-[200px]"
              placeholder="https://..."
              value={link.url}
              onChange={(e) =>
                setLinks((prev) =>
                  prev.map((l, i) =>
                    i === idx ? { ...l, url: e.target.value } : l
                  )
                )
              }
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() =>
                setLinks((prev) => prev.filter((_, i) => i !== idx))
              }
            >
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          </div>
        ))}
      </Card>

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <Button type="submit" variant="accent" size="lg" disabled={saving}>
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving Changes...
            </>
          ) : (
            "Save Profile"
          )}
        </Button>
      </div>
    </form>
  );
}
