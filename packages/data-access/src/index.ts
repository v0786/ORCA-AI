import type {
  BookingRecord,
  ManpowerRequestRecord,
  PartnerRole,
  PricingPolicyRecord,
  PropertyPricingProfileRecord,
  PropertySalesEstimateRecord,
  SalesBand,
  ShiftRecord
} from '@orca/domain';
import {
  COLLECTIONS,
  DEFAULT_PRICING_POLICY,
  deriveRequestStatus,
  deriveShiftStatus,
  resolveBookingPricing
} from '@orca/domain';
import { getOrcaFirestore } from '@orca/firebase';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  setDoc,
  where
} from 'firebase/firestore';

function nowIso(): string {
  return new Date().toISOString();
}

function safeTrim(value: string): string {
  return value.trim();
}

export interface DevIdentity {
  actorId: string;
}

export async function listBusinessRequests(businessId: string) {
  const db = getOrcaFirestore();
  const requestsQuery = query(
    collection(db, COLLECTIONS.manpowerRequests),
    where('businessId', '==', businessId),
    orderBy('createdAt', 'desc'),
    limit(25)
  );

  const snapshot = await getDocs(requestsQuery);
  return snapshot.docs.map((entry) => entry.data() as ManpowerRequestRecord);
}

export async function listPublicOpenShifts() {
  const db = getOrcaFirestore();
  const shiftsQuery = query(
    collection(db, COLLECTIONS.shifts),
    where('visibility', '==', 'public'),
    where('status', 'in', ['open', 'partially_filled']),
    orderBy('shiftDate', 'asc'),
    limit(50)
  );

  const snapshot = await getDocs(shiftsQuery);
  return snapshot.docs.map((entry) => entry.data() as ShiftRecord);
}

export async function listPartnerBookings(partnerId: string) {
  const db = getOrcaFirestore();
  const bookingsQuery = query(
    collection(db, COLLECTIONS.bookings),
    where('partnerId', '==', partnerId),
    orderBy('createdAt', 'desc'),
    limit(25)
  );
  const snapshot = await getDocs(bookingsQuery);
  return snapshot.docs.map((entry) => entry.data() as BookingRecord);
}

export async function createManpowerRequest(params: {
  actorId: string;
  businessId: string;
  locationId: string;
  role: PartnerRole;
  requiredCount: number;
  shiftDate: string;
  startTime: string;
  endTime: string;
  timezone: string;
  breakMinutes: number;
  partnerPayMinor: number;
  notes?: string;
  publish: boolean;
}) {
  const db = getOrcaFirestore();
  const createdAt = nowIso();
  const requestRef = doc(collection(db, COLLECTIONS.manpowerRequests));

  const requestData: ManpowerRequestRecord = {
    requestId: requestRef.id,
    businessId: safeTrim(params.businessId),
    locationId: safeTrim(params.locationId),
    createdByActorId: safeTrim(params.actorId),
    role: params.role,
    requiredCount: params.requiredCount,
    shiftDate: safeTrim(params.shiftDate),
    startTime: safeTrim(params.startTime),
    endTime: safeTrim(params.endTime),
    timezone: safeTrim(params.timezone),
    breakMinutes: params.breakMinutes,
    partnerPayMinor: params.partnerPayMinor,
    currency: 'INR',
    status: params.publish ? 'published' : 'draft',
    notes: params.notes ? safeTrim(params.notes) : undefined,
    createdAt,
    updatedAt: createdAt,
    bookedCount: 0
  };

  await setDoc(requestRef, requestData);

  if (!params.publish) {
    return { request: requestData, shift: null };
  }

  const shiftRef = doc(collection(db, COLLECTIONS.shifts));
  const shiftData: ShiftRecord = {
    shiftId: shiftRef.id,
    requestId: requestData.requestId,
    businessId: requestData.businessId,
    locationId: requestData.locationId,
    role: requestData.role,
    shiftDate: requestData.shiftDate,
    startTime: requestData.startTime,
    endTime: requestData.endTime,
    timezone: requestData.timezone,
    breakMinutes: requestData.breakMinutes,
    capacity: requestData.requiredCount,
    bookedCount: 0,
    partnerPayMinor: requestData.partnerPayMinor,
    currency: 'INR',
    status: 'open',
    visibility: 'public',
    createdAt,
    updatedAt: createdAt
  };

  await setDoc(shiftRef, shiftData);
  return { request: requestData, shift: shiftData };
}

