import { artistAgeFromListItem } from "@/lib/artist-age";
import type { FavoriteArtworkCard } from "@/types/auth";
import type { ArtworkListItem } from "@/types/artwork";

function normalizeStatus(status: string): FavoriteArtworkCard["status"] {
  if (status === "rented") return "rented";
  if (status === "on_hold") return "on_hold";
  return "available";
}

export function toFavoriteArtworkCard(item: ArtworkListItem): FavoriteArtworkCard {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    image: item.primaryImageUrl ?? `https://picsum.photos/seed/${item.slug}/400/500`,
    artistName: item.artistName,
    artistAge: artistAgeFromListItem(item),
    status: normalizeStatus(item.status),
  };
}

export function extractFavoriteArtworkIds(rows: unknown[]): string[] {
  return rows
    .map((row) => {
      const record = row as Record<string, unknown>;
      const favorite = record.favorite as Record<string, unknown> | undefined;
      const artwork = record.artwork as Record<string, unknown> | undefined;
      return (
        readField<string>(favorite ?? {}, "artworkId", "artwork_id") ??
        readField<string>(artwork ?? {}, "id") ??
        readField<string>(record, "artwork_id", "artworkId")
      );
    })
    .filter(Boolean) as string[];
}

function readField<T>(row: Record<string, unknown>, ...keys: string[]): T | undefined {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null) return row[key] as T;
  }
  return undefined;
}
