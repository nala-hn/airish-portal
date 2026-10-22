export interface CorporatePackageApi {
  id: string;
  title: string;
  idealFor: string;
  artworksCountLabel: string;
  rotationPeriodLabel: string;
  basePriceMonthly: number;
  badge: string | null;
  benefits: string[];
  sdgImpactLabel: string | null;
  artworkCount?: number;
  durationMonths?: number;
  isActive: boolean;
  sortOrder: number;
}

export interface CorporatePackageCard {
  id: string;
  title: string;
  idealFor: string;
  artworksCount: string;
  rotationPeriod: string;
  basePriceMonthly: number;
  priceFormatted: string;
  badge?: string;
  benefits: string[];
  sdgImpact: string;
  artworkCount: number;
  durationMonths: number;
}
