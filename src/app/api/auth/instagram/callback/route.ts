import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isInstagramOAuthConfigured } from "@/lib/supabase/config";
import { normalizeHandle } from "@/lib/utils";

function mapFollowerRange(count?: number): string {
  if (!count || count < 1000) return "Under 1K";
  if (count < 10000) return "1K-10K";
  if (count < 50000) return "10K-50K";
  if (count < 100000) return "50K-100K";
  if (count < 500000) return "100K-500K";
  if (count < 1000000) return "500K-1M";
  return "1M+";
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const errorParam = searchParams.get("error");

  if (errorParam || !code) {
    return NextResponse.redirect(
      `${origin}/onboarding?step=verify&ig_error=instagram_auth_denied`
    );
  }

  if (!isInstagramOAuthConfigured()) {
    return NextResponse.redirect(
      `${origin}/onboarding?step=verify&ig_error=instagram_oauth_not_configured`
    );
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/login`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(`${origin}/login`);
  }

  try {
    // Exchange short-lived token with Instagram Graph API
    const formData = new URLSearchParams({
      client_id: process.env.INSTAGRAM_CLIENT_ID!,
      client_secret: process.env.INSTAGRAM_CLIENT_SECRET!,
      grant_type: "authorization_code",
      redirect_uri: process.env.INSTAGRAM_REDIRECT_URI!,
      code,
    });

    const tokenRes = await fetch("https://api.instagram.com/oauth/access_token", {
      method: "POST",
      body: formData,
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(
        `${origin}/onboarding?step=verify&ig_error=token_exchange_failed`
      );
    }

    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      user_id?: string | number;
    };

    if (!tokenData.access_token) {
      return NextResponse.redirect(
        `${origin}/onboarding?step=verify&ig_error=missing_access_token`
      );
    }

    // Fetch Professional Account fields via Instagram Graph API
    const profileRes = await fetch(
      `https://graph.instagram.com/v21.0/me?fields=user_id,username,name,account_type,profile_picture_url,followers_count,biography&access_token=${encodeURIComponent(
        tokenData.access_token
      )}`
    );

    if (!profileRes.ok) {
      return NextResponse.redirect(
        `${origin}/onboarding?step=verify&ig_error=profile_fetch_failed`
      );
    }

    const igProfile = (await profileRes.json()) as {
      user_id?: string;
      username?: string;
      name?: string;
      profile_picture_url?: string;
      followers_count?: number;
      biography?: string;
    };

    const normalizedHandle = igProfile.username
      ? normalizeHandle(igProfile.username)
      : undefined;

    await supabase
      .from("users")
      .update({
        ...(normalizedHandle ? { instagram_handle: normalizedHandle } : {}),
        ...(igProfile.name ? { full_name: igProfile.name } : {}),
        ...(igProfile.biography ? { bio: igProfile.biography } : {}),
        ...(igProfile.profile_picture_url
          ? { avatar_url: igProfile.profile_picture_url }
          : {}),
        ...(typeof igProfile.followers_count === "number"
          ? {
              follower_count: igProfile.followers_count,
              follower_range: mapFollowerRange(igProfile.followers_count),
            }
          : {}),
        instagram_ig_id: igProfile.user_id || String(tokenData.user_id || ""),
        verification_status: "verified",
        verification_method: "instagram_graph",
        verified_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    await supabase.from("notifications").insert({
      user_id: user.id,
      actor_id: user.id,
      type: "verification_success",
      entity_id: user.id,
      title: "Verified via Instagram Graph API",
      body: `Your professional Instagram account${
        normalizedHandle ? ` @${normalizedHandle}` : ""
      } is verified and synced.`,
      link: normalizedHandle ? `/profile/${normalizedHandle}` : "/onboarding",
    });

    return NextResponse.redirect(`${origin}/onboarding?step=profile&ig_verified=1`);
  } catch {
    return NextResponse.redirect(
      `${origin}/onboarding?step=verify&ig_error=instagram_callback_error`
    );
  }
}
