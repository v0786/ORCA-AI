import type {
  PricingPolicyRecord,
  PricingResolutionStatus,
  PropertySalesEstimateRecord,
  SalesBand
} from './models';

export function validateEstimateSubmissionRules(params: {
  alreadySubmitted: boolean;
  bookingExists: boolean;
  bookingPartnerId: string;
  bookingStatus: string;
  submittingPartnerId: string;
  reasonOptional?: string;
}) {
  const {
    alreadySubmitted,
    bookingExists,
    bookingPartnerId,
    bookingStatus,
    submittingPartnerId,
    reasonOptional
  } = params;

  if (alreadySubmitted) {
    throw new Error('Estimate already submitted for this booking by this partner');
  }
  if (!bookingExists) {
    throw new Error('Booking not found');
  }
  if (bookingPartnerId !== submittingPartnerId) {
    throw new Error('Booking does not belong to partner');
  }
  if (bookingStatus !== 'completed') {
    throw new Error('Only completed bookings are eligible for estimates');
  }

  const reason = reasonOptional?.trim();
  if (reason && reason.length > 500) {
    throw new Error('Estimate reason must be 500 characters or fewer');
  }

  return reason || undefined;
}

export function aggregateSalesEstimates(params: {
  estimates: PropertySalesEstimateRecord[];
  policy: PricingPolicyRecord;
}) {
  const { estimates, policy } = params;

  const votesByBand = new Map<SalesBand, Set<string>>();
  for (const estimate of estimates) {
    if (estimate.selectedSalesBand === 'not_sure') {
      continue;
    }

    const current = votesByBand.get(estimate.selectedSalesBand) ?? new Set<string>();
    current.add(estimate.partnerId);
    votesByBand.set(estimate.selectedSalesBand, current);
  }

  let totalVotes = 0;
  let leadingBand: SalesBand | null = null;
  let leadingCount = 0;

  for (const [band, voters] of votesByBand.entries()) {
    const count = voters.size;
    totalVotes += count;
    if (count > leadingCount) {
      leadingCount = count;
      leadingBand = band;
    }
  }

  const confidenceScore = totalVotes > 0 ? Number((leadingCount / totalVotes).toFixed(4)) : 0;
  let pricingStatus: PricingResolutionStatus = 'insufficient_data';
  let activePricingTierId: string | null = null;

  if (totalVotes < policy.minimumIndependentEstimates) {
    pricingStatus = 'insufficient_data';
  } else if (confidenceScore < policy.minimumConfidenceForAutoTier) {
    pricingStatus = 'ops_review_required';
  } else if (!leadingBand) {
    pricingStatus = 'insufficient_data';
  } else {
    const tier = policy.tiers.find((entry) => entry.salesBandGroup === leadingBand);
    if (!tier || tier.restaurantChargeMinor === null || tier.status === 'ops_review_required') {
      pricingStatus = 'ops_review_required';
    } else {
      pricingStatus = 'active';
      activePricingTierId = tier.tierId;
    }
  }

  return {
    leadingBand,
    totalVotes,
    confidenceScore,
    pricingStatus,
    activePricingTierId
  };
}
