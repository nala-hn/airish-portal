export interface CheckoutArtworkPurchasePayload {
  artwork_id: string;
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  notes?: string;
  payment_method_id?: string;
}

export interface ArtworkPurchaseRecord {
  id: string;
  orderCode: string;
  customerId: string;
  artworkId: string;
  price: number;
  totalPrice: number;
  status: string;
  recipientName: string;
  recipientPhone: string;
  shippingAddress: string;
  notes?: string | null;
  paymentMethodId?: string | null;
  whatsappConfirmedAt?: string | null;
  verifiedAt?: string | null;
  createdAt: string;
}

export interface CheckoutArtworkPurchaseResult {
  purchase: ArtworkPurchaseRecord;
  payment_method?: {
    id: string;
    type: string;
    label: string;
    bankName?: string | null;
    accountNumber?: string | null;
    accountName?: string | null;
    qrisImageUrl?: string | null;
  } | null;
  whatsapp_redirect_url: string;
  invoice?: {
    id: string;
    invoiceNumber: string;
    status: string;
    totalAmount: number;
  } | null;
}
