import { apiClient } from "@/lib/api-client";
import type { CreateCorporateInquiryPayload } from "@/types/corporate-inquiry";

export const corporateInquiryService = {
  create: (body: CreateCorporateInquiryPayload) => apiClient.post("/corporate-inquiries", body),
};
