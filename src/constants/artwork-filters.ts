import type { GalleryFilterKey } from "@/types/artwork";

export const galleryFilterChips: { id: GalleryFilterKey; labelKey: string }[] = [
  { id: "all", labelKey: "artworks.filter.all" },
  { id: "available", labelKey: "artworks.filter.available" },
  { id: "rented", labelKey: "artworks.filter.rented" },
  { id: "down-syndrome", labelKey: "artworks.filter.downSyndrome" },
  { id: "autisme", labelKey: "artworks.filter.autisme" },
  { id: "adhd", labelKey: "artworks.filter.adhd" },
  { id: "cerebral-palsy", labelKey: "artworks.filter.cerebralPalsy" },
  { id: "low-vision", labelKey: "artworks.filter.lowVision" },
  { id: "tunarungu", labelKey: "artworks.filter.deaf" },
];
