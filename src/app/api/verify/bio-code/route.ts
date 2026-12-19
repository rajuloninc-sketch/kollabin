import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateBioCode, normalizeHandle } from "@/lib/utils";

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 500 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    action?: "generate" | "check" | "submit_pending";
    handle?: string;
  };

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const handle = normalizeHandle(body.handle || profile.instagram_handle);
  if (!handle) {
    return NextResponse.json(
      { error: "Valid Instagram handle is required." },
      { status: 400 }
    );
  }

  // Generate or regenerate a bio code
  if (body.action === "generate") {
    const newCode = generateBioCode();
    const { error } = await supabase
      .from("users")
      .update({
        instagram_handle: handle,
        bio_verification_code: newCode,
        verification_method: "bio_code",
      })
      .eq("id", user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ code: newCode });
  }

  const code = profile.bio_verification_code || generateBioCode();

  // Mark as pending manual review if Instagram blocks automated scraping
  if (body.action === "submit_pending") {
    const { error } = await supabase
      .from("users")
      .update({
        instagram_handle: handle,
        verification_status: "pending",
        verification_method: "bio_code",
        bio_verification_code: code,
      })
      .eq("id", user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      status: "pending",
      message:
        "Submitted for verification review. Keep the code in your Instagram bio until approved.",
    });
  }

  // Attempt live public bio check on instagram.com/<handle>/
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    const res = await fetch(`https://www.instagram.com/${handle}/`, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; KollabinVerifier/1.0; +https://kollabin.app)",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: controller.signal,
      cache: "no-store",
    });

    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json({
        status: "blocked",
        code,
        message: `Instagram returned HTTP ${res.status}. You can submit for quick review or verify via Instagram Graph API.`,
      });
    }

    const html = await res.text();
    const codeFound = html.toUpperCase().includes(code.toUpperCase());

    if (codeFound) {
      await supabase
        .from("users")
        .update({
          instagram_handle: handle,
          verification_status: "verified",
          verification_method: "bio_code",
          verified_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      await supabase.from("notifications").insert({
        user_id: user.id,
        actor_id: user.id,
        type: "verification_success",
        entity_id: user.id,
        title: "Instagram account verified!",
        body: `@${handle} is now verified via Bio-Code.`,
        link: `/profile/${handle}`,
      });

      return NextResponse.json({
        status: "verified",
        message: `Verified! We found ${code} in @${handle}'s Instagram bio.`,
      });
    }

    // Check if Instagram returned a login wall instead of public profile metadata
    const isLoginWall =
      html.includes("accounts/login") && !html.includes(`@${handle}`);

    if (isLoginWall) {
      return NextResponse.json({
        status: "blocked",
        code,
        message:
          "Instagram requires login to view this page from our server. Submit for quick review or connect via Instagram Graph API.",
      });
    }

    return NextResponse.json({
      status: "not_found",
      code,
      message: `We couldn't find ${code} in @${handle}'s public bio yet. Make sure your bio is saved and your account is public.`,
    });
  } catch {
    return NextResponse.json({
      status: "blocked",
      code,
      message:
        "Could not reach Instagram's public profile endpoint right now. You can submit for review or use Instagram Graph API Login.",
    });
  }
}
