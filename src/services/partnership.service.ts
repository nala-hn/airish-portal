import { apiClient } from "@/lib/api-client";

export const partnershipService = {
  listPackages: (type?: string) =>
    apiClient.get("/partnerships/packages", { params: type ? { type } : undefined }),

  getTnc: () =>
    apiClient.get<{ data: { tnc: string } }>("/partnerships/tnc"),

  checkout: (body: Record<string, unknown>) =>
    apiClient.post("/partnerships/checkout", body),

  confirmPayment: (orderId: string, body?: { proof_image_url?: string }) =>
    apiClient.post(`/partnerships/orders/${orderId}/confirm-payment`, body ?? {}),

  submitConsultation: (body: Record<string, unknown>) =>
    apiClient.post("/partnerships/consultation", body),

  uploadMaterial: async (file: File): Promise<{ key: string; url: string }> => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await apiClient.post<{ data: { key: string; url: string } }>(
      "/partnerships/upload",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return res.data.data;
  },
};
