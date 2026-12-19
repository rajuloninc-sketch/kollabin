-- ============================================================================
-- Kollabin Database Schema (Supabase / PostgreSQL)
-- Tables: users, niche_questions, collab_posts, collab_answers,
--         connections, messages, notifications
-- Includes: Indexes, RLS Policies, Triggers, Storage Buckets, Realtime
-- ============================================================================

-- Extensions
CREATE SCHEMA IF NOT EXISTS extensions;
CREATE SCHEMA IF NOT EXISTS private;
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm" WITH SCHEMA extensions;

-- ----------------------------------------------------------------------------
-- Helper Function: auto-update updated_at
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. USERS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  phone TEXT UNIQUE,
  instagram_handle TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  account_type TEXT NOT NULL DEFAULT 'influencer'
    CHECK (account_type IN ('influencer', 'brand')),
  avatar_url TEXT,
  cover_url TEXT,
  headline TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  niches TEXT[] NOT NULL DEFAULT '{}',
  follower_range TEXT NOT NULL DEFAULT '1K-10K'
    CHECK (follower_range IN ('Under 1K', '1K-10K', '10K-50K', '50K-100K', '100K-500K', '500K-1M', '1M+')),
  follower_count INTEGER,
  location TEXT NOT NULL DEFAULT '',
  website_url TEXT NOT NULL DEFAULT '',
  links JSONB NOT NULL DEFAULT '[]'::jsonb,
  portfolio JSONB NOT NULL DEFAULT '[]'::jsonb,
  past_collabs JSONB NOT NULL DEFAULT '[]'::jsonb,
  verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified', 'pending', 'verified')),
  verification_method TEXT
    CHECK (verification_method IN ('bio_code', 'instagram_graph')),
  bio_verification_code TEXT,
  instagram_ig_id TEXT,
  verified_at TIMESTAMPTZ,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT valid_instagram_handle CHECK (instagram_handle ~ '^[a-z0-9._]{1,30}$')
);

CREATE INDEX IF NOT EXISTS idx_users_handle ON public.users (instagram_handle);
CREATE INDEX IF NOT EXISTS idx_users_account_type ON public.users (account_type);
CREATE INDEX IF NOT EXISTS idx_users_niches ON public.users USING GIN (niches);
CREATE INDEX IF NOT EXISTS idx_users_follower_range ON public.users (follower_range);
CREATE INDEX IF NOT EXISTS idx_users_location_trgm ON public.users USING GIN (location extensions.gin_trgm_ops);

DROP TRIGGER IF EXISTS trg_users_updated_at ON public.users;
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 2. NICHE QUESTIONS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.niche_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  niche TEXT NOT NULL,
  question_order SMALLINT NOT NULL CHECK (question_order BETWEEN 1 AND 5),
  question_text TEXT NOT NULL,
  placeholder TEXT NOT NULL DEFAULT '',
  helper_text TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (niche, question_order)
);

CREATE INDEX IF NOT EXISTS idx_niche_questions_niche ON public.niche_questions (niche, question_order);

-- ----------------------------------------------------------------------------
-- 3. COLLAB POSTS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.collab_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  niche TEXT NOT NULL,
  title TEXT NOT NULL CHECK (char_length(trim(title)) >= 5),
  description TEXT NOT NULL CHECK (char_length(trim(description)) >= 10),
  deliverables TEXT NOT NULL CHECK (char_length(trim(deliverables)) >= 3),
  budget_range TEXT,
  timeline TEXT NOT NULL,
  media_urls TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  interest_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_collab_posts_author ON public.collab_posts (author_id);
CREATE INDEX IF NOT EXISTS idx_collab_posts_niche ON public.collab_posts (niche);
CREATE INDEX IF NOT EXISTS idx_collab_posts_status_created ON public.collab_posts (status, created_at DESC);

