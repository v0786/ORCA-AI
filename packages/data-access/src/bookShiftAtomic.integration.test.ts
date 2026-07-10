import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  setDoc,
  where,
  collection
} from 'firebase/firestore';
import { COLLECTIONS } from '@orca/domain';
import {
  __resetOrcaFirestoreForTests,
  connectOrcaFirestoreEmulator,
  getOrcaFirestore
} from '@orca/firebase';
import { bookShiftAtomic } from './index';

const projectId = 'orca-local-test';
let seededRequestId: string | null = null;
let seededShiftId: string | null = null;
const seededBookingIds = new Set<string>();

function requireEmulatorHost() {
  const hostValue = process.env.FIRESTORE_EMULATOR_HOST;
  if (!hostValue) {
    throw new Error(
      'FIRESTORE_EMULATOR_HOST is not set. Run integration tests with "npm run test:integration".'
    );
  }

  const [host, portRaw] = hostValue.split(':');
  const port = Number(portRaw);
  if (!host || Number.isNaN(port)) {
    throw new Error(`Invalid FIRESTORE_EMULATOR_HOST value: ${hostValue}`);
  }

  return { host, port };
}

beforeAll(async () => {
  const { host, port } = requireEmulatorHost();
  const firebaseEnv = {
    VITE_FIREBASE_API_KEY: 'demo-api-key',
    VITE_FIREBASE_AUTH_DOMAIN: 'localhost',
    VITE_FIREBASE_PROJECT_ID: projectId,
    VITE_FIREBASE_STORAGE_BUCKET: 'demo-bucket',
    VITE_FIREBASE_MESSAGING_SENDER_ID: 'demo-sender-id',
    VITE_FIREBASE_APP_ID: 'demo-app-id'
  };

  __resetOrcaFirestoreForTests();
  getOrcaFirestore(firebaseEnv);
  connectOrcaFirestoreEmulator(host, port);
});

afterAll(async () => {
  __resetOrcaFirestoreForTests();
});

beforeEach(async () => {
  requireEmulatorHost();
  seededRequestId = null;
  seededShiftId = null;
  seededBookingIds.clear();
});

afterEach(async () => {
  const db = getFirestore();

  for (const bookingId of seededBookingIds) {
    await deleteDoc(doc(db, COLLECTIONS.bookings, bookingId));
  }

  if (seededShiftId) {
    await deleteDoc(doc(db, COLLECTIONS.shifts, seededShiftId));
  }

  if (seededRequestId) {
    await deleteDoc(doc(db, COLLECTIONS.manpowerRequests, seededRequestId));
  }
});

async function seedRequestAndShift(params: {
  requestId: string;
  shiftId: string;
  bookedCount: number;
  capacity: number;
  requestRequiredCount?: number;
}) {
  const db = getFirestore();
  const now = new Date().toISOString();
  const requestRequiredCount = params.requestRequiredCount ?? params.capacity;
  seededRequestId = params.requestId;
  seededShiftId = params.shiftId;

  await setDoc(doc(db, COLLECTIONS.manpowerRequests, params.requestId), {
    requestId: params.requestId,
    businessId: 'business-integration',
    locationId: 'location-integration',
    createdByActorId: 'actor-integration',
    role: 'steward',
    requiredCount: requestRequiredCount,
    shiftDate: '2026-07-10',
    startTime: '09:00',
    endTime: '18:00',
    timezone: 'Asia/Kolkata',
    breakMinutes: 30,
    partnerPayMinor: 100000,
    currency: 'INR',
    status: params.bookedCount >= requestRequiredCount ? 'fulfilled' : 'partially_fulfilled',
    createdAt: now,
    updatedAt: now,
    bookedCount: params.bookedCount
  });

  await setDoc(doc(db, COLLECTIONS.shifts, params.shiftId), {
    shiftId: params.shiftId,
    requestId: params.requestId,
    businessId: 'business-integration',
    locationId: 'location-integration',
    role: 'steward',
    shiftDate: '2026-07-10',
    startTime: '09:00',
    endTime: '18:00',
    timezone: 'Asia/Kolkata',
    breakMinutes: 30,
    capacity: params.capacity,
    bookedCount: params.bookedCount,
    partnerPayMinor: 100000,
    currency: 'INR',
    status: params.bookedCount >= params.capacity ? 'filled' : 'partially_filled',
    visibility: 'public',
    createdAt: now,
    updatedAt: now
  });
}

