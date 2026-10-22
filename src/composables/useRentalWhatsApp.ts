import { WHATSAPP_ADMIN_NUMBER, formatIdr } from "@/data/mock";

export interface RentalWhatsAppPayload {
  artworkTitle: string;
  artistName: string;
  artistSpecialty?: string;
  months: number;
  total: number;
  paymentMethod: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  orgName?: string;
}

type TranslateFn = (key: string, params?: Record<string, string | number>) => string;

function buildWhatsAppUrl(message: string) {
  return `https://wa.me/${WHATSAPP_ADMIN_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildPaymentConfirmMessage(payload: RentalWhatsAppPayload, t: TranslateFn) {
  const specialty = payload.artistSpecialty ? ` (${payload.artistSpecialty})` : "";
  const orgLine = payload.orgName ? `*${t("rent.whatsapp.fieldOrg")}:* ${payload.orgName}\n` : "";

  return `*${t("rent.whatsapp.confirmTitle")}*
---------------------------------------
*${t("rent.whatsapp.fieldArtwork")}:* ${payload.artworkTitle}
*${t("rent.whatsapp.fieldArtist")}:* ${payload.artistName}${specialty}
*${t("rent.whatsapp.fieldDuration")}:* ${payload.months} ${t("rent.whatsapp.monthsUnit")}
*${t("rent.whatsapp.fieldTotal")}:* ${formatIdr(payload.total)}
*${t("rent.whatsapp.fieldPayment")}:* ${payload.paymentMethod}

*${t("rent.whatsapp.fieldApplicant")}:*
*${t("rent.whatsapp.fieldName")}:* ${payload.clientName}
${orgLine}*${t("rent.whatsapp.fieldPhone")}:* ${payload.clientPhone}
*${t("rent.whatsapp.fieldLocation")}:* ${payload.clientAddress}
---------------------------------------
${t("rent.whatsapp.confirmClosing")}`;
}

export function buildInquiryMessage(payload: Omit<RentalWhatsAppPayload, "paymentMethod">, t: TranslateFn) {
  return `*${t("rent.whatsapp.inquiryTitle")}*
---------------------------------------
*${t("rent.whatsapp.fieldArtwork")}:* ${payload.artworkTitle}
*${t("rent.whatsapp.fieldArtist")}:* ${payload.artistName}
*${t("rent.whatsapp.fieldDuration")}:* ${payload.months} ${t("rent.whatsapp.monthsUnit")}
*${t("rent.whatsapp.fieldTotal")}:* ${formatIdr(payload.total)}

*${t("rent.whatsapp.fieldApplicant")}:*
*${t("rent.whatsapp.fieldName")}:* ${payload.clientName}
*${t("rent.whatsapp.fieldOrg")}:* ${payload.orgName ?? "-"}
*${t("rent.whatsapp.fieldPhone")}:* ${payload.clientPhone}
*${t("rent.whatsapp.fieldLocation")}:* ${payload.clientAddress}
---------------------------------------
${t("rent.whatsapp.inquiryClosing")}`;
}

export function openWhatsAppPaymentConfirm(payload: RentalWhatsAppPayload, t: TranslateFn) {
  window.open(buildWhatsAppUrl(buildPaymentConfirmMessage(payload, t)), "_blank", "noopener,noreferrer");
}

export function openWhatsAppInquiry(payload: Omit<RentalWhatsAppPayload, "paymentMethod">, t: TranslateFn) {
  window.open(buildWhatsAppUrl(buildInquiryMessage(payload, t)), "_blank", "noopener,noreferrer");
}