DROP TRIGGER IF EXISTS trg_collab_posts_updated_at ON public.collab_posts;
CREATE TRIGGER trg_collab_posts_updated_at
  BEFORE UPDATE ON public.collab_posts
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 4. COLLAB ANSWERS TABLE (5 answers per post)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.collab_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.collab_posts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.niche_questions(id) ON DELETE RESTRICT,
  question_order SMALLINT NOT NULL CHECK (question_order BETWEEN 1 AND 5),
  question_text TEXT NOT NULL,
  answer_text TEXT NOT NULL CHECK (char_length(trim(answer_text)) >= 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (post_id, question_id),
  UNIQUE (post_id, question_order)
);

CREATE INDEX IF NOT EXISTS idx_collab_answers_post ON public.collab_answers (post_id, question_order);
CREATE INDEX IF NOT EXISTS idx_collab_answers_question_id ON public.collab_answers (question_id);

-- ----------------------------------------------------------------------------
-- 5. CONNECTIONS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  post_id UUID REFERENCES public.collab_posts(id) ON DELETE SET NULL,
  request_type TEXT NOT NULL DEFAULT 'connect' CHECK (request_type IN ('connect', 'interest')),
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT no_self_connection CHECK (requester_id <> recipient_id)
);

-- Enforce a single canonical relationship row between any two users
CREATE UNIQUE INDEX IF NOT EXISTS idx_connections_unique_pair
  ON public.connections (LEAST(requester_id, recipient_id), GREATEST(requester_id, recipient_id));

CREATE INDEX IF NOT EXISTS idx_connections_requester ON public.connections (requester_id, status);
CREATE INDEX IF NOT EXISTS idx_connections_recipient ON public.connections (recipient_id, status);
CREATE INDEX IF NOT EXISTS idx_connections_post_id ON public.connections (post_id);

DROP TRIGGER IF EXISTS trg_connections_updated_at ON public.connections;
CREATE TRIGGER trg_connections_updated_at
  BEFORE UPDATE ON public.connections
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 6. MESSAGES TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id UUID NOT NULL REFERENCES public.connections(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(trim(content)) > 0),
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT no_self_message CHECK (sender_id <> receiver_id)
);

