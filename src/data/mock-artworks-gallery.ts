import type { Artwork } from "./mock";
import { artworks, getArtistById } from "./mock";
import { newArtworkItems, homeBanners } from "./mock-home";

export type GalleryFilterKey =
  | "all"
  | "available"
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
  artistAge: number;
  artistAvatar: string;
  artistId: string;
  status: "available" | "rented";
  image: string;
  aspectClass: string;
  aspectRatio: number;
  bentoCol: number;
  isCorporateFavorite: boolean;
  specialtyFilter: GalleryFilterKey;
}

export const galleryFilterChips: { id: GalleryFilterKey; labelKey: string }[] = [
  { id: "all", labelKey: "artworks.filter.all" },
  { id: "available", labelKey: "artworks.filter.available" },
  { id: "down-syndrome", labelKey: "artworks.filter.downSyndrome" },
  { id: "autisme", labelKey: "artworks.filter.autisme" },
  { id: "adhd", labelKey: "artworks.filter.adhd" },
  { id: "cerebral-palsy", labelKey: "artworks.filter.cerebralPalsy" },
  { id: "low-vision", labelKey: "artworks.filter.lowVision" },
  { id: "tunarungu", labelKey: "artworks.filter.deaf" },
];

export const artistSpecialtyMap: Record<string, GalleryFilterKey> = {
  aisyah: "low-vision",
  kenzo: "autisme",
  dimas: "autisme",
  nayla: "down-syndrome",
  clara: "down-syndrome",
  bagas: "down-syndrome",
  fathan: "adhd",
  ilham: "adhd",
  rafi: "adhd",
  rania: "cerebral-palsy",
  surya: "tunarungu",
};

function specialtyFor(artistId: string, artistSpecialty: string): GalleryFilterKey {
  if (artistSpecialtyMap[artistId]) return artistSpecialtyMap[artistId]!;
  const s = artistSpecialty.toLowerCase();
  if (s.includes("down")) return "down-syndrome";
  if (s.includes("autis") || s.includes("asperger")) return "autisme";
  if (s.includes("adhd")) return "adhd";
  if (s.includes("cerebral")) return "cerebral-palsy";
  if (s.includes("low vision") || s.includes("low-vision") || s.includes("netra")) return "low-vision";
  if (s.includes("tunarungu") || s.includes("rungu") || s.includes("deaf")) return "tunarungu";
  return "autisme";
}

function toGalleryCard(a: Artwork): GalleryArtworkCard {
  const artist = getArtistById(a.artistId);
  return {
    id: a.id,
    slug: a.slug,
    title: a.title,
    artistName: a.artistName,
    artistAge: a.artistAge,
    artistAvatar: artist?.avatar ?? `https://picsum.photos/seed/${a.artistId}/80/80`,
    artistId: a.artistId,
    status: a.status === "rented" ? "rented" : "available",
    image: a.image,
    aspectClass: a.aspectClass ?? "aspect-1-1",
    aspectRatio: a.aspectRatio,
    bentoCol: a.bentoCol ?? 0,
    isCorporateFavorite: a.isCorporateFavorite,
    specialtyFilter: specialtyFor(a.artistId, a.artistSpecialty),
  };
}

const batch1Ids = [
  "artwork-taman-pelangi", "artwork-spektrum-jiwa", "artwork-mentari-melodi", "artwork-jejak-ekspresi",
  "artwork-fajar-keemasan", "artwork-siluet-riang", "artwork-lembayung-asa", "artwork-gerak-spontan",
  "artwork-cakrawala-asa", "artwork-nada-samudra",
];

const batch2Ids = [
  "artwork-irama-geometris", "artwork-pahlawan-langit", "artwork-kompilasi-ceria", "artwork-dunia-suara",
  "artwork-pesona-bunga", "artwork-kidung-senja", "artwork-lentera-jiwa", "artwork-pelabuhan-teduh",
  "artwork-ruang-damai", "artwork-bintang-pelindung",
];

function batchFromIds(ids: string[]): GalleryArtworkCard[] {
  return ids.map((id) => {
    const a = artworks.find((x) => x.id === id);
    if (!a) throw new Error(`Missing artwork ${id}`);
    return toGalleryCard(a);
  });
}

export const galleryNewArtworkItems = newArtworkItems;
export const galleryDiscoverBatch1 = batchFromIds(batch1Ids);
export const galleryDiscoverBatch2 = batchFromIds(batch2Ids);
export const galleryAllDiscoverItems = [...galleryDiscoverBatch1, ...galleryDiscoverBatch2];
export const galleryBanners = homeBanners;

export function getGalleryCardById(id: string): GalleryArtworkCard | undefined {
  const a = artworks.find((x) => x.id === id);
  return a ? toGalleryCard(a) : undefined;
}
