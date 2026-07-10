import type {
  BookingPricingSnapshot,
  PricingPolicyRecord,
  PricingResolutionStatus,
  PricingTier,
  SalesBand
} from './models';

export const SALES_BAND_LABELS: Record<SalesBand, string> = {
  below_5_lakh: 'Below INR 5 lakh',
  '5_to_20_lakh': 'INR 5 to 20 lakh',
  '20_to_40_lakh': 'INR 20 to 40 lakh',
  '40_to_60_lakh': 'INR 40 to 60 lakh',
  '60_to_80_lakh': 'INR 60 to 80 lakh',
  '80_lakh_to_1_crore': 'INR 80 lakh to 1 crore',
  above_1_crore: 'Above INR 1 crore',
  not_sure: 'Not sure'
};

export const DEFAULT_PRICING_POLICY: PricingPolicyRecord = {
  pricingPolicyId: 'default-launch-policy-v1',
  name: 'ORCA Launch Pricing Policy',
  version: 1,
  status: 'active',
  currency: 'INR',
  freeCompletedBookingsCount: 2,
  freeBookingScope: 'location',
  minimumIndependentEstimates: 3,
  minimumConfidenceForAutoTier: 0.66,
  tiers: [
    {
      tierId: 'tier-5-to-40',
      salesBandGroup: '20_to_40_lakh',
      anchorPartnerPayMinor: 100000,
      restaurantChargeMinor: 119900,
      currency: 'INR',
      pricingStrategy: 'fixed_at_anchor',
      status: 'active'
    },
    {
      tierId: 'tier-40-to-60',
      salesBandGroup: '40_to_60_lakh',
      anchorPartnerPayMinor: 100000,
      restaurantChargeMinor: 139900,
      currency: 'INR',
      pricingStrategy: 'fixed_at_anchor',
      status: 'active'
    },
    {
      tierId: 'tier-60-to-80',
      salesBandGroup: '60_to_80_lakh',
      anchorPartnerPayMinor: 100000,
      restaurantChargeMinor: 144900,
      currency: 'INR',
      pricingStrategy: 'fixed_at_anchor',
      status: 'active'
    },
    {
      tierId: 'tier-1cr-plus',
      salesBandGroup: 'above_1_crore',
      anchorPartnerPayMinor: 100000,
      restaurantChargeMinor: 159900,
      currency: 'INR',
      pricingStrategy: 'fixed_at_anchor',
      status: 'active'
    },
    {
      tierId: 'tier-below-5-unresolved',
      salesBandGroup: 'below_5_lakh',
      anchorPartnerPayMinor: 100000,
      restaurantChargeMinor: null,
      currency: 'INR',
      pricingStrategy: 'fixed_at_anchor',
      status: 'ops_review_required'
    },
    {
      tierId: 'tier-5-to-20-unresolved',
      salesBandGroup: '5_to_20_lakh',
      anchorPartnerPayMinor: 100000,
      restaurantChargeMinor: null,
      currency: 'INR',
      pricingStrategy: 'fixed_at_anchor',
      status: 'ops_review_required'
    },
    {
      tierId: 'tier-80-to-1cr-unresolved',
      salesBandGroup: '80_lakh_to_1_crore',
      anchorPartnerPayMinor: 100000,
      restaurantChargeMinor: null,
      currency: 'INR',
      pricingStrategy: 'fixed_at_anchor',
      status: 'ops_review_required'
    }
  ],
  createdAt: new Date(0).toISOString(),
  updatedAt: new Date(0).toISOString()
};

export function deriveRequestStatus(requiredCount: number, bookedCount: number) {
  if (bookedCount <= 0) {
    return 'published' as const;
  }

  if (bookedCount < requiredCount) {
    return 'partially_fulfilled' as const;
  }

  return 'fulfilled' as const;
}

export function deriveShiftStatus(capacity: number, bookedCount: number) {
  if (bookedCount <= 0) {
    return 'open' as const;
  }

  if (bookedCount < capacity) {
    return 'partially_filled' as const;
  }

  return 'filled' as const;
}

export function findTier(policy: PricingPolicyRecord, band: SalesBand): PricingTier | null {
  const tier = policy.tiers.find((entry) => entry.salesBandGroup === band);
  return tier ?? null;
}

export function resolveBookingPricing(params: {
  nowIso: string;
  policy: PricingPolicyRecord;
  partnerPayMinor: number;
  salesBand: SalesBand | null;
  completedBookingCountBeforeThisCompletion: number;
  voucherDiscountMinor?: number;
  promoDiscountMinor?: number;
}): BookingPricingSnapshot {
  const {
    nowIso,
    policy,
    partnerPayMinor,
    salesBand,
    completedBookingCountBeforeThisCompletion,
    voucherDiscountMinor = 0,
    promoDiscountMinor = 0
  } = params;

  const qualifyingIndex = completedBookingCountBeforeThisCompletion + 1;
  const isFreeBooking = qualifyingIndex <= policy.freeCompletedBookingsCount;

  let pricingStatus: PricingResolutionStatus = 'insufficient_data';
  let pricingTierId: string | null = null;
  let restaurantBaseChargeMinor = 0;

  if (salesBand) {
    const tier = findTier(policy, salesBand);
    if (tier) {
      pricingTierId = tier.tierId;
      if (tier.restaurantChargeMinor === null) {
        pricingStatus = 'ops_review_required';
      } else if (tier.anchorPartnerPayMinor !== partnerPayMinor) {
        pricingStatus = 'ops_review_required';
      } else {
        restaurantBaseChargeMinor = tier.restaurantChargeMinor;
        pricingStatus = 'active';
      }
    } else {
      pricingStatus = 'ops_review_required';
    }
  }

  const launchFreeDiscountMinor = isFreeBooking ? restaurantBaseChargeMinor : 0;
  const payableBeforeVoucherPromo = restaurantBaseChargeMinor - launchFreeDiscountMinor;
  const finalRestaurantChargeMinor = Math.max(
    0,
    payableBeforeVoucherPromo - voucherDiscountMinor - promoDiscountMinor
  );

  return {
    pricingPolicyId: policy.pricingPolicyId,
    pricingPolicyVersion: policy.version,
    pricingTierId,
    pricingStatus,
    partnerPayMinor,
    restaurantBaseChargeMinor,
    launchFreeDiscountMinor,
    voucherDiscountMinor,
    promoDiscountMinor,
    finalRestaurantChargeMinor,
    orcaGrossRevenueMinor: finalRestaurantChargeMinor - partnerPayMinor,
    currency: policy.currency,
    priceResolvedAt: nowIso,
    discountReason: launchFreeDiscountMinor > 0 ? 'launch_free_booking' : undefined,
    promoCode: null
  };
}
