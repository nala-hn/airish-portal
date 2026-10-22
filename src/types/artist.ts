export type ArtistFilterKey =
  | "all"
  | "autisme"
  | "down"
  | "cp"
  | "adhd"
  | "lowvision"
  | "tunarungu";

export type ArtistDiagnosisApiFilter =
  | "autisme"
  | "down-syndrome"
  | "cerebral-palsy"
  | "adhd"
  | "low-vision"
  | "tunarungu";

export interface ArtistStats {
  artworksTotal: number;
  rentedCurrently: number;
  therapyHoursEarned: number;
  therapyHoursFromArtworks?: number;
  therapyHoursFromRentals?: number;
}

export interface ArtistListStats {
  artworksTotal: number;
}

export interface ArtistListItem {
  id: string;
  slug: string;
  name: string;
  gender: "male" | "female";
  age: number;
  city: string;
  regency: string | null;
  diagnosisLabel: string;
  avatarUrl: string | null;
  heroImageUrl: string | null;
  tags: string[];
  isFeatured: boolean;
  stats: ArtistListStats;
}

export interface ArtistDetail extends ArtistListItem {
  bio: string;
  uniqueStory: string | null;
  creativeProcess: string | null;
  audioQuoteText: string | null;
  audioQuoteUrl: string | null;
  stats: ArtistStats;
}

export interface ArtistPinCard {
  id: string;
  slug: string;
  name: string;
  gender: "male" | "female";
  age: number;
  city: string;
  diagnosisLabel: string;
  avatar: string;
  heroImage?: string;
  stats: ArtistListStats;
  tags: string[];
}

export interface ArtistDetailViewModel {
  id: string;
  slug: string;
  name: string;
  gender: "male" | "female";
  age: number;
  city: string;
  diagnosisLabel: string;
  avatar: string;
  heroImage?: string;
  bio: string;
  uniqueStory: string;
  creativeProcess: string;
  audioQuoteText: string;
  audioQuoteUrl: string | null;
  stats: ArtistStats;
  tags: string[];
}
