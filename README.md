# Kollabin

LinkedIn-style professional networking and collaboration platform exclusively for **Instagram Influencers and Brands**.

## Tech Stack
- **Next.js 15** (App Router, TypeScript)
- **Tailwind CSS v4** + **shadcn/ui** primitives (Shades of Green palette)
- **Supabase** (Auth, PostgreSQL + RLS, Realtime, Storage)
- **Deploy Target**: Vercel

## Quick Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your Supabase project keys:
   ```bash
   cp .env.example .env.local
   ```

3. **Create the Supabase schema & seed niche questions**
   In your Supabase Dashboard → **SQL Editor**:
   - Run `supabase/schema.sql` (creates `users`, `niche_questions`, `collab_posts`, `collab_answers`, `connections`, `messages`, `notifications`, RLS policies, triggers, storage buckets `avatars` & `collab-media`, and Realtime publications).
   - Run `supabase/seed.sql` (seeds 9 niches × 5 structured fit questions = 45 questions).

4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Testing Guide (Step by Step)
- **Auth & Onboarding**: Sign up at `/signup` with email or phone + `@handle` + Influencer/Brand role, then test Bio-Code verification (`KLB-XXXXXX`) or Instagram Graph API OAuth at `/onboarding`.
- **Profiles**: Visit `/profile/[your-handle]` and `/profile/edit` to add portfolio highlights, past collabs, niches, and links.
- **5-Question Collab Posts**: Visit `/collabs/new`, pick a niche, confirm 5 tailored questions load dynamically, answer all 5, and publish. Toggle Open/Closed on `/collabs/[id]`.
- **Feed & Discovery**: Test `/feed` and `/discover` filters (niche, account type, follower range, location, and `@handle` / keyword search).
- **Connections, Realtime Chat & Notifications**: With two accounts, send a connection or collab interest request, accept on `/network`, verify real-time alerts on `/notifications`, and exchange real-time 1:1 messages on `/messages`.
