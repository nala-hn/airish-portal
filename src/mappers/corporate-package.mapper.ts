import { formatIdr } from "@/lib/format-idr";
import type { CorporatePackageApi, CorporatePackageCard } from "@/types/corporate-package";

function parseCount(label: string, fallback = 3): number {
  const match = label.match(/\d+/);
  return match ? parseInt(match[0], 10) : fallback;
}

export function toCorporatePackageCard(row: CorporatePackageApi, priceSuffix: string): CorporatePackageCard {
  return {
    id: row.id,
    title: row.title,
    idealFor: row.idealFor,
    artworksCount: row.artworksCountLabel,
    rotationPeriod: row.rotationPeriodLabel,
    basePriceMonthly: row.basePriceMonthly,
    priceFormatted: `${formatIdr(row.basePriceMonthly)}${priceSuffix}`,
    badge: row.badge ?? undefined,
    benefits: row.benefits ?? [],
    sdgImpact: row.sdgImpactLabel ?? "",
    artworkCount: row.artworkCount ?? parseCount(row.artworksCountLabel, 3),
    durationMonths: row.durationMonths ?? parseCount(row.rotationPeriodLabel, 3),
  };
}
