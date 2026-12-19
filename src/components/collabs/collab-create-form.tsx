"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import {
  BUDGET_RANGES,
  NICHES,
  TIMELINE_OPTIONS,
} from "@/lib/constants";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import type { NicheQuestion, UserProfile } from "@/types/database";

export function CollabCreateForm({ profile }: { profile: UserProfile }) {
  const router = useRouter();
  const [niche, setNiche] = useState<string>(profile.niches?.[0] || "");
  const [questions, setQuestions] = useState<NicheQuestion[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deliverables, setDeliverables] = useState("");
  const [budgetRange, setBudgetRange] = useState("");
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[1]);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!niche) {
      setQuestions([]);
      return;
    }

    let cancelled = false;
    const loadQuestions = async () => {
      setLoadingQuestions(true);
      try {
        const res = await fetch(
          `/api/niche-questions?niche=${encodeURIComponent(niche)}`
        );
        const data = (await res.json()) as { questions?: NicheQuestion[] };
        if (!cancelled) {
          setQuestions(data.questions ?? []);
          setAnswers({});
        }
      } catch {
        if (!cancelled) {
          toast.error("Failed to load niche questions.");
        }
      } finally {
        if (!cancelled) {
          setLoadingQuestions(false);
        }
      }
    };

    loadQuestions();
    return () => {
      cancelled = true;
    };
  }, [niche]);

  const answeredCount = questions.filter(
    (q) => (answers[q.id] || "").trim().length >= 2
  ).length;

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const supabase = createClient();
    if (!supabase) return;

    setUploadingMedia(true);
    try {
      const uploaded: string[] = [];
      for (const file of files.slice(0, 4 - mediaUrls.length)) {
        const ext = file.name.split(".").pop() || "jpg";
        const filePath = `${profile.id}/collab-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 7)}.${ext}`;
        const { error } = await supabase.storage
          .from("collab-media")
          .upload(filePath, file);
        if (error) throw error;
        const { data } = supabase.storage
          .from("collab-media")
          .getPublicUrl(filePath);
        uploaded.push(data.publicUrl);
      }
      setMediaUrls((prev) => [...prev, ...uploaded]);
      toast.success("Media attached!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;

    if (!niche) {
      toast.error("Please select a niche first.");
      return;
    }
    if (questions.length !== 5) {
      toast.error(
        "5 niche questions must be loaded from Supabase (run supabase/seed.sql if empty)."
      );
      return;
    }

    const unanswered = questions.filter(
      (q) => (answers[q.id] || "").trim().length < 2
    );
    if (unanswered.length > 0) {
      toast.error("Please answer all 5 niche-fit questions before publishing.");
      return;
    }

    setSubmitting(true);
    try {
      const { data: post, error: postError } = await supabase
        .from("collab_posts")
        .insert({
          author_id: profile.id,
          niche,
          title: title.trim(),
          description: description.trim(),
          deliverables: deliverables.trim(),
          budget_range: budgetRange || null,
          timeline,
          media_urls: mediaUrls,
          status: "open",
        })
        .select("id")
        .single();

      if (postError) throw postError;

      const answerRows = questions.map((q) => ({
        post_id: post.id,
        question_id: q.id,
        question_order: q.question_order,
        question_text: q.question_text,
        answer_text: answers[q.id].trim(),
      }));

      const { error: ansError } = await supabase
        .from("collab_answers")
        .insert(answerRows);

      if (ansError) throw ansError;

      toast.success("Your Looking-to-Collab post is live!");
      router.push(`/collabs/${post.id}`);
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not publish collab post."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Core Brief Details */}
      <Card className="p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-[#0F3D2E]">
              1. Collaboration Brief
            </h2>
            <p className="text-xs text-gray-500">
              Define what you are looking for and key campaign logistics.
            </p>
          </div>
          <Badge variant="mint" className="capitalize">
            Posting as {profile.account_type}
          </Badge>
        </div>

        <div className="space-y-1.5">
          <Label>Collaboration Niche *</Label>
          <Select value={niche} onValueChange={setNiche}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a niche to load 5 fit questions..." />
            </SelectTrigger>
            <SelectContent>
              {NICHES.map((n) => (
                <SelectItem key={n} value={n}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="collab-title">Collab Headline *</Label>
          <Input
            id="collab-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            minLength={5}
            placeholder={
              profile.account_type === "brand"
                ? "e.g. Seeking 5 Clean Beauty Creators for Summer SPF Reel Launch"
                : "e.g. Looking to Partner with Minimalist Home & Desk Brands for Q2 Reels"
            }
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="collab-desc">Campaign / Collab Description *</Label>
          <Textarea
            id="collab-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            minLength={10}
            rows={4}
            placeholder="Describe the concept, ideal partner profile, and why this collaboration will resonate with Instagram audiences..."
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="collab-deliv">Expected Deliverables *</Label>
          <Input
            id="collab-deliv"
            value={deliverables}
            onChange={(e) => setDeliverables(e.target.value)}
            minLength={3}
            placeholder="e.g. 1 IG Reel (30-45s) + 3 Story frames with link sticker"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Budget Range (Optional)</Label>
            <Select value={budgetRange} onValueChange={setBudgetRange}>
              <SelectTrigger>
                <SelectValue placeholder="Select budget or compensation" />
              </SelectTrigger>
              <SelectContent>
                {BUDGET_RANGES.map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Timeline *</Label>
            <Select value={timeline} onValueChange={setTimeline}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIMELINE_OPTIONS.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Media Attachments */}
        <div className="space-y-2">
          <Label>Moodboard / Reference Media (Optional, max 4)</Label>
          <div className="flex flex-wrap items-center gap-3">
            {mediaUrls.map((url, idx) => (
              <div
                key={url}
                className="relative h-20 w-20 overflow-hidden rounded-xl border border-gray-200"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Attachment ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setMediaUrls((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white hover:bg-black cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}

            {mediaUrls.length < 4 && (
              <label className="flex h-20 w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#10B981]/60 bg-[#ECFDF5]/40 text-xs font-semibold text-[#0F3D2E] hover:bg-[#D1FAE5]/40">
                {uploadingMedia ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#10B981]" />
                ) : (
                  <ImagePlus className="h-4 w-4 text-[#10B981]" />
                )}
                <span>{uploadingMedia ? "Uploading" : "Add Image"}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleMediaUpload}
                />
              </label>
            )}
          </div>
        </div>
      </Card>

      {/* Dynamic 5 Niche Questions */}
      <Card className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F3D2E]">
              <Sparkles className="h-5 w-5 text-[#10B981]" />
              2. Mandatory 5 Niche-Fit Questions
            </h2>
            <p className="text-xs text-gray-500">
              All 5 answers help partners evaluate collaboration fit instantly.
            </p>
          </div>
          {questions.length > 0 && (
            <Badge
              variant={answeredCount === 5 ? "emerald" : "amber"}
              className="gap-1"
            >
              {answeredCount === 5 ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : null}
              {answeredCount} / 5 Answered
            </Badge>
          )}
        </div>

        {!niche ? (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-[#F8FAF9] p-6 text-center text-sm text-gray-500">
            Select a <strong>Collaboration Niche</strong> above to load your 5
            tailored fit questions.
          </div>
        ) : loadingQuestions ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : questions.length === 0 ? (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">No questions found for &ldquo;{niche}&rdquo;</p>
              <p className="mt-0.5">
                Make sure you ran <code>supabase/seed.sql</code> in your Supabase
                SQL Editor to populate the <code>niche_questions</code> table.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {questions.map((q) => (
              <div
                key={q.id}
                className="space-y-2 rounded-2xl border border-emerald-950/[0.06] bg-[#F8FAF9] p-4"
              >
                <Label htmlFor={`q-${q.id}`} className="block leading-snug">
                  <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#0F3D2E] text-[11px] font-bold text-white">
                    {q.question_order}
                  </span>
                  {q.question_text} <span className="text-[#10B981]">*</span>
                </Label>
                {q.helper_text && (
                  <p className="text-xs text-gray-500">{q.helper_text}</p>
                )}
                <Textarea
                  id={`q-${q.id}`}
                  value={answers[q.id] || ""}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                  placeholder={q.placeholder}
                  rows={2}
                  required
                />
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant="accent"
          size="lg"
          disabled={submitting || answeredCount < 5}
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Publishing Collab...
            </>
          ) : (
            "Publish Looking-to-Collab Post"
          )}
        </Button>
      </div>
    </form>
  );
}
