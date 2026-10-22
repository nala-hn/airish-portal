import { computed } from "vue";
import { mockRentals, formatIdr, type RentalRecord } from "@/data/mock";
import { useI18n } from "@/composables/useI18n";

function localizeRental(source: (typeof mockRentals)[number], t: (key: string) => string): RentalRecord {
  return {
    id: source.id,
    artworkId: source.artworkId,
    artworkTitle: t(source.artworkTitleKey),
    artworkImage: source.artworkImage,
    artistName: source.artistName,
    artistAvatar: source.artistAvatar,
    status: source.status,
    startDate: t(source.startDateKey),
    endDate: t(source.endDateKey),
    totalPrice: source.totalPrice,
    priceFormatted: formatIdr(source.totalPrice),
    rentalCode: source.rentalCode,
    durationPackage: t(source.durationPackageKey),
    remainingDays: t(source.remainingDaysKey),
    paymentMethod: t(source.paymentMethodKey),
    paymentStatus: t(source.paymentStatusKey),
    shippingStatus: t(source.shippingStatusKey),
    shippingAddress: t(source.shippingAddressKey),
    shippingCourier: t(source.shippingCourierKey),
    esgImpact: t(source.esgImpactKey),
  };
}

export function useLocalizedRentals() {
  const { t, locale } = useI18n();

  const rentals = computed(() => mockRentals.map((r) => localizeRental(r, t)));
  const activeRentals = computed(() => rentals.value.filter((r) => r.status === "active"));
  const completedRentals = computed(() => rentals.value.filter((r) => r.status === "completed"));

  function getRentalById(id: string) {
    return rentals.value.find((r) => r.id === id);
  }

  return { rentals, activeRentals, completedRentals, getRentalById, locale };
}
