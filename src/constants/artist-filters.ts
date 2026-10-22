import type { ArtistFilterKey } from "@/types/artist";

export const artistFilterChips: { id: ArtistFilterKey; labelKey: string }[] = [
  { id: "all", labelKey: "artists.filter.all" },
  { id: "autisme", labelKey: "artists.filter.autisme" },
  { id: "down", labelKey: "artists.filter.downSyndrome" },
  { id: "cp", labelKey: "artists.filter.cerebralPalsy" },
  { id: "adhd", labelKey: "artists.filter.adhdSensori" },
  { id: "lowvision", labelKey: "artists.filter.lowVision" },
  { id: "tunarungu", labelKey: "artists.filter.deaf" },
];
