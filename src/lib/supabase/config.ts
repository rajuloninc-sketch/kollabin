export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  if (url.includes("your-project-ref") || key.includes("your-supabase-anon-key")) {
    return false;
  }
  return url.startsWith("https://") || url.startsWith("http://");
}

export function isInstagramOAuthConfigured(): boolean {
  return Boolean(
    process.env.INSTAGRAM_CLIENT_ID &&
      process.env.INSTAGRAM_CLIENT_SECRET &&
      process.env.INSTAGRAM_REDIRECT_URI
  );
}
