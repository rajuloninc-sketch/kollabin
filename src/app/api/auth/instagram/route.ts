import { NextResponse } from "next/server";
import { isInstagramOAuthConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { origin } = new URL(request.url);
  const supabase = await createClient();

  if (!supabase) {
    return NextResponse.redirect(`${origin}/onboarding?ig_error=supabase_not_configured`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(`${origin}/login`);
  }

  if (!isInstagramOAuthConfigured()) {
    return NextResponse.redirect(
      `${origin}/onboarding?step=verify&ig_error=instagram_oauth_not_configured`
    );
  }

  const params = new URLSearchParams({
    client_id: process.env.INSTAGRAM_CLIENT_ID!,
    redirect_uri: process.env.INSTAGRAM_REDIRECT_URI!,
    response_type: "code",
    scope: "instagram_business_basic",
    state: user.id,
  });

  return NextResponse.redirect(
    `https://www.instagram.com/oauth/authorize?${params.toString()}`
  );
}
