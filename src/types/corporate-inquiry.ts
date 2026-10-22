export interface CreateCorporateInquiryPayload {
  package_id?: string;
  company_name: string;
  pic_name: string;
  phone: string;
  email?: string;
  message?: string;
}
