import { createClient } from "@/lib/supabase/server";
import type { UserProfile } from "@/types/database";

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return (data as UserProfile | null) ?? null;
}

export async function getNavbarCounts(userId: string) {
  const supabase = await createClient();
  if (!supabase) return { unreadNotifications: 0, unreadMessages: 0 };

  const [notifRes, msgRes] = await Promise.all([
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("is_read", false),
    supabase
      .from("messages")
      .select("id", { count: "exact", head: true })
      .eq("receiver_id", userId)
      .is("read_at", null),
  ]);

  return {
    unreadNotifications: notifRes.count ?? 0,
    unreadMessages: msgRes.count ?? 0,
  };
}

export async function getProfileByHandle(handle: string): Promise<UserProfile | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const clean = handle.trim().replace(/^@+/, "").toLowerCase();
  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("instagram_handle", clean)
    .maybeSingle();

  return (data as UserProfile | null) ?? null;
}
