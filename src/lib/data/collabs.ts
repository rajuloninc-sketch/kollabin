import { createClient } from "@/lib/supabase/server";
import { getBlockedUserIds } from "@/lib/data/network";
import type { CollabPostWithDetails, NicheQuestion } from "@/types/database";

export async function getNicheQuestions(niche: string): Promise<NicheQuestion[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("niche_questions")
    .select("*")
    .eq("niche", niche)
    .order("question_order", { ascending: true });

  return (data as NicheQuestion[] | null) ?? [];
}

export interface CollabFeedFilters {
  niche?: string;
  accountType?: string;
  followerRange?: string;
  location?: string;
  status?: string;
  search?: string;
  authorId?: string;
  limit?: number;
}

export async function getCollabPosts(
  filters: CollabFeedFilters = {}
): Promise<CollabPostWithDetails[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  let query = supabase
    .from("collab_posts")
    .select(
      `
      *,
      author:users!collab_posts_author_id_fkey(*),
      answers:collab_answers(*)
    `
    )
    .order("created_at", { ascending: false })
    .limit(filters.limit ?? 30);

  if (filters.niche && filters.niche !== "all") {
    query = query.eq("niche", filters.niche);
  }

  if (filters.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  if (filters.authorId) {
    query = query.eq("author_id", filters.authorId);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const blockedIds = user
    ? await getBlockedUserIds(user.id)
    : new Set<string>();

  const { data } = await query;
  if (!data) return [];

  let posts = (data as unknown as CollabPostWithDetails[]).filter(
    (p) => !blockedIds.has(p.author_id)
  );

  // Sort nested answers by question_order
  posts = posts.map((post) => ({
    ...post,
    answers: [...(post.answers || [])].sort(
      (a, b) => a.question_order - b.question_order
    ),
  }));

  // Client-safe relational filtering on author fields & search
  if (filters.accountType && filters.accountType !== "all") {
    posts = posts.filter((p) => p.author?.account_type === filters.accountType);
  }

  if (filters.followerRange && filters.followerRange !== "all") {
    posts = posts.filter(
      (p) => p.author?.follower_range === filters.followerRange
    );
  }

  if (filters.location && filters.location.trim()) {
    const loc = filters.location.trim().toLowerCase();
    posts = posts.filter((p) =>
      p.author?.location?.toLowerCase().includes(loc)
    );
  }

  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim().toLowerCase().replace(/^@/, "");
    posts = posts.filter((p) => {
      const haystacks = [
        p.title,
        p.description,
        p.deliverables,
        p.niche,
        p.author?.instagram_handle,
        p.author?.full_name,
        p.author?.location,
      ];
      return haystacks.some((h) => h?.toLowerCase().includes(q));
    });
  }

  return posts;
}

export async function getCollabPostById(
  id: string
): Promise<CollabPostWithDetails | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("collab_posts")
    .select(
      `
      *,
      author:users!collab_posts_author_id_fkey(*),
      answers:collab_answers(*)
    `
    )
    .eq("id", id)
    .maybeSingle();

  if (!data) return null;

  const post = data as unknown as CollabPostWithDetails;
  post.answers = [...(post.answers || [])].sort(
    (a, b) => a.question_order - b.question_order
  );

  return post;
}
