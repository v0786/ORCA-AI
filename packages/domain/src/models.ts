export type CurrencyCode = 'INR';

export type OrcaAccountType = 'partner' | 'business' | 'ops';
export type OrcaAccountStatus = 'pending' | 'active' | 'suspended' | 'blocked';

export interface OrcaAccountRecord {
  accountId: string;
  firebaseUid: string;
  email: string;
  emailNormalized: string;
  displayName: string;
  accountType: OrcaAccountType;
  status: OrcaAccountStatus;
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string;
}

export type BusinessMembershipRole = 'owner' | 'manager';
export type BusinessMembershipStatus = 'pending' | 'active' | 'suspended' | 'revoked';

export interface BusinessMembershipRecord {
  membershipId: string;
  accountId: string;
  businessId: string;
  locationIds: string[];
  role: BusinessMembershipRole;
  status: BusinessMembershipStatus;
  createdAt: string;
  updatedAt: string;
}

export type OpsActorStatus = 'active' | 'suspended';

export interface OpsActorRecord {
  opsActorId: string;
  accountId: string;
  status: OpsActorStatus;
  createdAt: string;
  updatedAt: string;
}

export type BusinessStatus = 'pending_review' | 'active' | 'suspended' | 'blocked';

export interface BusinessRecord {
  businessId: string;
  legalName: string;
  displayName: string;
  status: BusinessStatus;
  createdAt: string;
  updatedAt: string;
}

export type LocationStatus = 'active' | 'inactive';

export interface BusinessLocationRecord {
  locationId: string;
  businessId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  timezone: string;
  status: LocationStatus;
  createdAt: string;
  updatedAt: string;
}

export type PartnerRole =
  | 'trainee'
  | 'busser'
  | 'runner'
  | 'steward'
  | 'host'
  | 'hostess'
  | 'bar_helper'
  | 'kitchen_helper';

export type PartnerStatus = 'active' | 'occupied' | 'blocked' | 'inactive';
export type PartnerVerificationStatus = 'pending' | 'under_review' | 'verified' | 'rejected';

export interface PartnerRecord {
  partnerId: string;
  accountId?: string;
  displayName: string;
  primaryRole: PartnerRole;
  status: PartnerStatus;
  verificationStatus: PartnerVerificationStatus;
  createdAt: string;
  updatedAt: string;
}

export type RequestStatus =
  | 'draft'
  | 'published'
  | 'partially_fulfilled'
  | 'fulfilled'
  | 'cancelled'
  | 'closed';

export interface ManpowerRequestRecord {
  requestId: string;
  businessId: string;
  locationId: string;
  createdByActorId: string;
  role: PartnerRole;
  requiredCount: number;
  shiftDate: string;
  startTime: string;
  endTime: string;
  timezone: string;
  breakMinutes: number;
  partnerPayMinor: number;
  currency: CurrencyCode;
  status: RequestStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  bookedCount: number;
}

export type ShiftStatus = 'draft' | 'open' | 'partially_filled' | 'filled' | 'cancelled' | 'completed';
export type ShiftVisibility = 'public' | 'restricted' | 'hidden';

export interface ShiftRecord {
  shiftId: string;
  requestId: string;
  businessId: string;
  locationId: string;
  role: PartnerRole;
  shiftDate: string;
  startTime: string;
  endTime: string;
  timezone: string;
  breakMinutes: number;
  capacity: number;
  bookedCount: number;
  partnerPayMinor: number;
  currency: CurrencyCode;
  status: ShiftStatus;
  visibility: ShiftVisibility;
  createdAt: string;
  updatedAt: string;
}

export type BookingStatus =
  | 'booked'
  | 'cancelled_by_partner'
  | 'cancelled_by_business'
  | 'cancelled_by_ops'
  | 'completed'
  | 'no_show';

export type PricingResolutionStatus = 'insufficient_data' | 'estimated' | 'ops_review_required' | 'active';

export interface BookingPricingSnapshot {
  pricingPolicyId: string;
  pricingPolicyVersion: number;
  pricingTierId: string | null;
  pricingStatus: PricingResolutionStatus;
  partnerPayMinor: number;
  restaurantBaseChargeMinor: number;
  launchFreeDiscountMinor: number;
  voucherDiscountMinor: number;
  promoDiscountMinor: number;
  finalRestaurantChargeMinor: number;
  orcaGrossRevenueMinor: number;
  currency: CurrencyCode;
  priceResolvedAt: string;
  discountReason?: 'launch_free_booking';
  promoCode?: string | null;
}

export interface BookingRecord {
  bookingId: string;
  shiftId: string;
  requestId: string;
  businessId: string;
  locationId: string;
  partnerId: string;
  status: BookingStatus;
  partnerPayMinor: number;
  currency: CurrencyCode;
  bookedAt: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  qualifiesForLaunchPolicy: boolean;
  qualifyingCompletedSequence?: number;
  pricingSnapshot?: BookingPricingSnapshot;
}

export type SalesBand =
  | 'below_5_lakh'
  | '5_to_20_lakh'
  | '20_to_40_lakh'
  | '40_to_60_lakh'
  | '60_to_80_lakh'
  | '80_lakh_to_1_crore'
  | 'above_1_crore'
  | 'not_sure';

export interface PropertySalesEstimateRecord {
  estimateId: string;
  businessId: string;
  locationId: string;
  partnerId: string;
  bookingId: string;
  selectedSalesBand: SalesBand;
  reasonOptional?: string;
  submittedAt: string;
  createdAt: string;
  estimationVersion: number;
}

export type PricingPolicyStatus = 'draft' | 'active' | 'retired';
export type FreeBookingScope = 'location' | 'business';

export interface PricingTier {
  tierId: string;
  salesBandGroup: SalesBand;
  anchorPartnerPayMinor: number;
  restaurantChargeMinor: number | null;
  currency: CurrencyCode;
  pricingStrategy: 'fixed_at_anchor';
  status: 'active' | 'ops_review_required';
}

export interface PricingPolicyRecord {
  pricingPolicyId: string;
  name: string;
  version: number;
  status: PricingPolicyStatus;
  currency: CurrencyCode;
  freeCompletedBookingsCount: number;
  freeBookingScope: FreeBookingScope;
  minimumIndependentEstimates: number;
  minimumConfidenceForAutoTier: number;
  tiers: PricingTier[];
  createdAt: string;
  updatedAt: string;
}

export interface PropertyPricingProfileRecord {
  locationId: string;
  businessId: string;
  estimatedSalesBand: SalesBand | null;
  confidenceScore: number;
  independentEstimateCount: number;
  pricingStatus: PricingResolutionStatus;
  activePricingTierId: string | null;
  lastCalculatedAt: string;
  updatedAt: string;
  completedBookingCount: number;
  consumedFreeBookingsCount: number;
  pricingPolicyId: string;
  pricingPolicyVersion: number;
}