CREATE INDEX IF NOT EXISTS idx_messages_connection_created ON public.messages (connection_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON public.messages (sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver_unread ON public.messages (receiver_id) WHERE read_at IS NULL;

-- ----------------------------------------------------------------------------
-- 7. NOTIFICATIONS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN (
    'connection_request',
    'connection_accepted',
    'post_interest',
    'new_message',
    'verification_success'
  )),
  entity_id UUID,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  link TEXT NOT NULL DEFAULT '',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_created ON public.notifications (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_actor_id ON public.notifications (actor_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications (user_id) WHERE is_read = FALSE;

-- ============================================================================
-- TRIGGERS FOR AUTOMATIC NOTIFICATIONS & COUNTERS
-- ============================================================================

-- Trigger: on new connection / interest request
CREATE OR REPLACE FUNCTION private.notify_on_connection_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  actor_name TEXT;
  actor_handle TEXT;
  post_title TEXT;
BEGIN
  SELECT COALESCE(NULLIF(full_name, ''), '@' || instagram_handle), instagram_handle
    INTO actor_name, actor_handle
    FROM public.users
   WHERE id = NEW.requester_id;

  IF NEW.post_id IS NOT NULL THEN
    UPDATE public.collab_posts
       SET interest_count = interest_count + 1
     WHERE id = NEW.post_id;

    SELECT title INTO post_title FROM public.collab_posts WHERE id = NEW.post_id;
  END IF;

  INSERT INTO public.notifications (user_id, actor_id, type, entity_id, title, body, link)
  VALUES (
    NEW.recipient_id,
    NEW.requester_id,
    CASE WHEN NEW.request_type = 'interest' THEN 'post_interest' ELSE 'connection_request' END,
    COALESCE(NEW.post_id, NEW.id),
    CASE
      WHEN NEW.request_type = 'interest' THEN actor_name || ' is interested in your collab'
      ELSE actor_name || ' sent you a connection request'
    END,
    CASE
      WHEN post_title IS NOT NULL THEN 'Collab: ' || post_title
      WHEN NEW.note <> '' THEN NEW.note
      ELSE '@' || actor_handle || ' wants to connect on Kollabin'
    END,
    '/network'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_connection_insert ON public.connections;
CREATE TRIGGER trg_notify_connection_insert
  AFTER INSERT ON public.connections
  FOR EACH ROW
  EXECUTE FUNCTION private.notify_on_connection_insert();

-- Trigger: on connection accepted
CREATE OR REPLACE FUNCTION private.notify_on_connection_accepted()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  accepter_name TEXT;
BEGIN
  IF OLD.status IS DISTINCT FROM 'accepted' AND NEW.status = 'accepted' THEN
    SELECT COALESCE(NULLIF(full_name, ''), '@' || instagram_handle)
      INTO accepter_name
      FROM public.users
     WHERE id = NEW.recipient_id;

    INSERT INTO public.notifications (user_id, actor_id, type, entity_id, title, body, link)
    VALUES (
      NEW.requester_id,
      NEW.recipient_id,
      'connection_accepted',
      NEW.id,
      accepter_name || ' accepted your connection',
      'You can now send direct messages and plan your collaboration.',
      '/messages/' || NEW.id
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_connection_accepted ON public.connections;
CREATE TRIGGER trg_notify_connection_accepted
  AFTER UPDATE ON public.connections
  FOR EACH ROW
  EXECUTE FUNCTION private.notify_on_connection_accepted();

-- Trigger: on new message
CREATE OR REPLACE FUNCTION private.notify_on_new_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  sender_name TEXT;
BEGIN
  SELECT COALESCE(NULLIF(full_name, ''), '@' || instagram_handle)
    INTO sender_name
    FROM public.users
   WHERE id = NEW.sender_id;

  INSERT INTO public.notifications (user_id, actor_id, type, entity_id, title, body, link)
  VALUES (
    NEW.receiver_id,
    NEW.sender_id,
    'new_message',
    NEW.connection_id,
    'New message from ' || sender_name,
    LEFT(NEW.content, 120),
    '/messages/' || NEW.connection_id
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_new_message ON public.messages;
CREATE TRIGGER trg_notify_new_message
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION private.notify_on_new_message();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.niche_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collab_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collab_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- USERS
CREATE POLICY "Users profiles are viewable by everyone"
  ON public.users FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- NICHE QUESTIONS
CREATE POLICY "Niche questions are readable by everyone"
  ON public.niche_questions FOR SELECT
  USING (true);

-- COLLAB POSTS
CREATE POLICY "Collab posts are viewable by everyone"
  ON public.collab_posts FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create collab posts"
  ON public.collab_posts FOR INSERT
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update their own collab posts"
  ON public.collab_posts FOR UPDATE
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can delete their own collab posts"
  ON public.collab_posts FOR DELETE
  USING (auth.uid() = author_id);

-- COLLAB ANSWERS
CREATE POLICY "Collab answers are viewable by everyone"
  ON public.collab_answers FOR SELECT
  USING (true);

CREATE POLICY "Post authors can insert collab answers"
  ON public.collab_answers FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.collab_posts p
       WHERE p.id = post_id AND p.author_id = auth.uid()
    )
  );

CREATE POLICY "Post authors can update collab answers"
  ON public.collab_answers FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.collab_posts p
       WHERE p.id = post_id AND p.author_id = auth.uid()
    )
  );

-- CONNECTIONS
CREATE POLICY "Users can view their own connections"
  ON public.connections FOR SELECT
  USING (auth.uid() = requester_id OR auth.uid() = recipient_id);

CREATE POLICY "Users can create connection or interest requests"
  ON public.connections FOR INSERT
  WITH CHECK (auth.uid() = requester_id AND requester_id <> recipient_id);

CREATE POLICY "Participants can update connection status"
  ON public.connections FOR UPDATE
  USING (auth.uid() = recipient_id OR auth.uid() = requester_id)
  WITH CHECK (auth.uid() = recipient_id OR auth.uid() = requester_id);

CREATE POLICY "Participants can delete connections"
  ON public.connections FOR DELETE
  USING (auth.uid() = requester_id OR auth.uid() = recipient_id);

-- MESSAGES
CREATE POLICY "Connection participants can read messages"
  ON public.messages FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Accepted connection participants can send messages"
  ON public.messages FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM public.connections c
       WHERE c.id = connection_id
         AND c.status = 'accepted'
         AND (
           (c.requester_id = auth.uid() AND c.recipient_id = receiver_id) OR
           (c.recipient_id = auth.uid() AND c.requester_id = receiver_id)
         )
    )
  );

