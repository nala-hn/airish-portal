import { apiClient } from "@/lib/api-client";

export const favoriteService = {
  list: () => apiClient.get("/favorites"),
  add: (artworkId: string) => apiClient.post("/favorites", { artwork_id: artworkId }),
  remove: (artworkId: string) => apiClient.delete(`/favorites/${artworkId}`),
};
