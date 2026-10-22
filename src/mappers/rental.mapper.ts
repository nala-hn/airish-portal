import { formatIdr } from "@/lib/format-idr";
import type { ProfileRentalCard } from "@/types/auth";
import type { ArtworkListItem } from "@/types/artwork";
import type { RentalRecord } from "@/types/rental";

function readField<T>(row: Record<string, unknown>, ...keys: string[]): T | undefined {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null) return row[key] as T;
  }
  return undefined;
}

function formatDisplayDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

export function formatShortRentDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(date);
}

function mapUiStatus(status: string): ProfileRentalCard["status"] {
  if (status === "completed") return "completed";
  if (status === "cancelled") return "cancelled";
  if (status === "pending_payment") return "pending_payment";
  if (status === "rejected") return "cancelled";
  return "active";
}

/** Profile "Disewa" tab should not list failed/rejected payment orders. */
export function isHiddenFromProfileRentTab(status: string): boolean {
  return status === "rejected";
}

function remainingDaysLabel(endDate: string | null | undefined): string {
  if (!endDate) return "—";
  const end = new Date(endDate);
  if (Number.isNaN(end.getTime())) return "—";
  const diff = Math.ceil((end.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return "0 hari";
  return `${diff} hari`;
}

function paymentStatusLabel(status: string): string {
  if (status === "active") return "Lunas";
  if (status === "awaiting_verification") return "Menunggu verifikasi";
  if (status === "pending_payment") return "Menunggu pembayaran";
  if (status === "completed") return "Selesai";
  if (status === "cancelled") return "Dibatalkan";
  if (status === "rejected") return "Ditolak";
  return status;
}

export function toProfileRentalCard(
  rental: RentalRecord | Record<string, unknown>,
  artwork?: ArtworkListItem,
  paymentLabel = "—",
): ProfileRentalCard {
  const row = rental as Record<string, unknown>;
  const id = readField<string>(row, "id") ?? "";
  const artworkId = readField<string>(row, "artworkId", "artwork_id") ?? "";
  const statusRaw = readField<string>(row, "status") ?? "pending_payment";
  const durationMonths = readField<number>(row, "durationMonths", "duration_months") ?? 0;
  const totalPrice = readField<number>(row, "totalPrice", "total_price") ?? 0;
  const startDate = readField<string>(row, "startDate", "start_date");
  const endDate = readField<string>(row, "endDate", "end_date");
  const createdAt = readField<string>(row, "createdAt", "created_at");
  const rentedAt = startDate ?? createdAt ?? null;
  const installAddress = readField<string>(row, "installAddress", "install_address") ?? "—";
  const wantsCurator = readField<boolean>(row, "wantsCuratorInstall", "wants_curator_install");
  const rentalType = readField<string>(row, "rentalType", "rental_type");
  const isCorporate = rentalType === "corporate" || Boolean(readField<string>(row, "corporatePackageId", "corporate_package_id"));

  return {
    id,
    artworkId,
    artworkSlug: artwork?.slug ?? "",
    artworkTitle: artwork?.title ?? (isCorporate ? "Paket Rotasi Corporate" : "Karya"),
    artworkImage: artwork?.primaryImageUrl ?? `https://picsum.photos/seed/${artworkId || id}/240/240`,
    artistName: artwork?.artistName ?? "—",
    artistAvatar: artwork?.artistAvatarUrl ?? artwork?.primaryImageUrl ?? "",
    status: mapUiStatus(statusRaw),
    startDate: formatDisplayDate(startDate),
    endDate: formatDisplayDate(endDate),
    totalPrice,
    priceFormatted: formatIdr(totalPrice),
    rentalCode: readField<string>(row, "rentalCode", "rental_code") ?? id,
    rentedAt,
    durationPackage: isCorporate ? `${durationMonths} Bulan • Corporate` : (durationMonths ? `${durationMonths} Bulan` : "—"),
    remainingDays: remainingDaysLabel(endDate),
    paymentMethod: paymentLabel,
    paymentStatus: paymentStatusLabel(statusRaw),
    shippingStatus: statusRaw === "active" ? "Terpasang" : "Menunggu instalasi",
    shippingAddress: installAddress,
    shippingCourier: wantsCurator ? "Kurasi White-Glove Airish" : "Pengiriman standar",
    esgImpact: isCorporate
      ? "Sewa paket korporasi ini mendanai program terapi seni dan pemenuhan target ESG perusahaan."
      : "Dampak sosial dari sewa karya ini mendukung program terapi seni.",
  };
}

export function isActiveRentalStatus(status: string): boolean {
  return status === "active" || status === "awaiting_verification";
}
