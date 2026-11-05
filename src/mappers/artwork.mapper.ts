import type { HomeArtworkCard, SliderArtwork } from "@/data/mock-home";
import { artistAgeFromListItem, computeArtistAge } from "@/lib/artist-age";
import type {
  ArtworkDetail,
  ArtworkDetailViewModel,
  ArtworkListItem,
  GalleryArtworkCard,
  GalleryFilterKey,
  NewArtworkCard,
} from "@/types/artwork";

const ASPECT_PRESETS = [
  { aspectClass: "aspect-3-4", aspectRatio: 3 / 4 },
  { aspectClass: "aspect-1-1", aspectRatio: 1 },
  { aspectClass: "aspect-4-5", aspectRatio: 4 / 5 },
  { aspectClass: "aspect-2-3", aspectRatio: 2 / 3 },
] as const;

const PLACEHOLDER = (seed: string, w = 400, h = 500) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

function diagnosisToFilterKey(label: string): GalleryFilterKey {
  const s = label.toLowerCase();
  if (s.includes("down")) return "down-syndrome";
  if (s.includes("autis") || s.includes("asperger")) return "autisme";
  if (s.includes("adhd")) return "adhd";
  if (s.includes("cerebral") || s.includes(" cp")) return "cerebral-palsy";
  if (s.includes("low vision") || s.includes("low-vision") || s.includes("netra")) return "low-vision";
  if (s.includes("tunarungu") || s.includes("rungu") || s.includes("deaf")) return "tunarungu";
  return "autisme";
}

function normalizeStatus(status: string): "available" | "rented" | "on_hold" | "sold" {
  if (status === "rented") return "rented";
  if (status === "on_hold") return "on_hold";
  if (status === "sold") return "sold";
  return "available";
}

function homeStatus(status: string): "available" | "rented" | "on_hold" | "sold" {
  return normalizeStatus(status);
}

function mapArtistAgeFromListItem(item: ArtworkListItem): number | null {
  return artistAgeFromListItem(item);
}

function mapArtistAgeFromHomeCard(card: HomeArtworkCard): number | null {
  return artistAgeFromListItem({
    artistBirthDate: undefined,
    artistAge: card.artistAge,
  });
}

const BENTO_ASPECT_RATIOS = [1.1, 1.2, 1.0, 1.15, 1.05, 1.1, 1.25, 1.1];

export function toGalleryCard(item: ArtworkListItem, index: number): GalleryArtworkCard {
  const preset = ASPECT_PRESETS[index % ASPECT_PRESETS.length]!;
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    artistName: item.artistName,
    artistAge: mapArtistAgeFromListItem(item),
    artistAvatar: item.artistAvatarUrl ?? PLACEHOLDER(item.artistId, 80, 80),
    artistId: item.artistId,
    status: normalizeStatus(item.status),
    priceSell: item.priceSell,
    image: item.primaryImageUrl ?? PLACEHOLDER(item.slug),
    aspectClass: preset.aspectClass,
    aspectRatio: preset.aspectRatio,
    bentoCol: index % 2,
    isCorporateFavorite: item.isCorporateFavorite,
    specialtyFilter: diagnosisToFilterKey(item.diagnosisLabel),
  };
}

export function toSliderArtwork(item: ArtworkListItem): SliderArtwork {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    artistName: item.artistName,
    artistSpecialty: item.diagnosisLabel,
    artistAvatar: item.artistAvatarUrl ?? PLACEHOLDER(item.artistId, 200, 200),
    status: homeStatus(item.status),
    image: item.primaryImageUrl ?? PLACEHOLDER(item.slug, 600, 800),
  };
}

export function toHomeArtworkCard(item: ArtworkListItem, index = 0, bento = false): HomeArtworkCard {
  const card: HomeArtworkCard = {
    id: item.id,
    slug: item.slug,
    title: item.title,
    artistName: item.artistName,
    artistAge: mapArtistAgeFromListItem(item),
    artistAvatar: item.artistAvatarUrl ?? PLACEHOLDER(item.artistId, 80, 80),
    status: homeStatus(item.status),
    image: item.primaryImageUrl ?? PLACEHOLDER(item.slug),
  };
  if (bento) {
    card.aspectRatio = BENTO_ASPECT_RATIOS[index % BENTO_ASPECT_RATIOS.length];
    card.bentoCol = index % 2;
  }
  return card;
}

