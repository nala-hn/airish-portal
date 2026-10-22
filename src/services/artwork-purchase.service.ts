import { apiClient } from "@/lib/api-client";
import type {
  CheckoutArtworkPurchasePayload,
  CheckoutArtworkPurchaseResult,
  ArtworkPurchaseRecord,
} from "@/types/artwork-purchase";

export const artworkPurchaseService = {
  checkout: (body: CheckoutArtworkPurchasePayload) =>
    apiClient.post<{ data: CheckoutArtworkPurchaseResult }>("/artwork-purchases/checkout", body),

  list: (params?: { page?: number; limit?: number }) =>
    apiClient.get<{ data: ArtworkPurchaseRecord[]; meta: any }>("/artwork-purchases", { params }),

  getById: (id: string) =>
    apiClient.get<{ data: any }>(`/artwork-purchases/${id}`),

  confirmPayment: (id: string) =>
    apiClient.post<{ data: any }>(`/artwork-purchases/${id}/confirm-payment`, {}),
};
