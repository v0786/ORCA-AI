import { describe, expect, it } from 'vitest';
import { DEFAULT_PRICING_POLICY, resolveBookingPricing } from './pricing';
import { isQualifyingCompletionTransition } from './booking';

describe('resolveBookingPricing', () => {
  it('first qualifying completed booking is free to restaurant', () => {
    const snapshot = resolveBookingPricing({
      nowIso: '2026-07-10T00:00:00.000Z',
      policy: DEFAULT_PRICING_POLICY,
      partnerPayMinor: 100000,
      salesBand: '40_to_60_lakh',
      completedBookingCountBeforeThisCompletion: 0
    });

    expect(snapshot.restaurantBaseChargeMinor).toBe(139900);
    expect(snapshot.launchFreeDiscountMinor).toBe(139900);
    expect(snapshot.finalRestaurantChargeMinor).toBe(0);
    expect(snapshot.partnerPayMinor).toBe(100000);
  });

  it('second qualifying completed booking is free to restaurant', () => {
    const snapshot = resolveBookingPricing({
      nowIso: '2026-07-10T00:00:00.000Z',
      policy: DEFAULT_PRICING_POLICY,
      partnerPayMinor: 100000,
      salesBand: '60_to_80_lakh',
      completedBookingCountBeforeThisCompletion: 1
    });

    expect(snapshot.launchFreeDiscountMinor).toBe(144900);
    expect(snapshot.finalRestaurantChargeMinor).toBe(0);
  });

  it('third qualifying completed booking is paid pricing resolution', () => {
    const snapshot = resolveBookingPricing({
      nowIso: '2026-07-10T00:00:00.000Z',
      policy: DEFAULT_PRICING_POLICY,
      partnerPayMinor: 100000,
      salesBand: '20_to_40_lakh',
      completedBookingCountBeforeThisCompletion: 2
    });

    expect(snapshot.launchFreeDiscountMinor).toBe(0);
    expect(snapshot.finalRestaurantChargeMinor).toBe(119900);
    expect(snapshot.pricingStatus).toBe('active');
  });

  it('voucher and promo discounts do not change partner pay', () => {
    const snapshot = resolveBookingPricing({
      nowIso: '2026-07-10T00:00:00.000Z',
      policy: DEFAULT_PRICING_POLICY,
      partnerPayMinor: 100000,
      salesBand: 'above_1_crore',
      completedBookingCountBeforeThisCompletion: 2,
      voucherDiscountMinor: 10000,
      promoDiscountMinor: 5000
    });

    expect(snapshot.partnerPayMinor).toBe(100000);
    expect(snapshot.finalRestaurantChargeMinor).toBe(144900);
  });

  it('final restaurant charge cannot go negative', () => {
    const snapshot = resolveBookingPricing({
      nowIso: '2026-07-10T00:00:00.000Z',
      policy: DEFAULT_PRICING_POLICY,
      partnerPayMinor: 100000,
      salesBand: '40_to_60_lakh',
      completedBookingCountBeforeThisCompletion: 2,
      voucherDiscountMinor: 140000,
      promoDiscountMinor: 1000
    });

    expect(snapshot.finalRestaurantChargeMinor).toBe(0);
  });

  it('orca gross revenue uses restaurant charge minus partner pay for paid bookings', () => {
    const snapshot = resolveBookingPricing({
      nowIso: '2026-07-10T00:00:00.000Z',
      policy: DEFAULT_PRICING_POLICY,
      partnerPayMinor: 100000,
      salesBand: '40_to_60_lakh',
      completedBookingCountBeforeThisCompletion: 2
    });

    expect(snapshot.orcaGrossRevenueMinor).toBe(39900);
  });

  it('unresolved below_5_lakh pricing does not invent a charge', () => {
    const snapshot = resolveBookingPricing({
      nowIso: '2026-07-10T00:00:00.000Z',
      policy: DEFAULT_PRICING_POLICY,
      partnerPayMinor: 100000,
      salesBand: 'below_5_lakh',
      completedBookingCountBeforeThisCompletion: 2
    });

    expect(snapshot.pricingStatus).toBe('ops_review_required');
    expect(snapshot.restaurantBaseChargeMinor).toBe(0);
  });

  it('unresolved 80_lakh_to_1_crore pricing does not invent a charge', () => {
    const snapshot = resolveBookingPricing({
      nowIso: '2026-07-10T00:00:00.000Z',
      policy: DEFAULT_PRICING_POLICY,
      partnerPayMinor: 100000,
      salesBand: '80_lakh_to_1_crore',
      completedBookingCountBeforeThisCompletion: 2
    });

    expect(snapshot.pricingStatus).toBe('ops_review_required');
    expect(snapshot.restaurantBaseChargeMinor).toBe(0);
  });

  it('partner pay different from anchor requires ops review', () => {
    const snapshot = resolveBookingPricing({
      nowIso: '2026-07-10T00:00:00.000Z',
      policy: DEFAULT_PRICING_POLICY,
      partnerPayMinor: 120000,
      salesBand: '40_to_60_lakh',
      completedBookingCountBeforeThisCompletion: 2
    });

    expect(snapshot.pricingStatus).toBe('ops_review_required');
  });

  it('historical booking snapshot remains immutable across policy version changes', () => {
    const historical = resolveBookingPricing({
      nowIso: '2026-07-10T00:00:00.000Z',
      policy: DEFAULT_PRICING_POLICY,
      partnerPayMinor: 100000,
      salesBand: '40_to_60_lakh',
      completedBookingCountBeforeThisCompletion: 2
    });

    const nextPolicy = {
      ...DEFAULT_PRICING_POLICY,
      version: 2,
      tiers: DEFAULT_PRICING_POLICY.tiers.map((tier) =>
        tier.tierId === 'tier-40-to-60' ? { ...tier, restaurantChargeMinor: 149900 } : tier
      )
    };

    const nextSnapshot = resolveBookingPricing({
      nowIso: '2026-07-11T00:00:00.000Z',
      policy: nextPolicy,
      partnerPayMinor: 100000,
      salesBand: '40_to_60_lakh',
      completedBookingCountBeforeThisCompletion: 2
    });

    expect(historical.pricingPolicyVersion).toBe(1);
    expect(historical.restaurantBaseChargeMinor).toBe(139900);
    expect(nextSnapshot.pricingPolicyVersion).toBe(2);
    expect(nextSnapshot.restaurantBaseChargeMinor).toBe(149900);
  });

  it('resolves 5_to_20_lakh at approved 119900 anchor charge', () => {
    const snapshot = resolveBookingPricing({
      nowIso: '2026-07-10T00:00:00.000Z',
      policy: DEFAULT_PRICING_POLICY,
      partnerPayMinor: 100000,
      salesBand: '5_to_20_lakh',
      completedBookingCountBeforeThisCompletion: 2
    });

    expect(snapshot.pricingStatus).toBe('active');
    expect(snapshot.restaurantBaseChargeMinor).toBe(119900);
  });
});

describe('completion qualification', () => {
  it('cancelled or non-booked statuses do not qualify for completion-based free allowance', () => {
    expect(isQualifyingCompletionTransition('booked')).toBe(true);
    expect(isQualifyingCompletionTransition('cancelled_by_partner')).toBe(false);
    expect(isQualifyingCompletionTransition('cancelled_by_business')).toBe(false);
    expect(isQualifyingCompletionTransition('cancelled_by_ops')).toBe(false);
    expect(isQualifyingCompletionTransition('completed')).toBe(false);
  });
});
