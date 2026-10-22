import { apiClient } from "@/lib/api-client";
import type { ArtistDetail, ArtistDiagnosisApiFilter, ArtistListItem } from "@/types/artist";

export interface ArtistListParams {
  page?: number;
  limit?: number;
  search?: string;
  sort_by?: string;
  sort_order?: "asc" | "desc";
  city?: string;
  diagnosis?: ArtistDiagnosisApiFilter;
  is_featured?: boolean;
}

export const artistService = {
  list: (params?: ArtistListParams) => apiClient.get("/artists", { params }),
  listByIds: (ids: string[]) =>
    apiClient.get("/artists/by-ids", { params: { ids: ids.join(",") } }),
  getBySlug: (slug: string) => apiClient.get(`/artists/${slug}`),
};

export type { ArtistListItem, ArtistDetail };
