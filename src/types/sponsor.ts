export interface SponsorItem {
  id: string;
  name: string;
  logoUrl?: string;
  logo_url?: string;
  websiteUrl?: string | null;
  website_url?: string | null;
  tier?: string;
  description?: string | null;
  isActive?: boolean;
  is_active?: boolean;
  sortOrder?: number;
  sort_order?: number;
  createdAt?: string;
  created_at?: string;
  updatedAt?: string;
  updated_at?: string;
}

export interface SponsorCard {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl: string | null;
  tier: string;
  description?: string | null;
}
