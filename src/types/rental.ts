export interface DurationOption {
  id: string;
  months: number;
  label: string;
  discountPercent: string;
  isActive: boolean;
  sortOrder: number;
}

export interface PaymentMethod {
  id: string;
  type: "qris" | "bank_transfer";
  label: string;
  bankName: string | null;
  accountNumber: string | null;
  accountName: string | null;
  qrisImageUrl: string | null;
  instructions: string | null;
  isActive: boolean;
  sortOrder: number;
}

export interface RentalRecord {
  id: string;
  rentalCode: string;
  customerId: string;
  artworkId: string;
  durationMonths: number;
  discountPercent: string;
  basePrice: number;
  discountAmount: number;
  totalPrice: number;
  status: string;
  recipientName: string;
  recipientPhone: string;
  installAddress: string;
  wantsCuratorInstall: boolean;
  notes: string | null;
  paymentMethodId: string;
  whatsappConfirmedAt: string | null;
  createdAt: string;
}

export interface ConfirmPaymentResult {
  rental: RentalRecord;
  whatsapp_redirect_url: string;
}

export interface CreateRentalPayload {
  artwork_id: string;
  duration_months: number;
  recipient_name: string;
  recipient_phone: string;
  install_address: string;
  wants_curator_install: boolean;
  notes?: string;
  payment_method_id: string;
}

export interface CreateCorporateRentalPayload {
  corporate_package_id: string;
  artwork_ids: string[];
  recipient_name: string;
  recipient_phone: string;
  install_address: string;
  wants_curator_install?: boolean;
  notes?: string;
  payment_method_id: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  gender: string | null;
  birth_date: string | null;
  avatar_url: string | null;
  location: string | null;
  bio: string | null;
}
