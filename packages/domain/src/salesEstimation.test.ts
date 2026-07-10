import { describe, expect, it } from 'vitest';
import type { PropertySalesEstimateRecord } from './models';
import {
  aggregateSalesEstimates,
  validateEstimateSubmissionRules
} from './salesEstimation';
import { DEFAULT_PRICING_POLICY } from './pricing';

function estimate(overrides: Partial<PropertySalesEstimateRecord>): PropertySalesEstimateRecord {
  return {
    estimateId: 'estimate-1',
    businessId: 'business-1',
    locationId: 'location-1',
    partnerId: 'partner-1',
    bookingId: 'booking-1',
    selectedSalesBand: '20_to_40_lakh',
    submittedAt: '2026-07-10T00:00:00.000Z',
    createdAt: '2026-07-10T00:00:00.000Z',
    estimationVersion: 1,
    ...overrides
  };
}

describe('validateEstimateSubmissionRules', () => {
  it('rejects non-completed booking estimate submission', () => {
    expect(() =>
      validateEstimateSubmissionRules({
        alreadySubmitted: false,
        bookingExists: true,
        bookingPartnerId: 'partner-1',
        bookingStatus: 'booked',
        submittingPartnerId: 'partner-1'
      })
    ).toThrow('Only completed bookings are eligible for estimates');
  });

  it('rejects duplicate estimate submission', () => {
    expect(() =>
      validateEstimateSubmissionRules({
        alreadySubmitted: true,
        bookingExists: true,
        bookingPartnerId: 'partner-1',
        bookingStatus: 'completed',
        submittingPartnerId: 'partner-1'
      })
    ).toThrow('Estimate already submitted for this booking by this partner');
  });

  it('accepts missing optional reason', () => {
    const reason = validateEstimateSubmissionRules({
      alreadySubmitted: false,
      bookingExists: true,
      bookingPartnerId: 'partner-1',
      bookingStatus: 'completed',
      submittingPartnerId: 'partner-1',
      reasonOptional: undefined
    });

    expect(reason).toBeUndefined();
  });

  it('rejects reason beyond 500 chars', () => {
    expect(() =>
      validateEstimateSubmissionRules({
        alreadySubmitted: false,
        bookingExists: true,
        bookingPartnerId: 'partner-1',
        bookingStatus: 'completed',
        submittingPartnerId: 'partner-1',
        reasonOptional: 'x'.repeat(501)
      })
    ).toThrow('Estimate reason must be 500 characters or fewer');
  });
});

describe('aggregateSalesEstimates', () => {
  it('excludes not_sure from voting totals', () => {
    const result = aggregateSalesEstimates({
      policy: DEFAULT_PRICING_POLICY,
      estimates: [
        estimate({ estimateId: 'e1', partnerId: 'p1', selectedSalesBand: 'not_sure' }),
        estimate({ estimateId: 'e2', partnerId: 'p2', selectedSalesBand: '40_to_60_lakh' }),
        estimate({ estimateId: 'e3', partnerId: 'p3', selectedSalesBand: '40_to_60_lakh' })
      ]
    });

    expect(result.totalVotes).toBe(2);
    expect(result.leadingBand).toBe('40_to_60_lakh');
  });

  it('computes leading band and confidence correctly', () => {
    const result = aggregateSalesEstimates({
      policy: DEFAULT_PRICING_POLICY,
      estimates: [
        estimate({ estimateId: 'e1', partnerId: 'p1', selectedSalesBand: '40_to_60_lakh' }),
        estimate({ estimateId: 'e2', partnerId: 'p2', selectedSalesBand: '40_to_60_lakh' }),
        estimate({ estimateId: 'e3', partnerId: 'p3', selectedSalesBand: '20_to_40_lakh' })
      ]
    });

    expect(result.leadingBand).toBe('40_to_60_lakh');
    expect(result.confidenceScore).toBeCloseTo(0.6667, 4);
  });

  it('returns insufficient_data for weak evidence', () => {
    const result = aggregateSalesEstimates({
      policy: DEFAULT_PRICING_POLICY,
      estimates: [estimate({ estimateId: 'e1', partnerId: 'p1', selectedSalesBand: '40_to_60_lakh' })]
    });

    expect(result.pricingStatus).toBe('insufficient_data');
  });

  it('returns ops_review_required for unresolved known range policy', () => {
    const result = aggregateSalesEstimates({
      policy: DEFAULT_PRICING_POLICY,
      estimates: [
        estimate({ estimateId: 'e1', partnerId: 'p1', selectedSalesBand: '80_lakh_to_1_crore' }),
        estimate({ estimateId: 'e2', partnerId: 'p2', selectedSalesBand: '80_lakh_to_1_crore' }),
        estimate({ estimateId: 'e3', partnerId: 'p3', selectedSalesBand: '80_lakh_to_1_crore' })
      ]
    });

    expect(result.pricingStatus).toBe('ops_review_required');
    expect(result.activePricingTierId).toBeNull();
  });
});