export async function bookShiftAtomic(params: { shiftId: string; partnerId: string }) {
  const db = getOrcaFirestore();
  const shiftRef = doc(db, COLLECTIONS.shifts, params.shiftId);
  const bookingId = `${params.shiftId}_${params.partnerId}`;
  const bookingRef = doc(db, COLLECTIONS.bookings, bookingId);
  const now = nowIso();

  return runTransaction(db, async (transaction) => {
    const shiftSnapshot = await transaction.get(shiftRef);
    if (!shiftSnapshot.exists()) {
      throw new Error('Shift not found');
    }

    const shift = shiftSnapshot.data() as ShiftRecord;
    if (shift.visibility !== 'public') {
      throw new Error('Shift is not publicly bookable');
    }
    if (!(shift.status === 'open' || shift.status === 'partially_filled')) {
      throw new Error('Shift is not in a bookable status');
    }
    if (shift.bookedCount >= shift.capacity) {
      throw new Error('Shift capacity is full');
    }

    const existingBooking = await transaction.get(bookingRef);
    if (existingBooking.exists()) {
      throw new Error('Partner already booked this shift');
    }

    const booking: BookingRecord = {
      bookingId,
      shiftId: shift.shiftId,
      requestId: shift.requestId,
      businessId: shift.businessId,
      locationId: shift.locationId,
      partnerId: params.partnerId,
      status: 'booked',
      partnerPayMinor: shift.partnerPayMinor,
      currency: shift.currency,
      bookedAt: now,
      createdAt: now,
      updatedAt: now,
      qualifiesForLaunchPolicy: false
    };

    const nextBookedCount = shift.bookedCount + 1;
    const nextShiftStatus = deriveShiftStatus(shift.capacity, nextBookedCount);

    transaction.set(bookingRef, booking);
    transaction.update(shiftRef, {
      bookedCount: nextBookedCount,
      status: nextShiftStatus,
      updatedAt: now
    });

    const requestRef = doc(db, COLLECTIONS.manpowerRequests, shift.requestId);
    const requestSnapshot = await transaction.get(requestRef);
    if (requestSnapshot.exists()) {
      const request = requestSnapshot.data() as ManpowerRequestRecord;
      const requestStatus = deriveRequestStatus(request.requiredCount, nextBookedCount);
      transaction.update(requestRef, {
        bookedCount: nextBookedCount,
        status: requestStatus,
        updatedAt: now
      });
    }

    return booking;
  });
}

export async function completeBooking(params: { bookingId: string; partnerId: string }) {
  const db = getOrcaFirestore();
  const bookingRef = doc(db, COLLECTIONS.bookings, params.bookingId);

  return runTransaction(db, async (transaction) => {
    const bookingSnapshot = await transaction.get(bookingRef);
    if (!bookingSnapshot.exists()) {
      throw new Error('Booking not found');
    }

    const booking = bookingSnapshot.data() as BookingRecord;
    if (booking.partnerId !== params.partnerId) {
      throw new Error('Booking does not belong to partner');
    }
    if (booking.status !== 'booked') {
      throw new Error('Only booked shifts can be completed');
    }

    const policy = await loadActivePricingPolicy(transaction);
    const profile = await loadPropertyProfile(transaction, booking.businessId, booking.locationId, policy);

    const completedCountBeforeThisCompletion = profile.completedBookingCount;
    const pricingSnapshot = resolveBookingPricing({
      nowIso: nowIso(),
      policy,
      partnerPayMinor: booking.partnerPayMinor,
      salesBand: profile.estimatedSalesBand,
      completedBookingCountBeforeThisCompletion: completedCountBeforeThisCompletion,
      voucherDiscountMinor: 0,
      promoDiscountMinor: 0
    });

    const updatedBooking: Partial<BookingRecord> = {
      status: 'completed',
      completedAt: nowIso(),
      updatedAt: nowIso(),
      qualifiesForLaunchPolicy: true,
      qualifyingCompletedSequence: completedCountBeforeThisCompletion + 1,
      pricingSnapshot
    };

    const completedBookingCount = completedCountBeforeThisCompletion + 1;
    const consumedFreeBookingsCount = Math.min(
      policy.freeCompletedBookingsCount,
      completedBookingCount
    );

    transaction.update(bookingRef, updatedBooking);

    const profileRef = doc(db, COLLECTIONS.propertyPricingProfiles, booking.locationId);
    transaction.set(
      profileRef,
      {
        ...profile,
        completedBookingCount,
        consumedFreeBookingsCount,
        updatedAt: nowIso(),
        lastCalculatedAt: nowIso()
      },
      { merge: true }
    );

    return { bookingId: booking.bookingId, pricingSnapshot, completedBookingCount };
  });
}

