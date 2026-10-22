import type { CreateCorporateInquiryPayload } from "@/types/corporate-inquiry";

export type CorporateInquiryFormFieldKey = "company" | "contact" | "pic";

export type CorporateInquiryFormErrors = Partial<Record<CorporateInquiryFormFieldKey, string>>;

export interface CorporateInquiryFormValues {
  company: string;
  contact: string;
  picName: string;
  packageId?: string;
  packageTitle?: string;
}

export interface CorporateInquiryValidationMessages {
  companyMin: string;
  companyMax: string;
  picMin: string;
  picMax: string;
  contactPhone: string;
  contactPhoneOnlyEmail: string;
  contactPhoneMax: string;
  contactEmailInvalid: string;
}

const DEFAULT_MESSAGES: CorporateInquiryValidationMessages = {
  companyMin: "Nama perusahaan minimal 2 karakter",
  companyMax: "Nama perusahaan maksimal 150 karakter",
  picMin: "Lengkapi nama di profil (minimal 2 karakter) sebagai PIC",
  picMax: "Nama PIC maksimal 150 karakter",
  contactPhone: "Kontak harus berisi nomor WhatsApp/telepon (min. 8 digit)",
  contactPhoneOnlyEmail: "Tambahkan nomor WhatsApp/telepon (min. 8 digit)",
  contactPhoneMax: "Nomor telepon maksimal 30 digit",
  contactEmailInvalid: "Format email tidak valid",
};

const EMAIL_RE = /[^\s@]+@[^\s@]+\.[^\s@]+/;

export function parseCorporateContact(contact: string): { phone: string; email?: string } {
  const trimmed = contact.trim();
  const emailMatch = trimmed.match(EMAIL_RE);
  const email = emailMatch?.[0];
  const digits = trimmed.replace(/\D/g, "");
  return { phone: digits, email };
}

export function validateCorporateInquiryForm(
  form: CorporateInquiryFormValues,
  messages: CorporateInquiryValidationMessages = DEFAULT_MESSAGES,
): CorporateInquiryFormErrors {
  const errors: CorporateInquiryFormErrors = {};

  const company = form.company.trim();
  if (company.length < 2) {
    errors.company = messages.companyMin;
  } else if (company.length > 150) {
    errors.company = messages.companyMax;
  }

  const pic = form.picName.trim();
  if (pic.length < 2) {
    errors.pic = messages.picMin;
  } else if (pic.length > 150) {
    errors.pic = messages.picMax;
  }

  const { phone, email } = parseCorporateContact(form.contact);
  if (phone.length < 8) {
    if (email && phone.length === 0) {
      errors.contact = messages.contactPhoneOnlyEmail;
    } else {
      errors.contact = messages.contactPhone;
    }
  } else if (phone.length > 30) {
    errors.contact = messages.contactPhoneMax;
  }

  if (email && !EMAIL_RE.test(email)) {
    errors.contact = messages.contactEmailInvalid;
  }

  return errors;
}

export function hasCorporateInquiryFormErrors(errors: CorporateInquiryFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function buildCorporateInquiryPayload(form: CorporateInquiryFormValues): CreateCorporateInquiryPayload {
  const { phone, email } = parseCorporateContact(form.contact);
  const payload: CreateCorporateInquiryPayload = {
    company_name: form.company.trim(),
    pic_name: form.picName.trim(),
    phone,
  };

  if (form.packageId) {
    payload.package_id = form.packageId;
  }
  if (email) {
    payload.email = email;
  }
  if (form.packageTitle?.trim()) {
    payload.message = `Minat paket: ${form.packageTitle.trim()}`;
  }

  return payload;
}
