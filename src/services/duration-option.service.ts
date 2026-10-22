import { apiClient } from "@/lib/api-client";
import type { DurationOption } from "@/types/rental";

export const durationOptionService = {
  list: () => apiClient.get("/rental-duration-options"),
};
