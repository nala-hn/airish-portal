import { apiClient } from "@/lib/api-client";
import type { SponsorItem } from "@/types/sponsor";

export interface SponsorListResponse {
  success: boolean;
  message: string;
  data: SponsorItem[];
}

export const sponsorService = {
  list: () => apiClient.get<SponsorListResponse>("/sponsors"),
};