export async function submitPropertySalesEstimate(params: {
  bookingId: string;
  partnerId: string;
  selectedSalesBand: SalesBand;
  reasonOptional?: string;
}) {
  const db = getOrcaFirestore();
  const estimateId = `${params.bookingId}_${params.partnerId}`;
  const estimateRef = doc(db, COLLECTIONS.propertySalesEstimates, estimateId);
  const bookingRef = doc(db, COLLECTIONS.bookings, params.bookingId);

  const estimateAndContext = await runTransaction(db, async (transaction) => {
    const existing = await transaction.get(estimateRef);
    if (existing.exists()) {
      throw new Error('Estimate already submitted for this booking by this partner');
    }

    const bookingSnapshot = await transaction.get(bookingRef);
    if (!bookingSnapshot.exists()) {
      throw new Error('Booking not found');
    }

    const booking = bookingSnapshot.data() as BookingRecord;
    if (booking.partnerId !== params.partnerId) {
      throw new Error('Booking does not belong to partner');
    }
    if (booking.status !== 'completed') {
      throw new Error('Only completed bookings are eligible for estimates');
    }

    const reason = params.reasonOptional?.trim();
    if (reason && reason.length > 500) {
      throw new Error('Estimate reason must be 500 characters or fewer');
    }

    const estimate: PropertySalesEstimateRecord = {
      estimateId,
      businessId: booking.businessId,
      locationId: booking.locationId,
      partnerId: booking.partnerId,
      bookingId: booking.bookingId,
      selectedSalesBand: params.selectedSalesBand,
      reasonOptional: reason || undefined,
      submittedAt: nowIso(),
      createdAt: nowIso(),
      estimationVersion: 1
    };

    transaction.set(estimateRef, estimate);

    return {
      estimate,
      businessId: booking.businessId,
      locationId: booking.locationId
    };
  });

  const policy = await loadActivePricingPolicy();
  const profile = await recomputePricingProfile(
    estimateAndContext.businessId,
    estimateAndContext.locationId,
    policy
  );

  return { estimate: estimateAndContext.estimate, profile };
}

async function loadActivePricingPolicy(
  transaction?: Parameters<typeof runTransaction>[1] extends (t: infer T) => any ? T : never
): Promise<PricingPolicyRecord> {
  const db = getOrcaFirestore();

  if (transaction) {
    // Transactions can only read by document reference in the web SDK, so we use
    // a deterministic policy document id and fall back to defaults when missing.
    const policyRef = doc(db, COLLECTIONS.pricingPolicies, DEFAULT_PRICING_POLICY.pricingPolicyId);
    const policySnapshot = await transaction.get(policyRef);
    if (policySnapshot.exists()) {
      const policy = policySnapshot.data() as PricingPolicyRecord;
      if (policy.status === 'active') {
        return policy;
      }
    }
    return DEFAULT_PRICING_POLICY;
  }

  const policySnapshot = await getDocs(
    query(
      collection(db, COLLECTIONS.pricingPolicies),
      where('status', '==', 'active'),
      orderBy('version', 'desc'),
      limit(1)
    )
  );

  if (!policySnapshot.empty) {
    return policySnapshot.docs[0].data() as PricingPolicyRecord;
  }

  return DEFAULT_PRICING_POLICY;
}

async function loadPropertyProfile(
  transaction: Parameters<typeof runTransaction>[1] extends (t: infer T) => any ? T : never,
  businessId: string,
  locationId: string,
  policy: PricingPolicyRecord
): Promise<PropertyPricingProfileRecord> {
  const db = getOrcaFirestore();
  const profileRef = doc(db, COLLECTIONS.propertyPricingProfiles, locationId);
  const snapshot = await transaction.get(profileRef);

  if (snapshot.exists()) {
    return snapshot.data() as PropertyPricingProfileRecord;
  }

  return {
    locationId,
    businessId,
    estimatedSalesBand: null,
    confidenceScore: 0,
    independentEstimateCount: 0,
    pricingStatus: 'insufficient_data',
    activePricingTierId: null,
    lastCalculatedAt: nowIso(),
    updatedAt: nowIso(),
    completedBookingCount: 0,
    consumedFreeBookingsCount: 0,
    pricingPolicyId: policy.pricingPolicyId,
    pricingPolicyVersion: policy.version
  };
}

