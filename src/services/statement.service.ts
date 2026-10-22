import { apiClient } from "@/lib/api-client";

export interface StatementTncResponse {
  mode: "rent" | "buy";
  title: string;
  tnc: string;
}

export interface StatementPdfPayload {
  mode: "rent" | "buy";
  artwork_id: string;
  recipient_name?: string;
  recipient_phone?: string;
  recipient_address?: string;
  duration_months?: number;
  payment_method_id?: string;
  order_code?: string;
  notes?: string;
  wants_curator_install?: boolean;
}

function triggerBlobDownload(blob: Blob, fallbackFilename: string, contentDisposition?: string) {
  let filename = fallbackFilename;
  if (contentDisposition) {
    const match = contentDisposition.match(/filename=["']?([^"';]+)["']?/i);
    if (match?.[1]) {
      filename = match[1].trim();
    }
  }

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export const statementService = {
  async getTnc(mode: "rent" | "buy"): Promise<StatementTncResponse> {
    const res = await apiClient.get<{ data: StatementTncResponse }>("/statements/tnc", {
      params: { mode },
    });
    return res.data.data;
  },

  async downloadCheckoutPdf(payload: StatementPdfPayload, customFilename?: string): Promise<void> {
    const res = await apiClient.post("/statements/pdf", payload, {
      responseType: "blob",
    });

    const fallbackName = customFilename || `Surat-Pernyataan-Airish-${payload.mode.toUpperCase()}.pdf`;
    const cd = res.headers["content-disposition"] || res.headers["Content-Disposition"];
    triggerBlobDownload(res.data, fallbackName, cd);
  },

  async downloadRentalPdf(rentalId: string, customFilename?: string): Promise<void> {
    const res = await apiClient.get(`/statements/rentals/${rentalId}/pdf`, {
      responseType: "blob",
    });

    const fallbackName = customFilename || `Surat-Pernyataan-Sewa-${rentalId}.pdf`;
    const cd = res.headers["content-disposition"] || res.headers["Content-Disposition"];
    triggerBlobDownload(res.data, fallbackName, cd);
  },

  async downloadPurchasePdf(purchaseId: string, customFilename?: string): Promise<void> {
    const res = await apiClient.get(`/statements/purchases/${purchaseId}/pdf`, {
      responseType: "blob",
    });

    const fallbackName = customFilename || `Surat-Pernyataan-Beli-${purchaseId}.pdf`;
    const cd = res.headers["content-disposition"] || res.headers["Content-Disposition"];
    triggerBlobDownload(res.data, fallbackName, cd);
  },
};
