import { apiClient } from "@/lib/api-client";
import type { ConfirmPaymentResult, CreateRentalPayload, CreateCorporateRentalPayload, RentalRecord } from "@/types/rental";

export const rentalService = {
  list: (params?: { page?: number; limit?: number; status?: string }) =>
    apiClient.get("/rentals", { params }),
  create: (body: CreateRentalPayload) => apiClient.post("/rentals", body),
  checkout: (body: CreateRentalPayload) => apiClient.post("/rentals/checkout", body),
  checkoutCorporate: (body: CreateCorporateRentalPayload) => apiClient.post("/rentals/corporate-checkout", body),
  confirmPayment: (id: string) => apiClient.post(`/rentals/${id}/confirm-payment`, {}),
  getById: (id: string) => apiClient.get(`/rentals/${id}`),
};