export function homeCardToGalleryCard(card: HomeArtworkCard, index = 0): GalleryArtworkCard {
  const preset = ASPECT_PRESETS[index % ASPECT_PRESETS.length]!;
  return {
    id: card.id,
    slug: card.slug,
    title: card.title,
    artistName: card.artistName,
    artistAge: mapArtistAgeFromHomeCard(card),
    artistAvatar: card.artistAvatar,
    artistId: card.id,
    status: normalizeStatus(card.status),
    image: card.image,
    aspectClass: preset.aspectClass,
    aspectRatio: card.aspectRatio ?? preset.aspectRatio,
    bentoCol: card.bentoCol ?? index % 2,
    isCorporateFavorite: false,
    specialtyFilter: "autisme",
  };
}

export function toNewArtworkCard(item: ArtworkListItem): NewArtworkCard {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    artistName: item.artistName,
    artistAge: mapArtistAgeFromListItem(item),
    artistAvatar: item.artistAvatarUrl ?? PLACEHOLDER(item.artistId, 80, 80),
    status: normalizeStatus(item.status),
    image: item.primaryImageUrl ?? PLACEHOLDER(item.slug),
  };
}

export function toDetailViewModel(detail: ArtworkDetail): ArtworkDetailViewModel {
  // Buy-only artworks have no rental price, so the ESG card reflects the purchase allocation.
  const buyOnlyImpact = detail.isForRent === false ? detail.purchaseImpact : null;
  const primary =
    detail.images.find((img) => img.isPrimary)?.imageUrl ??
    detail.images[0]?.imageUrl ??
    PLACEHOLDER(detail.slug);

  return {
    id: detail.id,
    slug: detail.slug,
    title: detail.title,
    category: detail.category.name,
    isCorporateFavorite: detail.isCorporateFavorite,
    artistId: detail.artist.id,
    artistName: detail.artist.name,
    artistSpecialty: detail.artist.diagnosisLabel,
    artistAvatar: detail.artist.avatarUrl ?? PLACEHOLDER(detail.artist.id, 80, 80),
    artistAge: computeArtistAge(detail.artist.birthDate),
    artistCity: detail.artist.city ?? "",
    priceMonthly: detail.priceMonthly,
    isForRent: detail.isForRent,
    priceSell: detail.priceSell,
    isForSale: detail.isForSale,
    dimensions: detail.dimensions,
    medium: detail.medium,
    year: detail.yearCreated,
    status: normalizeStatus(detail.status),
    image: primary,
    images: detail.images.map((img) => img.imageUrl),
    curatorNotes: detail.description,
    visualA11yDescription: detail.visualA11yDescription ?? detail.title,
    artMovement: detail.artMovement ?? "",
    esgImpact: buyOnlyImpact
      ? {
          therapyHours: buyOnlyImpact.therapyHours,
          artKitUnits: buyOnlyImpact.artKitUnits,
          educationSavingPct: buyOnlyImpact.educationSavingPct,
        }
      : {
          therapyHours:
            detail.esgTherapyHours ??
            Math.max(1, Math.round((detail.priceMonthly * 0.4) / 100000)),
          artKitUnits:
            detail.esgArtKitUnits ??
            Math.max(1, Math.floor((detail.priceMonthly * 0.3) / 150000)),
          educationSavingPct: detail.esgEducationSavingPct ?? "40%",
        },
    allocationBreakdown: buyOnlyImpact ? buyOnlyImpact.breakdown : detail.allocationBreakdown,
    artistBio: detail.artist.bio,
    artistCreativeProcess: detail.artist.creativeProcess ?? "",
    artistAudioQuoteText: detail.artist.audioQuoteText,
    artistAudioQuoteUrl: detail.artist.audioQuoteUrl,
  };
}

/** Split index for Artworks discover: mid banner after half the 2-column grid rows. */
export function discoverMidSplitIndex(n: number): number {
  if (n <= 0) return 0;
  if (n === 1) return 1;
  const totalRows = Math.ceil(n / 2);
  const rowsBeforeMid = Math.ceil(totalRows / 2);
  const byRows = rowsBeforeMid * 2;
  return Math.min(byRows, n - 1);
}

export function splitIntoColumns(items: GalleryArtworkCard[]): [GalleryArtworkCard[], GalleryArtworkCard[]] {
  const col0: GalleryArtworkCard[] = [];
  const col1: GalleryArtworkCard[] = [];
  items.forEach((item, idx) => {
    const card = { ...item, bentoCol: idx % 2 };
    if (idx % 2 === 0) col0.push(card);
    else col1.push(card);
  });
  return [col0, col1];
}

export function filterKeyToApiParams(filter: GalleryFilterKey): {
  status?: "available" | "rented";
  diagnosis?: Exclude<GalleryFilterKey, "all" | "available" | "rented">;
} {
  if (filter === "available") return { status: "available" };
  if (filter === "rented") return { status: "rented" };
  if (filter === "all") return {};
  return { diagnosis: filter };
}
