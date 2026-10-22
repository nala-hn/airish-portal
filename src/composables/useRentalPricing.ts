import { durationOptions, formatIdr, type DurationOption } from "@/data/mock";

export function getDurationOption(months: number): DurationOption {
  return durationOptions.find((d) => d.months === months) ?? durationOptions[0]!;
}

export function calcRentalPricing(priceMonthly: number, months: number) {
  const opt = getDurationOption(months);
  const subtotal = priceMonthly * months;
  const discount = Math.round(subtotal * (opt.discountPercent / 100));
  const total = subtotal - discount;
  return { ...opt, subtotal, discount, total, totalFormatted: formatIdr(total) };
}

export function monthlyRateWithDiscount(priceMonthly: number, discountPercent: number) {
  return Math.round(priceMonthly * (1 - discountPercent / 100));
}
