import { computed, ref } from "vue";
import { rentalService } from "@/services/rental.service";
import { artworkService } from "@/services/artwork.service";
import { paymentMethodService } from "@/services/payment-method.service";
import { unwrapArray, unwrapItem, unwrapList } from "@/lib/api-response";
import { extractErrorMessage } from "@/lib/api-error";
import {
  formatShortRentDate,
  isActiveRentalStatus,
  isHiddenFromProfileRentTab,
  toProfileRentalCard,
} from "@/mappers/rental.mapper";
import type { ProfileRentalCard } from "@/types/auth";
import type { ArtworkListItem } from "@/types/artwork";
import type { PaymentMethod, RentalRecord } from "@/types/rental";

function readField<T>(row: Record<string, unknown>, ...keys: string[]): T | undefined {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null) return row[key] as T;
  }
  return undefined;
}

export function useUserRentals() {
  const rentals = ref<ProfileRentalCard[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const activeRentals = computed(() =>
    rentals.value.filter((r) => {
      const raw = r.status === "active";
      return raw;
    }),
  );

  const totalRentCount = computed(() => rentals.value.length);

  const latestRental = computed(() => rentals.value[0] ?? null);

  const lastRentLabel = computed(() => {
    const latest = latestRental.value;
    if (!latest?.rentedAt) return "—";
    return formatShortRentDate(latest.rentedAt);
  });

  async function init() {
    loading.value = true;
    error.value = null;
    try {
      const response = await rentalService.list({ page: 1, limit: 50 });
      const { items } = unwrapList<RentalRecord | Record<string, unknown>>(response);
      const artworkIds = [...new Set(items.map((item) => readField<string>(item as Record<string, unknown>, "artworkId", "artwork_id")).filter(Boolean) as string[])];
      const paymentMethodIds = [...new Set(items.map((item) => readField<string>(item as Record<string, unknown>, "paymentMethodId", "payment_method_id")).filter(Boolean) as string[])];

      const [artworksResponse, paymentMethodsResponse] = await Promise.all([
        artworkIds.length ? artworkService.listByIds(artworkIds) : null,
        paymentMethodIds.length ? paymentMethodService.list() : null,
      ]);

      const artworks = artworksResponse ? unwrapArray<ArtworkListItem>(artworksResponse) : [];
      const artworkById = new Map(artworks.map((item) => [item.id, item]));
      const paymentMethods = paymentMethodsResponse ? unwrapArray<PaymentMethod>(paymentMethodsResponse) : [];
      const paymentById = new Map(paymentMethods.map((item) => [item.id, item.label]));

      rentals.value = items
        .filter((item) => {
          const row = item as Record<string, unknown>;
          const statusRaw = readField<string>(row, "status") ?? "";
          return !isHiddenFromProfileRentTab(statusRaw);
        })
        .map((item) => {
          const row = item as Record<string, unknown>;
          const artworkId = readField<string>(row, "artworkId", "artwork_id") ?? "";
          const paymentMethodId = readField<string>(row, "paymentMethodId", "payment_method_id");
          const statusRaw = readField<string>(row, "status") ?? "";
          const card = toProfileRentalCard(item, artworkById.get(artworkId), paymentMethodId ? paymentById.get(paymentMethodId) ?? "—" : "—");
          if (isActiveRentalStatus(statusRaw)) card.status = "active";
          return card;
        })
        .sort((a, b) => new Date(b.rentedAt ?? 0).getTime() - new Date(a.rentedAt ?? 0).getTime());
    } catch (e) {
      error.value = extractErrorMessage(e, "Gagal memuat riwayat sewa");
      rentals.value = [];
    } finally {
      loading.value = false;
    }
  }

  function getRentalById(id: string): ProfileRentalCard | undefined {
    return rentals.value.find((r) => r.id === id);
  }

  async function fetchRentalById(id: string): Promise<ProfileRentalCard | null> {
    try {
      const response = await rentalService.getById(id);
      const rental = unwrapItem<RentalRecord | Record<string, unknown>>(response);
      const row = rental as Record<string, unknown>;
      const artworkId = readField<string>(row, "artworkId", "artwork_id") ?? "";
      const paymentMethodId = readField<string>(row, "paymentMethodId", "payment_method_id");

      const [artworksResponse, paymentMethodsResponse] = await Promise.all([
        artworkId ? artworkService.listByIds([artworkId]) : null,
        paymentMethodId ? paymentMethodService.list() : null,
      ]);

      const artwork = artworksResponse ? unwrapArray<ArtworkListItem>(artworksResponse)[0] : undefined;
      const paymentMethods = paymentMethodsResponse ? unwrapArray<PaymentMethod>(paymentMethodsResponse) : [];
      const paymentLabel = paymentMethodId
        ? paymentMethods.find((item) => item.id === paymentMethodId)?.label ?? "—"
        : "—";
      const statusRaw = readField<string>(row, "status") ?? "";
      if (isHiddenFromProfileRentTab(statusRaw)) return null;
      const card = toProfileRentalCard(rental, artwork, paymentLabel);
      if (isActiveRentalStatus(statusRaw)) card.status = "active";
      return card;
    } catch {
      return null;
    }
  }

  return {
    rentals,
    activeRentals,
    latestRental,
    totalRentCount,
    lastRentLabel,
    loading,
    error,
    init,
    getRentalById,
    fetchRentalById,
  };
}
