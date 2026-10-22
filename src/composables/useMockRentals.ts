import { getArtworkBySlug, durationOptions, formatIdr, type DurationOption } from "@/data/mock";
import { useLocalizedRentals } from "@/composables/useLocalizedRentals";

export function useMockRentals() {
  const { rentals, activeRentals, completedRentals, getRentalById } = useLocalizedRentals();

  function calcPrice(monthly: number, months: number, discountPercent: number) {
    const subtotal = monthly * months;
    const discount = subtotal * (discountPercent / 100);
    return { subtotal, discount, total: subtotal - discount };
  }

  return { mockRentals: rentals, activeRentals, completedRentals, getRentalById, getArtworkBySlug, durationOptions, formatIdr, calcPrice };
}

export type { DurationOption };
