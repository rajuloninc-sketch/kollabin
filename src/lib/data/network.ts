import { createClient } from "@/lib/supabase/server";
import type { Connection, ConnectionWithUsers, UserProfile } from "@/types/database";

export async function getBlockedUserIds(userId: string): Promise<Set<string>> {
  const supabase = await createClient();
  if (!supabase) return new Set();

  const { data } = await supabase
    .from("blocked_users")
    .select("blocker_id, blocked_id")
    .or(`blocker_id.eq.${userId},blocked_id.eq.${userId}`);

  const ids = new Set<string>();
  for (const row of data ?? []) {
    if (row.blocker_id !== userId) ids.add(row.blocker_id);
    if (row.blocked_id !== userId) ids.add(row.blocked_id);
  }
  return ids;
}

export async function getConnectionBetweenUsers(
  userA: string,
  userB: string
): Promise<Connection | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("connections")
    .select("*")
    .or(
      `and(requester_id.eq.${userA},recipient_id.eq.${userB}),and(requester_id.eq.${userB},recipient_id.eq.${userA})`
    )
    .maybeSingle();

  return (data as Connection | null) ?? null;
}

export async function getUserConnections(
  userId: string
): Promise<ConnectionWithUsers[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("connections")
    .select(
      `
      *,
      requester:users!connections_requester_id_fkey(*),
      recipient:users!connections_recipient_id_fkey(*),
      post:collab_posts(id, title, niche)
    `
    )
    .or(`requester_id.eq.${userId},recipient_id.eq.${userId}`)
    .order("updated_at", { ascending: false });

  return (data as unknown as ConnectionWithUsers[] | null) ?? [];
}

export async function getDiscoverProfiles(filters: {
  niche?: string;
  accountType?: string;
  followerRange?: string;
  location?: string;
  search?: string;
  excludeUserId?: string;
}): Promise<UserProfile[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  let query = supabase
    .from("users")
    .select("*")
    .eq("onboarding_completed", true)
    .order("verification_status", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(40);

  if (filters.excludeUserId) {
    query = query.neq("id", filters.excludeUserId);
  }

  if (filters.accountType && filters.accountType !== "all") {
    query = query.eq("account_type", filters.accountType);
  }

  if (filters.followerRange && filters.followerRange !== "all") {
    query = query.eq("follower_range", filters.followerRange);
  }

  if (filters.niche && filters.niche !== "all") {
    query = query.contains("niches", [filters.niche]);
  }

  const [res, blockedIds] = await Promise.all([
    query,
    filters.excludeUserId
      ? getBlockedUserIds(filters.excludeUserId)
      : Promise.resolve(new Set<string>()),
  ]);
  if (!res.data) return [];

  let users = (res.data as UserProfile[]).filter((u) => !blockedIds.has(u.id));

  if (filters.location && filters.location.trim()) {
    const loc = filters.location.trim().toLowerCase();
    users = users.filter((u) => u.location?.toLowerCase().includes(loc));
  }

  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim().toLowerCase().replace(/^@/, "");
    users = users.filter((u) =>
      [u.instagram_handle, u.full_name, u.headline, u.bio, ...(u.niches || [])].some(
        (v) => v?.toLowerCase().includes(q)
      )
    );
  }

  return users;
}
