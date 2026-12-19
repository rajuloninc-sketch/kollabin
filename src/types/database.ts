export type AccountType = "influencer" | "brand";
export type VerificationStatus = "unverified" | "pending" | "verified";
export type VerificationMethod = "bio_code" | "instagram_graph";
export type CollabStatus = "open" | "closed";
export type ConnectionStatus = "pending" | "accepted" | "declined";
export type ConnectionRequestType = "connect" | "interest";
export type NotificationType =
  | "connection_request"
  | "connection_accepted"
  | "post_interest"
  | "new_message"
  | "verification_success";

export interface ProfileLink {
  label: string;
  url: string;
}

export interface PortfolioItem {
  title: string;
  description: string;
  url?: string;
  metrics?: string;
}

export interface PastCollabItem {
  partner_name: string;
  partner_handle?: string;
  campaign_title: string;
  outcome?: string;
  date?: string;
}

export interface UserProfile {
  id: string;
  email: string | null;
  phone: string | null;
  instagram_handle: string;
  full_name: string;
  account_type: AccountType;
  avatar_url: string | null;
  cover_url: string | null;
  headline: string;
  bio: string;
  niches: string[];
  follower_range: string;
  follower_count: number | null;
  location: string;
  website_url: string;
  links: ProfileLink[];
  portfolio: PortfolioItem[];
  past_collabs: PastCollabItem[];
  verification_status: VerificationStatus;
  verification_method: VerificationMethod | null;
  bio_verification_code: string | null;
  instagram_ig_id: string | null;
  verified_at: string | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface NicheQuestion {
  id: string;
  niche: string;
  question_order: number;
  question_text: string;
  placeholder: string;
  helper_text: string;
  created_at: string;
}

export interface CollabPost {
  id: string;
  author_id: string;
  niche: string;
  title: string;
  description: string;
  deliverables: string;
  budget_range: string | null;
  timeline: string;
  media_urls: string[];
  status: CollabStatus;
  interest_count: number;
  created_at: string;
  updated_at: string;
}

export interface CollabAnswer {
  id: string;
  post_id: string;
  question_id: string;
  question_order: number;
  question_text: string;
  answer_text: string;
  created_at: string;
}

export interface CollabPostWithDetails extends CollabPost {
  author: UserProfile;
  answers: CollabAnswer[];
}

export interface Connection {
  id: string;
  requester_id: string;
  recipient_id: string;
  post_id: string | null;
  request_type: ConnectionRequestType;
  note: string;
  status: ConnectionStatus;
  created_at: string;
  updated_at: string;
}

export interface ConnectionWithUsers extends Connection {
  requester: UserProfile;
  recipient: UserProfile;
  post?: Pick<CollabPost, "id" | "title" | "niche"> | null;
}

export interface Message {
  id: string;
  connection_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  read_at: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  actor_id: string | null;
  type: NotificationType;
  entity_id: string | null;
  title: string;
  body: string;
  link: string;
  is_read: boolean;
  created_at: string;
  actor?: Pick<UserProfile, "id" | "full_name" | "instagram_handle" | "avatar_url" | "account_type"> | null;
}