async function recomputePricingProfile(
  businessId: string,
  locationId: string,
  policy: PricingPolicyRecord
): Promise<PropertyPricingProfileRecord> {
  const db = getOrcaFirestore();
  const estimatesQuery = query(
    collection(db, COLLECTIONS.propertySalesEstimates),
    where('locationId', '==', locationId)
  );
  const estimateSnapshots = await getDocs(estimatesQuery);

  const votesByBand = new Map<SalesBand, Set<string>>();
  for (const entry of estimateSnapshots.docs) {
    const estimate = entry.data() as PropertySalesEstimateRecord;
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

  const confidence = totalVotes > 0 ? leadingCount / totalVotes : 0;

  let pricingStatus: PropertyPricingProfileRecord['pricingStatus'] = 'insufficient_data';
  let activePricingTierId: string | null = null;

  if (totalVotes < policy.minimumIndependentEstimates) {
    pricingStatus = 'insufficient_data';
  } else if (confidence < policy.minimumConfidenceForAutoTier) {
    pricingStatus = 'ops_review_required';
  } else if (!leadingBand) {
    pricingStatus = 'insufficient_data';
  } else {
    const tier = policy.tiers.find(
      (entry: PricingPolicyRecord['tiers'][number]) => entry.salesBandGroup === leadingBand
    );
    if (!tier || tier.restaurantChargeMinor === null || tier.status === 'ops_review_required') {
      pricingStatus = 'ops_review_required';
    } else {
      pricingStatus = 'active';
      activePricingTierId = tier.tierId;
    }
  }

  const profile: PropertyPricingProfileRecord = {
    locationId,
    businessId,
    estimatedSalesBand: leadingBand,
    confidenceScore: Number(confidence.toFixed(4)),
    independentEstimateCount: totalVotes,
    pricingStatus,
    activePricingTierId,
    lastCalculatedAt: nowIso(),
    updatedAt: nowIso(),
    completedBookingCount: 0,
    consumedFreeBookingsCount: 0,
    pricingPolicyId: policy.pricingPolicyId,
    pricingPolicyVersion: policy.version
  };

  const profileRef = doc(db, COLLECTIONS.propertyPricingProfiles, locationId);
  const existingSnapshot = await getDoc(profileRef);
  const existing = !existingSnapshot.exists()
    ? {
        completedBookingCount: 0,
        consumedFreeBookingsCount: 0
      }
    : (existingSnapshot.data() as PropertyPricingProfileRecord);
  profile.completedBookingCount = existing.completedBookingCount;
  profile.consumedFreeBookingsCount = existing.consumedFreeBookingsCount;

  await setDoc(profileRef, profile, { merge: true });
  return profile;
}

export async function getOpsInspectionSnapshot() {
  const db = getOrcaFirestore();

  const [
    businessesSnapshot,
    locationsSnapshot,
    partnersSnapshot,
    requestsSnapshot,
    shiftsSnapshot,
    bookingsSnapshot,
    estimatesSnapshot,
    profilesSnapshot,
    policiesSnapshot
  ] = await Promise.all([
    getDocs(query(collection(db, COLLECTIONS.businesses), limit(20))),
    getDocs(query(collection(db, COLLECTIONS.businessLocations), limit(20))),
    getDocs(query(collection(db, COLLECTIONS.partners), limit(20))),
    getDocs(query(collection(db, COLLECTIONS.manpowerRequests), limit(20))),
    getDocs(query(collection(db, COLLECTIONS.shifts), limit(20))),
    getDocs(query(collection(db, COLLECTIONS.bookings), limit(20))),
    getDocs(query(collection(db, COLLECTIONS.propertySalesEstimates), limit(20))),
    getDocs(query(collection(db, COLLECTIONS.propertyPricingProfiles), limit(20))),
    getDocs(query(collection(db, COLLECTIONS.pricingPolicies), limit(20)))
  ]);

  return {
    businesses: businessesSnapshot.docs.map((d) => d.data()),
    locations: locationsSnapshot.docs.map((d) => d.data()),
    partners: partnersSnapshot.docs.map((d) => d.data()),
    requests: requestsSnapshot.docs.map((d) => d.data()),
    shifts: shiftsSnapshot.docs.map((d) => d.data()),
    bookings: bookingsSnapshot.docs.map((d) => d.data()),
    estimates: estimatesSnapshot.docs.map((d) => d.data()),
    profiles: profilesSnapshot.docs.map((d) => d.data()),
    policies: policiesSnapshot.docs.map((d) => d.data())
  };
}

export async function ensureDefaultPricingPolicy() {
  const db = getOrcaFirestore();
  const activeQuery = query(
    collection(db, COLLECTIONS.pricingPolicies),
    where('status', '==', 'active'),
    orderBy('version', 'desc'),
    limit(1)
  );
  const snapshot = await getDocs(activeQuery);
  if (!snapshot.empty) {
    return snapshot.docs[0].data() as PricingPolicyRecord;
  }

  const created = {
    ...DEFAULT_PRICING_POLICY,
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
  await setDoc(doc(db, COLLECTIONS.pricingPolicies, created.pricingPolicyId), created);
  return created;
}
