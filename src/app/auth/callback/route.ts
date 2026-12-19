import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { generateBioCode, normalizeHandle } from "@/lib/utils";

async function ensureUserProfile(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { user: null, onboardingCompleted: false };

  const { data: existingProfile } = await supabase
    .from("users")
    .select("id, onboarding_completed")
    .eq("id", user.id)
    .maybeSingle();

  if (!existingProfile) {
    const baseHandle = normalizeHandle(
      (user.user_metadata?.instagram_handle as string) ||
        user.email?.split("@")[0] ||
        `user_${user.id.slice(0, 8)}`
    );
    const accountType =
      user.user_metadata?.account_type === "brand" ? "brand" : "influencer";

    const { error } = await supabase.from("users").insert({
      id: user.id,
      email: user.email ?? null,
      phone: user.phone ?? null,
      instagram_handle: baseHandle || `user_${user.id.slice(0, 8)}`,
      full_name: (user.user_metadata?.full_name as string) || "",
      account_type: accountType,
      bio_verification_code: generateBioCode(),
    });

    // If handle collided with another profile, fall back to a unique suffix
    if (error && error.code === "23505") {
      await supabase.from("users").insert({
        id: user.id,
        email: user.email ?? null,
        phone: user.phone ?? null,
        instagram_handle: `${baseHandle.slice(0, 20)}_${user.id.slice(0, 6)}`,
        full_name: (user.user_metadata?.full_name as string) || "",
        account_type: accountType,
        bio_verification_code: generateBioCode(),
      });
    }

    return { user, onboardingCompleted: false };
  }

  return {
    user,
    onboardingCompleted: existingProfile.onboarding_completed,
  };
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const nextParam = searchParams.get("next") ?? "/onboarding";
  const safeNext = nextParam.startsWith("/") ? nextParam : "/onboarding";
  const errorDesc = searchParams.get("error_description");
  const errorCode = searchParams.get("error_code");

  if (errorDesc || errorCode) {
    // Common case: user clicked an already-used or expired confirmation link
    const targetParam =
      errorCode === "otp_expired"
        ? "notice=link_expired_or_used"
        : `error=${encodeURIComponent(errorDesc || "Authentication failed")}`;
    return NextResponse.redirect(`${origin}/login?${targetParam}`);
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/login?error=supabase_not_configured`);
  }

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (!error) {
      if (type === "recovery") {
        return NextResponse.redirect(`${origin}/auth/reset-password`);
      }
      const { onboardingCompleted } = await ensureUserProfile(supabase);
      if (onboardingCompleted && safeNext === "/onboarding") {
        return NextResponse.redirect(`${origin}/feed`);
      }
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
    return NextResponse.redirect(`${origin}/login?notice=link_expired_or_used`);
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { onboardingCompleted } = await ensureUserProfile(supabase);
      if (onboardingCompleted && safeNext === "/onboarding") {
        return NextResponse.redirect(`${origin}/feed`);
      }
      return NextResponse.redirect(`${origin}${safeNext}`);
    }

    // If user already has an active session in this browser, send them through
    const {
      data: { user: existingUser },
    } = await supabase.auth.getUser();
    if (existingUser) {
      const { onboardingCompleted } = await ensureUserProfile(supabase);
      return NextResponse.redirect(
        `${origin}${onboardingCompleted ? "/feed" : "/onboarding"}`
      );
    }

    // PKCE code_verifier missing (e.g. email opened in a different browser/tab)
    return NextResponse.redirect(`${origin}/login?notice=confirm_login`);
  }

  return NextResponse.redirect(`${origin}/login?notice=confirm_login`);
}
