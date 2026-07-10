import { describe, expect, it } from 'vitest';
import type { ManpowerRequestRecord, ShiftRecord } from './models';
import { validateAndComputeBookingTransition } from './booking';

function baseShift(overrides: Partial<ShiftRecord> = {}): ShiftRecord {
  return {
    shiftId: 'shift-1',
    requestId: 'request-1',
    businessId: 'business-1',
    locationId: 'location-1',
    role: 'steward',
    shiftDate: '2026-07-10',
    startTime: '09:00',
    endTime: '18:00',
    timezone: 'Asia/Kolkata',
    breakMinutes: 30,
    capacity: 2,
    bookedCount: 0,
    partnerPayMinor: 100000,
    currency: 'INR',
    status: 'open',
    visibility: 'public',
    createdAt: '2026-07-10T00:00:00.000Z',
    updatedAt: '2026-07-10T00:00:00.000Z',
    ...overrides
  };
}

function baseRequest(overrides: Partial<ManpowerRequestRecord> = {}): ManpowerRequestRecord {
  return {
    requestId: 'request-1',
    businessId: 'business-1',
    locationId: 'location-1',
    createdByActorId: 'actor-1',
    role: 'steward',
    requiredCount: 2,
    shiftDate: '2026-07-10',
    startTime: '09:00',
    endTime: '18:00',
    timezone: 'Asia/Kolkata',
    breakMinutes: 30,
    partnerPayMinor: 100000,
    currency: 'INR',
    status: 'published',
    createdAt: '2026-07-10T00:00:00.000Z',
    updatedAt: '2026-07-10T00:00:00.000Z',
    bookedCount: 0,
    ...overrides
  };
}

describe('validateAndComputeBookingTransition', () => {
  it('allows a successful booking and increments bookedCount', () => {
    const result = validateAndComputeBookingTransition({
      shift: baseShift(),
      request: baseRequest({ requiredCount: 3 }),
      hasExistingBooking: false
    });

    expect(result.nextBookedCount).toBe(1);
    expect(result.nextShiftStatus).toBe('partially_filled');
  });

  it('rejects duplicate booking for same partner-shift identity', () => {
    expect(() =>
      validateAndComputeBookingTransition({
        shift: baseShift(),
        request: baseRequest(),
        hasExistingBooking: true
      })
    ).toThrow('Partner already booked this shift');
  });

  it('rejects a full shift', () => {
    expect(() =>
      validateAndComputeBookingTransition({
        shift: baseShift({ bookedCount: 2, capacity: 2, status: 'filled' }),
        request: baseRequest(),
        hasExistingBooking: false
      })
    ).toThrow('Shift is not in a bookable status');
  });

  it('rejects a cancelled shift', () => {
    expect(() =>
      validateAndComputeBookingTransition({
        shift: baseShift({ status: 'cancelled' }),
        request: baseRequest(),
        hasExistingBooking: false
      })
    ).toThrow('Shift is not in a bookable status');
  });

  it('rejects a hidden shift', () => {
    expect(() =>
      validateAndComputeBookingTransition({
        shift: baseShift({ visibility: 'hidden' }),
        request: baseRequest(),
        hasExistingBooking: false
      })
    ).toThrow('Shift is not publicly bookable');
  });

  it('marks the final slot as filled', () => {
    const result = validateAndComputeBookingTransition({
      shift: baseShift({ bookedCount: 1, capacity: 2, status: 'partially_filled' }),
      request: baseRequest({ requiredCount: 2 }),
      hasExistingBooking: false
    });

    expect(result.nextBookedCount).toBe(2);
    expect(result.nextShiftStatus).toBe('filled');
  });

  it('sets request to partially_fulfilled before full capacity', () => {
    const result = validateAndComputeBookingTransition({
      shift: baseShift({ bookedCount: 1, capacity: 3, status: 'partially_filled' }),
      request: baseRequest({ requiredCount: 3 }),
      hasExistingBooking: false
    });

    expect(result.nextRequestStatus).toBe('partially_fulfilled');
  });

  it('sets request to fulfilled at required count', () => {
    const result = validateAndComputeBookingTransition({
      shift: baseShift({ bookedCount: 1, capacity: 2, status: 'partially_filled' }),
      request: baseRequest({ requiredCount: 2 }),
      hasExistingBooking: false
    });

    expect(result.nextRequestStatus).toBe('fulfilled');
  });

  it('never allows capacity to exceed limit', () => {
    expect(() =>
      validateAndComputeBookingTransition({
        shift: baseShift({ bookedCount: 2, capacity: 2, status: 'partially_filled' }),
        request: baseRequest({ requiredCount: 2 }),
        hasExistingBooking: false
      })
    ).toThrow('Shift capacity is full');
  });

  it('prevents double success when two partners target one remaining slot in sequence', () => {
    const first = validateAndComputeBookingTransition({
      shift: baseShift({ bookedCount: 0, capacity: 1, status: 'open' }),
      request: baseRequest({ requiredCount: 1 }),
      hasExistingBooking: false
    });
    expect(first.nextBookedCount).toBe(1);
    expect(first.nextShiftStatus).toBe('filled');

    expect(() =>
      validateAndComputeBookingTransition({
        shift: baseShift({ bookedCount: first.nextBookedCount, capacity: 1, status: first.nextShiftStatus }),
        request: baseRequest({ requiredCount: 1 }),
        hasExistingBooking: false
      })
    ).toThrow('Shift is not in a bookable status');
  });
});
