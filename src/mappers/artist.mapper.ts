import type {
  ArtistDetail,
  ArtistDetailViewModel,
  ArtistFilterKey,
  ArtistListItem,
  ArtistPinCard,
} from "@/types/artist";

const PLACEHOLDER = (seed: string) => `https://picsum.photos/seed/${seed}/400/500`;

export function toArtistPinCard(item: ArtistListItem): ArtistPinCard {
  return {
    id: item.id,
    slug: item.slug,
    name: item.name,
    gender: item.gender,
    age: item.age,
    city: item.city,
    diagnosisLabel: item.diagnosisLabel,
    avatar: item.avatarUrl ?? PLACEHOLDER(item.slug),
    heroImage: item.heroImageUrl ?? undefined,
    stats: item.stats,
    tags: item.tags,
  };
}

export function toDetailViewModel(detail: ArtistDetail): ArtistDetailViewModel {
  return {
    id: detail.id,
    slug: detail.slug,
    name: detail.name,
    gender: detail.gender,
    age: detail.age,
    city: detail.city,
    diagnosisLabel: detail.diagnosisLabel,
    avatar: detail.avatarUrl ?? PLACEHOLDER(detail.slug),
    heroImage: detail.heroImageUrl ?? undefined,
    bio: detail.bio,
    uniqueStory: detail.uniqueStory ?? detail.bio,
    creativeProcess: detail.creativeProcess ?? "",
    audioQuoteText: detail.audioQuoteText ?? "",
    audioQuoteUrl: detail.audioQuoteUrl,
    stats: detail.stats,
    tags: detail.tags,
  };
}

export function filterKeyToApiParams(filter: ArtistFilterKey): { diagnosis?: string } {
  switch (filter) {
    case "autisme":
      return { diagnosis: "autisme" };
    case "down":
      return { diagnosis: "down-syndrome" };
    case "cp":
      return { diagnosis: "cerebral-palsy" };
    case "adhd":
      return { diagnosis: "adhd" };
    case "lowvision":
      return { diagnosis: "low-vision" };
    case "tunarungu":
      return { diagnosis: "tunarungu" };
    default:
      return {};
  }
}
