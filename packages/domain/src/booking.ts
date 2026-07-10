import type {
  BookingStatus,
  ManpowerRequestRecord,
  RequestStatus,
  ShiftRecord,
  ShiftStatus
} from './models';
import { deriveRequestStatus, deriveShiftStatus } from './pricing';

function isBookableShiftStatus(status: ShiftStatus): boolean {
  return status === 'open' || status === 'partially_filled';
}

export function validateAndComputeBookingTransition(params: {
  shift: ShiftRecord;
  request?: ManpowerRequestRecord | null;
  hasExistingBooking: boolean;
}) {
  const { shift, request, hasExistingBooking } = params;

  if (shift.visibility !== 'public') {
    throw new Error('Shift is not publicly bookable');
  }
  if (!isBookableShiftStatus(shift.status)) {
    throw new Error('Shift is not in a bookable status');
  }
  if (shift.bookedCount >= shift.capacity) {
    throw new Error('Shift capacity is full');
  }
  if (hasExistingBooking) {
    throw new Error('Partner already booked this shift');
  }

  const nextBookedCount = shift.bookedCount + 1;
  if (nextBookedCount > shift.capacity) {
    throw new Error('Shift capacity cannot be exceeded');
  }

  const nextShiftStatus = deriveShiftStatus(shift.capacity, nextBookedCount);
  const requiredCount = request?.requiredCount ?? shift.capacity;
  const nextRequestStatus = deriveRequestStatus(requiredCount, nextBookedCount);

  return {
    nextBookedCount,
    nextShiftStatus,
    nextRequestStatus
  } satisfies {
    nextBookedCount: number;
    nextShiftStatus: ShiftStatus;
    nextRequestStatus: RequestStatus;
  };
}

export function isQualifyingCompletionTransition(currentStatus: BookingStatus): boolean {
  return currentStatus === 'booked';
}
