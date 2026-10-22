import { apiClient } from "@/lib/api-client";
import type { PaymentMethod } from "@/types/rental";

export const paymentMethodService = {
  list: () => apiClient.get("/payment-methods"),
};
