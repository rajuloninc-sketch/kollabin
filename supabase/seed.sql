-- ============================================================================
-- Kollabin Seed Data: 9 Niches x 5 Structured Fit Questions = 45 Questions
-- Safe to re-run (ON CONFLICT DO UPDATE)
-- ============================================================================

INSERT INTO public.niche_questions (niche, question_order, question_text, placeholder, helper_text)
VALUES
  -- 1. Fashion & Beauty
  ('Fashion & Beauty', 1, 'What specific style, skincare, or beauty sub-category does this collab target?', 'e.g. Clean skincare routines, modest streetwear, luxury makeup', 'Helps match creators and brands with aligned aesthetics.'),
  ('Fashion & Beauty', 2, 'What is the primary audience demographic (age, gender, top regions)?', 'e.g. Women 18-32 in US, UK & Canada', 'Share key audience fit signals.'),
  ('Fashion & Beauty', 3, 'What content format and creative direction are expected?', 'e.g. 2 GRWM Reels + 3 Story frames with close-up texture shots', 'Be specific about hooks, styling, or product placement.'),
  ('Fashion & Beauty', 4, 'Are usage rights, whitelisting, or exclusivity required?', 'e.g. 30-day paid social usage rights, no competitor posts for 14 days', 'Clarifies commercial licensing upfront.'),
  ('Fashion & Beauty', 5, 'What past results or brand proof points make this partnership a win?', 'e.g. Avg 4.5% Reel engagement or 3x ROAS on creator UGC', 'Builds immediate credibility with potential partners.'),

  -- 2. Tech & Gadgets
  ('Tech & Gadgets', 1, 'Which product category or ecosystem is this collaboration focused on?', 'e.g. Desk setups, AI productivity apps, audio gear, smartphones', 'Defines technical relevance.'),
  ('Tech & Gadgets', 2, 'What technical depth or key features need to be highlighted?', 'e.g. Battery benchmark, hands-on workflow demo, latency test', 'Aligns expectations between product specs and storytelling.'),
  ('Tech & Gadgets', 3, 'Do physical units need to be shipped, loaned, or is it digital access?', 'e.g. Free review unit gifted (yours to keep) + affiliate link', 'Prevents logistics surprises later.'),
  ('Tech & Gadgets', 4, 'What conversion or engagement metric matters most for this collab?', 'e.g. Link-in-bio signups, promo code redemptions, or saves/shares', 'Helps evaluate campaign fit.'),
  ('Tech & Gadgets', 5, 'What similar tech campaigns or content benchmarks can you share?', 'e.g. Previous SaaS Reel drove 120K views & 480 trial signups', 'Shows proven execution in the tech niche.'),

  -- 3. Fitness & Wellness
  ('Fitness & Wellness', 1, 'Which wellness pillar does this collab belong to?', 'e.g. Strength training, running, yoga, supplements, mental health', 'Narrows down exact fitness community fit.'),
  ('Fitness & Wellness', 2, 'Are there any certifications, testing standards, or claim guidelines?', 'e.g. NSF-certified supplement, avoid medical cure claims', 'Crucial for compliance and trust in wellness.'),
  ('Fitness & Wellness', 3, 'What real-life integration or workout setting works best?', 'e.g. Morning gym routine Reel + post-workout shake breakdown', 'Sets the tone for authentic storytelling.'),
  ('Fitness & Wellness', 4, 'What is the ideal partnership structure (one-off, ambassador, event)?', 'e.g. 3-month ambassador retainer with monthly product drops', 'Clarifies short vs long-term commitment.'),
  ('Fitness & Wellness', 5, 'How does your audience engage with fitness recommendations?', 'e.g. High Story poll participation & high save rate on workout guides', 'Highlights real community influence.'),

  -- 4. Food & Beverage
  ('Food & Beverage', 1, 'What type of food, beverage, or culinary angle is featured?', 'e.g. Functional matcha drinks, quick vegan recipes, restaurant visit', 'Defines recipe vs lifestyle vs local venue fit.'),
  ('Food & Beverage', 2, 'Is this collaboration location-dependent or shippable nationwide?', 'e.g. Must be based in NYC/LA, or ships nationwide in US', 'Filters geographic eligibility immediately.'),
  ('Food & Beverage', 3, 'Are dietary preferences or ingredient highlights important to mention?', 'e.g. Zero added sugar, gluten-free, plant-based protein', 'Ensures authentic alignment with creator lifestyle.'),
  ('Food & Beverage', 4, 'What visual hook or recipe/tasting format do you envision?', 'e.g. ASMR pour + 30-second recipe Reel with pinned recipe comment', 'Aligns production style before outreach.'),
  ('Food & Beverage', 5, 'What past F&B launch or viral food content experience do you have?', 'e.g. Coffee brand collab sold out starter kit in 48 hours', 'Demonstrates niche conversion power.'),

  -- 5. Travel & Hospitality
  ('Travel & Hospitality', 1, 'What destination, property type, or travel gear is involved?', 'e.g. Boutique eco-resort in Bali, carry-on luggage, airline promo', 'Clarifies scope of travel collaboration.'),
  ('Travel & Hospitality', 2, 'What travel dates, stay window, or seasonal timing apply?', 'e.g. Flexible 3-night stay between March and May', 'Helps align calendars early.'),
  ('Travel & Hospitality', 3, 'What expenses are covered vs compensated (flights, stay, flat fee)?', 'e.g. Full board + stay covered plus flat creative fee', 'Eliminates ambiguity around hosted vs paid trips.'),
  ('Travel & Hospitality', 4, 'What raw assets or final deliverables are expected post-trip?', 'e.g. 2 Reels + 10 high-res landscape photos for hotel website', 'Covers both organic posting and asset licensing.'),
  ('Travel & Hospitality', 5, 'Where is your audience primarily booking or traveling from?', 'e.g. 65% US & Europe luxury/adventure travelers aged 25-44', 'Matches traveler intent to destination.'),

  -- 6. Lifestyle & Parenting
  ('Lifestyle & Parenting', 1, 'What everyday life stage or household theme does this cover?', 'e.g. New parents, home organization, city living, pet parents', 'Identifies authentic lifestyle overlap.'),
  ('Lifestyle & Parenting', 2, 'How should the product/service fit naturally into daily routines?', 'e.g. Evening wind-down routine with family', 'Prioritizes organic, relatable integration.'),
  ('Lifestyle & Parenting', 3, 'What level of creative freedom vs talking points is expected?', 'e.g. 3 key bullet points provided, creator-led script & voiceover', 'Balances brand messaging with creator voice.'),
  ('Lifestyle & Parenting', 4, 'Are family members, pets, or co-creators expected on camera?', 'e.g. Solo creator preferred, or parent + toddler lifestyle shots', 'Sets clear comfort and production boundaries.'),
  ('Lifestyle & Parenting', 5, 'What engagement or community trust signals stand out?', 'e.g. Active DM community & 6% Story link click rate on household picks', 'Shows audience responsiveness.'),

  -- 7. Finance & Business
  ('Finance & Business', 1, 'What specific business, career, or personal finance topic is covered?', 'e.g. Creator taxes, B2B SaaS workflows, investing basics, side hustles', 'Clarifies niche expertise.'),
  ('Finance & Business', 2, 'Are there compliance, disclosure, or regulatory review requirements?', 'e.g. Mandatory #Ad disclosure + pre-publish compliance sign-off', 'Essential for fintech and B2B trust.'),
  ('Finance & Business', 3, 'What educational angle or actionable takeaway should the post deliver?', 'e.g. 3-step cashflow checklist Reel with carousel breakdown', 'Drives saves and high-intent leads.'),
  ('Finance & Business', 4, 'How is performance tracked (CPM, CPA, qualified leads, brand lift)?', 'e.g. Flat sponsorship fee + UTM tracked waitlist signups', 'Aligns ROI expectations.'),
  ('Finance & Business', 5, 'What credibility or niche authority backs this collaboration?', 'e.g. Former CPA with 90K founder followers / 4.8★ rated fintech app', 'Builds instant partner confidence.'),

  -- 8. Gaming & Entertainment
  ('Gaming & Entertainment', 1, 'Which gaming platform, genre, or entertainment category applies?', 'e.g. PC/Console RPGs, mobile esports, streaming peripherals, anime', 'Targets the exact sub-fandom.'),
  ('Gaming & Entertainment', 2, 'Does the collab involve Instagram Reels, live co-streams, or cross-posting?', 'e.g. 1 IG Reel highlight + Story swipe-up during launch weekend', 'Clarifies cross-channel expectations.'),
  ('Gaming & Entertainment', 3, 'Are game keys, early beta access, or custom merch part of the brief?', 'e.g. Early access keys + 5 community giveaway codes', 'Highlights community engagement hooks.'),
  ('Gaming & Entertainment', 4, 'What launch embargo or live-campaign window must be met?', 'e.g. Embargo lifts Friday 10 AM EST, post within 48 hours', 'Critical for synchronized release drops.'),
  ('Gaming & Entertainment', 5, 'What community size, watch time, or collab track record can you share?', 'e.g. Avg 45K views per Reel and 1,200+ Discord/IG comments per drop', 'Proves active fan engagement.'),

  -- 9. Home, Art & Design
  ('Home, Art & Design', 1, 'What interior, DIY, art, or design focus does this collab target?', 'e.g. Apartment makeovers, sustainable furniture, digital illustration', 'Pins down aesthetic and craft style.'),
  ('Home, Art & Design', 2, 'What visual format (before/after, timelapse, carousel) fits best?', 'e.g. Room transformation Reel + 5-slide shoppable carousel', 'Plays to Instagram visual strengths.'),
  ('Home, Art & Design', 3, 'Are shipping timelines, custom sizing, or physical samples involved?', 'e.g. Custom piece ships in 10 business days prior to shoot', 'Accounts for physical production lead time.'),
  ('Home, Art & Design', 4, 'Can high-res photography or before/after media be repurposed by the partner?', 'e.g. Perpetual organic repost rights with credit; 60-day paid rights', 'Clarifies visual asset licensing.'),
  ('Home, Art & Design', 5, 'What notable makeover, exhibition, or design collab results stand out?', 'e.g. DIY shelving Reel generated 310K saves and 850 product clicks', 'Demonstrates visual virality and purchase intent.')
ON CONFLICT (niche, question_order)
DO UPDATE SET
  question_text = EXCLUDED.question_text,
  placeholder = EXCLUDED.placeholder,
  helper_text = EXCLUDED.helper_text;