CREATE POLICY "Receivers can mark messages as read"
  ON public.messages FOR UPDATE
  USING (auth.uid() = receiver_id)
  WITH CHECK (auth.uid() = receiver_id);

-- NOTIFICATIONS
CREATE POLICY "Users can read their own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Authenticated users can insert notifications for actors"
  ON public.notifications FOR INSERT
  WITH CHECK (auth.uid() = actor_id OR auth.uid() = user_id);

-- ============================================================================
-- STORAGE BUCKETS & POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('collab-media', 'collab-media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read access for avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Authenticated users upload own avatar"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

CREATE POLICY "Authenticated users update own avatar"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

CREATE POLICY "Public read access for collab media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'collab-media');

CREATE POLICY "Authenticated users upload own collab media"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'collab-media'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

CREATE POLICY "Authenticated users update own collab media"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'collab-media'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'collab-media'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- ============================================================================
-- REALTIME PUBLICATION
-- ============================================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
     WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
     WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'notifications'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
     WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'connections'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.connections;
  END IF;
END $$;


-- ============================================================================
-- PLAY STORE SAFETY: BLOCKED USERS, REPORTS & SELF-SERVICE ACCOUNT DELETION
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.blocked_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (blocker_id, blocked_id),
  CONSTRAINT no_self_block CHECK (blocker_id <> blocked_id)
);

CREATE INDEX IF NOT EXISTS idx_blocked_users_blocker ON public.blocked_users (blocker_id);
CREATE INDEX IF NOT EXISTS idx_blocked_users_blocked ON public.blocked_users (blocked_id);

ALTER TABLE public.blocked_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view blocks involving them"
  ON public.blocked_users FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = blocker_id OR (select auth.uid()) = blocked_id);

CREATE POLICY "Users can block other users"
  ON public.blocked_users FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = blocker_id AND blocker_id <> blocked_id);

CREATE POLICY "Users can unblock users they blocked"
  ON public.blocked_users FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = blocker_id);

CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  reported_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  post_id UUID REFERENCES public.collab_posts(id) ON DELETE SET NULL,
  reason TEXT NOT NULL CHECK (char_length(trim(reason)) >= 3),
  details TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_reporter ON public.reports (reporter_id);
CREATE INDEX IF NOT EXISTS idx_reports_reported_user ON public.reports (reported_user_id);
CREATE INDEX IF NOT EXISTS idx_reports_post ON public.reports (post_id);

ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own submitted reports"
  ON public.reports FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = reporter_id);

CREATE POLICY "Users can submit reports"
  ON public.reports FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = reporter_id AND reporter_id <> reported_user_id);

CREATE OR REPLACE FUNCTION public.delete_own_account()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_uid UUID := (select auth.uid());
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  DELETE FROM storage.objects WHERE owner = v_uid;
  DELETE FROM auth.users WHERE id = v_uid;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_own_account() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_own_account() TO authenticated;
