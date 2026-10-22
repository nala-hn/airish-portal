import { apiClient } from "@/lib/api-client";
import type { ArtworkDetail, ArtworkListItem, ArtworkRentQuote } from "@/types/artwork";
import type { GalleryFilterKey } from "@/types/artwork";

export interface ArtworkListParams {
  page?: number;
  limit?: number;
  search?: string;
  sort_by?: string;
  sort_order?: "asc" | "desc";
  status?: "available" | "rented" | "on_hold";
  category_id?: string;
  is_corporate_favorite?: boolean;
  diagnosis?: Exclude<GalleryFilterKey, "all" | "available" | "rented">;
  artist_id?: string;
}

export const artworkService = {
  list: (params?: ArtworkListParams) => apiClient.get("/artworks", { params }),
  getBySlug: (slug: string) => apiClient.get(`/artworks/${slug}`),
  getRentQuote: (slug: string, durationMonths: number) =>
    apiClient.get(`/artworks/${slug}/rent-quote`, { params: { duration_months: durationMonths } }),
  listByIds: (ids: string[]) =>
    apiClient.get("/artworks/by-ids", { params: { ids: ids.join(",") } }),
};

export type { ArtworkListItem, ArtworkDetail, ArtworkRentQuote };
