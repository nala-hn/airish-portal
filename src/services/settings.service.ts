import { apiClient } from "@/lib/api-client";

export interface PublicSettings {
  gallery_packing_fee?: number;
  partnership_tnc?: string;
  rental_statement_tnc?: string;
  artwork_purchase_statement_tnc?: string;
  [key: string]: unknown;
}

export const settingsService = {
  getPublic: () => apiClient.get<{ data: PublicSettings }>("/settings/public"),
};
