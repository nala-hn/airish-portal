import { apiClient } from "@/lib/api-client";
import { unwrapItem } from "@/lib/api-response";

export type UploadPurpose =
  | "customer_avatar"
  | "artwork_image"
  | "artist_avatar"
  | "article_cover"
  | "qris_image"
  | "invoice_pdf"
  | "payment_proof_archive";

export interface UploadResult {
  url: string;
  key: string;
}

export const uploadService = {
  async upload(file: File, purpose: UploadPurpose = "customer_avatar"): Promise<UploadResult> {
    const form = new FormData();
    form.append("file", file);
    form.append("purpose", purpose);
    const response = await apiClient.post("/uploads", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    const payload = unwrapItem<{ url: string; key: string }>(response);
    return { url: payload.url, key: payload.key };
  },
};
