export const NICHES = [
  "Fashion & Beauty",
  "Tech & Gadgets",
  "Fitness & Wellness",
  "Food & Beverage",
  "Travel & Hospitality",
  "Lifestyle & Parenting",
  "Finance & Business",
  "Gaming & Entertainment",
  "Home, Art & Design",
] as const;

export type Niche = (typeof NICHES)[number];

export const FOLLOWER_RANGES = [
  "Under 1K",
  "1K-10K",
  "10K-50K",
  "50K-100K",
  "100K-500K",
  "500K-1M",
  "1M+",
] as const;

export type FollowerRange = (typeof FOLLOWER_RANGES)[number];

export const BUDGET_RANGES = [
  "Barter / Gifted Product",
  "$250 - $500",
  "$500 - $1,500",
  "$1,500 - $5,000",
  "$5,000+",
  "Revenue Share / Affiliate",
  "Negotiable",
] as const;

export const TIMELINE_OPTIONS = [
  "Immediate (Within 1 week)",
  "2 - 4 Weeks",
  "1 - 2 Months",
  "Quarterly Campaign (3+ Months)",
  "Flexible",
] as const;
