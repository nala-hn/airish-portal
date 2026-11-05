export interface ArtworkListItem {
  id: string;
  slug: string;
  title: string;
  status: string;
  priceMonthly: number;
  isForRent?: boolean;
  priceSell?: number | null;
  isForSale?: boolean;
  artistId: string;
  artistName: string;
  artistAvatarUrl: string | null;
  artistBirthDate?: string | null;
  diagnosisLabel: string;
  categoryId: string;
  categoryName: string;
  primaryImageUrl: string | null;
  isCorporateFavorite: boolean;
  createdAt: string;
}

export interface ArtworkImage {
  id: string;
  imageUrl: string;
  isPrimary: boolean;
  sortOrder: number;
  altText: string | null;
}

export interface ArtworkArtist {
  id: string;
  slug: string;
  name: string;
  avatarUrl: string | null;
  birthDate?: string | null;
  city?: string;
  diagnosisLabel: string;
  bio: string;
  creativeProcess: string | null;
  audioQuoteText: string | null;
  audioQuoteUrl: string | null;
}

export interface ArtworkDetail {
  id: string;
  slug: string;
  title: string;
  description: string;
  visualA11yDescription: string | null;
  dimensions: string;
  medium: string;
  artMovement: string | null;
  yearCreated: number;
  priceMonthly: number;
  isForRent?: boolean;
  priceSell?: number | null;
  isForSale?: boolean;
  status: string;
  isCorporateFavorite: boolean;
  esgTherapyHours: number | null;
  esgArtKitUnits: number | null;
  esgEducationSavingPct: string | null;
  allocationBreakdown?: {
    childSavingsPct: number;
    artSuppliesPct: number;
    platformOperationsPct: number;
    childSavingsNominal: number;
    artSuppliesNominal: number;
    platformOperationsNominal: number;
    therapyCostPerHour: number;
    artKitCostPerUnit: number;
  };
  purchaseImpact?: {
    therapyHours: number;
    artKitUnits: number;
    educationSavingPct: string;
    breakdown: NonNullable<ArtworkDetail["allocationBreakdown"]>;
  } | null;
  artist: ArtworkArtist;
  category: { id: string; name: string };
  images: ArtworkImage[];
  createdAt: string;
}

export interface ArtworkRentQuote {
  artworkId: string;
  slug: string;
  title: string;
  priceMonthly: number;
  durationMonths: number;
  basePrice: number;
  discountPercent: string;
  discountAmount: number;
  totalPrice: number;
}

export type GalleryFilterKey =
  | "all"
  | "available"
  | "rented"
  | "down-syndrome"
  | "autisme"
  | "adhd"
  | "cerebral-palsy"
  | "low-vision"
  | "tunarungu";

export interface GalleryArtworkCard {
  id: string;
  slug: string;
  title: string;
  artistName: string;
  artistAge: number | null;
  artistAvatar: string;
  artistId: string;
  status: "available" | "rented" | "on_hold" | "sold";
  priceSell?: number | null;
  image: string;
  aspectClass: string;
  aspectRatio: number;
  bentoCol: number;
  isCorporateFavorite: boolean;
  specialtyFilter: GalleryFilterKey;
}

export interface NewArtworkCard {
  id: string;
  slug: string;
  title: string;
  artistName: string;
  artistAge: number | null;
  artistAvatar: string;
  status: "available" | "rented" | "on_hold" | "sold";
  image: string;
}

export interface ArtworkDetailViewModel {
  id: string;
  slug: string;
  title: string;
  category: string;
  isCorporateFavorite: boolean;
  artistId: string;
  artistName: string;
  artistSpecialty: string;
  artistAvatar: string;
  artistAge: number | null;
  artistCity: string;
  priceMonthly: number;
  isForRent?: boolean;
  priceSell?: number | null;
  isForSale?: boolean;
  dimensions: string;
  medium: string;
  year: number;
  status: "available" | "rented" | "on_hold" | "sold";
  image: string;
  images: string[];
  curatorNotes: string;
  visualA11yDescription: string;
  artMovement: string;
  esgImpact: {
    therapyHours: number;
    artKitUnits: number;
    educationSavingPct: string;
  };
  allocationBreakdown?: {
    childSavingsPct: number;
    artSuppliesPct: number;
    platformOperationsPct: number;
    childSavingsNominal: number;
    artSuppliesNominal: number;
    platformOperationsNominal: number;
    therapyCostPerHour: number;
    artKitCostPerUnit: number;
  };
  artistBio: string;
  artistCreativeProcess: string;
  artistAudioQuoteText: string | null;
  artistAudioQuoteUrl: string | null;
}
