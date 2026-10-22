import { apiClient } from "@/lib/api-client";

export const corporatePackageService = {
  list: () => apiClient.get("/corporate-packages"),
  getById: (id: string) => apiClient.get(`/corporate-packages/${id}`),
};