describe('bookShiftAtomic Firestore emulator integration', () => {
  it('allows only one success when two partners race for one final slot', async () => {
    const requestId = `request-race-${Date.now()}`;
    const shiftId = `shift-race-${Date.now()}`;
    await seedRequestAndShift({ requestId, shiftId, bookedCount: 4, capacity: 5 });

    const [resultA, resultB] = await Promise.allSettled([
      bookShiftAtomic({ shiftId, partnerId: 'partner-A' }),
      bookShiftAtomic({ shiftId, partnerId: 'partner-B' })
    ]);
    seededBookingIds.add(`${shiftId}_partner-A`);
    seededBookingIds.add(`${shiftId}_partner-B`);

    const outcomes = [resultA, resultB];
    const successCount = outcomes.filter((entry) => entry.status === 'fulfilled').length;
    const failureCount = outcomes.filter((entry) => entry.status === 'rejected').length;

    expect(successCount).toBe(1);
    expect(failureCount).toBe(1);

    const db = getFirestore();
    const shiftSnapshot = await getDoc(doc(db, COLLECTIONS.shifts, shiftId));
    expect(shiftSnapshot.exists()).toBe(true);
    const shift = shiftSnapshot.data() as { bookedCount: number; status: string };
    expect(shift.bookedCount).toBe(5);
    expect(shift.status).toBe('filled');

    const requestSnapshot = await getDoc(doc(db, COLLECTIONS.manpowerRequests, requestId));
    expect(requestSnapshot.exists()).toBe(true);
    const request = requestSnapshot.data() as { bookedCount: number; status: string };
    expect(request.bookedCount).toBe(5);
    expect(request.status).toBe('fulfilled');

    const bookingDocs = await getDocs(
      query(collection(db, COLLECTIONS.bookings), where('shiftId', '==', shiftId))
    );
    expect(bookingDocs.size).toBe(1);

    const aDoc = await getDoc(doc(db, COLLECTIONS.bookings, `${shiftId}_partner-A`));
    const bDoc = await getDoc(doc(db, COLLECTIONS.bookings, `${shiftId}_partner-B`));
    expect([aDoc.exists(), bDoc.exists()].filter(Boolean).length).toBe(1);
  });

  it('prevents duplicate concurrent attempts from the same partner', async () => {
    const requestId = `request-dup-${Date.now()}`;
    const shiftId = `shift-dup-${Date.now()}`;
    await seedRequestAndShift({ requestId, shiftId, bookedCount: 4, capacity: 5 });

    const [resultA, resultB] = await Promise.allSettled([
      bookShiftAtomic({ shiftId, partnerId: 'partner-dup' }),
      bookShiftAtomic({ shiftId, partnerId: 'partner-dup' })
    ]);
    seededBookingIds.add(`${shiftId}_partner-dup`);

    const outcomes = [resultA, resultB];
    const successCount = outcomes.filter((entry) => entry.status === 'fulfilled').length;
    const failureCount = outcomes.filter((entry) => entry.status === 'rejected').length;

    expect(successCount).toBe(1);
    expect(failureCount).toBe(1);

    const db = getFirestore();
    const bookingDoc = await getDoc(doc(db, COLLECTIONS.bookings, `${shiftId}_partner-dup`));
    expect(bookingDoc.exists()).toBe(true);

    const bookingDocs = await getDocs(
      query(collection(db, COLLECTIONS.bookings), where('shiftId', '==', shiftId))
    );
    expect(bookingDocs.size).toBe(1);

    const shiftSnapshot = await getDoc(doc(db, COLLECTIONS.shifts, shiftId));
    const shift = shiftSnapshot.data() as { bookedCount: number; status: string };
    expect(shift.bookedCount).toBe(5);
    expect(shift.status).toBe('filled');
  });
});
