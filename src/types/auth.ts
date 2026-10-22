export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
  gender?: "male" | "female";
  birth_date?: string;
  avatar_url?: string;
  location?: string;
  bio?: string;
}

export interface ProfileRentalCard {
  id: string;
  artworkId: string;
  artworkSlug: string;
  artworkTitle: string;
  artworkImage: string;
  artistName: string;
  artistAvatar: string;
  status: "active" | "completed" | "pending_payment" | "cancelled";
  startDate: string;
  endDate: string;
  totalPrice: number;
  priceFormatted: string;
  rentalCode: string;
  rentedAt: string | null;
  durationPackage: string;
  remainingDays: string;
  paymentMethod: string;
  paymentStatus: string;
  shippingStatus: string;
  shippingAddress: string;
  shippingCourier: string;
  esgImpact: string;
}

export interface FavoriteArtworkCard {
  id: string;
  slug: string;
  title: string;
  image: string;
  artistName: string;
  artistAge: number | null;
  status: "available" | "rented" | "on_hold";
}
