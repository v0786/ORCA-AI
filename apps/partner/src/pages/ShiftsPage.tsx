import { useCallback, useEffect, useState } from 'react';
import { Button, Card } from '@orca/ui';
import {
  bookShiftAtomic,
  completeBooking,
  listPartnerBookings,
  listPublicOpenShifts,
  submitPropertySalesEstimate
} from '@orca/data-access';
import { SALES_BAND_LABELS, type BookingRecord, type SalesBand, type ShiftRecord } from '@orca/domain';
import { usePartnerSession } from '../auth/session';

const SALES_BAND_OPTIONS: SalesBand[] = [
  'below_5_lakh',
  '5_to_20_lakh',
  '20_to_40_lakh',
  '40_to_60_lakh',
  '60_to_80_lakh',
  '80_lakh_to_1_crore',
  'above_1_crore',
  'not_sure'
];

export default function ShiftsPage() {
  const session = usePartnerSession();
  const [shifts, setShifts] = useState<ShiftRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [selectedBandByBooking, setSelectedBandByBooking] = useState<Record<string, SalesBand>>({});
  const [estimateReasonByBooking, setEstimateReasonByBooking] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!session.identity) {
      setShifts([]);
      setBookings([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const [publicShifts, partnerBookings] = await Promise.all([
        listPublicOpenShifts(),
        listPartnerBookings(session.identity.partnerId)
      ]);

      setShifts(publicShifts);
      setBookings(partnerBookings);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load opportunities');
    } finally {
      setIsLoading(false);
    }
  }, [session.identity]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleBook(shiftId: string) {
    if (!session.identity) {
      setError('Partner session is not available.');
      return;
    }

    setError(null);
    setMessage(null);
    try {
      await bookShiftAtomic({ shiftId, partnerId: session.identity.partnerId });
      setMessage('Booking created.');
      await loadData();
    } catch (bookError) {
      setError(bookError instanceof Error ? bookError.message : 'Booking failed');
    }
  }

  async function handleComplete(bookingId: string) {
    if (!session.identity) {
      setError('Partner session is not available.');
      return;
    }

    setError(null);
    setMessage(null);
    try {
      await completeBooking({ bookingId, partnerId: session.identity.partnerId });
      setMessage('Booking marked completed.');
      await loadData();
    } catch (completeError) {
      setError(completeError instanceof Error ? completeError.message : 'Completion failed');
    }
  }

  async function handleEstimateSubmit(bookingId: string) {
    if (!session.identity) {
      setError('Partner session is not available.');
      return;
    }

    setError(null);
    setMessage(null);
    const selectedSalesBand = selectedBandByBooking[bookingId] ?? 'not_sure';
    const reasonOptional = estimateReasonByBooking[bookingId] ?? '';

    try {
      await submitPropertySalesEstimate({
        bookingId,
        partnerId: session.identity.partnerId,
        selectedSalesBand,
        reasonOptional
      });
      setMessage('Private estimate submitted.');
      await loadData();
    } catch (estimateError) {
      setError(estimateError instanceof Error ? estimateError.message : 'Estimate submission failed');
    }
  }

  const completedBookings = bookings.filter((entry) => entry.status === 'completed');
  const activeBookings = bookings.filter((entry) => entry.status === 'booked');

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <Card title="Public Opportunities">
        {isLoading ? <p>Loading opportunities...</p> : null}
        {!isLoading && shifts.length === 0 ? <p>No public opportunities available.</p> : null}
        {!isLoading && shifts.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>Role</th>
                <th style={{ textAlign: 'left' }}>Date</th>
                <th style={{ textAlign: 'left' }}>Time</th>
                <th style={{ textAlign: 'left' }}>Partner Pay (minor)</th>
                <th style={{ textAlign: 'left' }}>Remaining</th>
                <th style={{ textAlign: 'left' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {shifts.map((shift) => {
                const remaining = Math.max(0, shift.capacity - shift.bookedCount);
                return (
                  <tr key={shift.shiftId}>
                    <td>{shift.role}</td>
                    <td>{shift.shiftDate}</td>
                    <td>{shift.startTime} - {shift.endTime}</td>
                    <td>{shift.partnerPayMinor}</td>
                    <td>{remaining}</td>
                    <td>
                      <Button onClick={() => void handleBook(shift.shiftId)} disabled={remaining === 0}>
                        Book
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : null}
      </Card>

      <Card title="Your Active Bookings">
        {activeBookings.length === 0 ? <p>No active bookings.</p> : null}
        {activeBookings.length > 0 ? (
          <ul>
            {activeBookings.map((booking) => (
              <li key={booking.bookingId}>
                {booking.shiftId} - {booking.status}{' '}
                <Button variant="secondary" onClick={() => void handleComplete(booking.bookingId)}>
                  Mark Completed
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
      </Card>

      <Card title="Private Property Sales Estimate">
        <p>
          Based on your observation, what do you think this property&apos;s approximate monthly sales are?
        </p>
        {completedBookings.length === 0 ? <p>Complete a booking to submit an estimate.</p> : null}
        {completedBookings.map((booking) => {
          const currentBand = selectedBandByBooking[booking.bookingId] ?? 'not_sure';
          const currentReason = estimateReasonByBooking[booking.bookingId] ?? '';

          return (
            <div key={booking.bookingId} style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem', marginTop: '0.75rem' }}>
              <p>Booking: {booking.bookingId}</p>
              <label>
                Sales band
                <select
                  value={currentBand}
                  onChange={(event) =>
                    setSelectedBandByBooking({
                      ...selectedBandByBooking,
                      [booking.bookingId]: event.target.value as SalesBand
                    })
                  }
                >
                  {SALES_BAND_OPTIONS.map((band) => (
                    <option key={band} value={band}>
                      {SALES_BAND_LABELS[band]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Why do you think so? (optional)
                <textarea
                  rows={3}
                  maxLength={500}
                  value={currentReason}
                  onChange={(event) =>
                    setEstimateReasonByBooking({
                      ...estimateReasonByBooking,
                      [booking.bookingId]: event.target.value
                    })
                  }
                />
              </label>
              <Button onClick={() => void handleEstimateSubmit(booking.bookingId)}>
                Submit Estimate
              </Button>
            </div>
          );
        })}
      </Card>

      {message ? <p>{message}</p> : null}
      {error ? <p style={{ color: '#b91c1c' }}>{error}</p> : null}
    </div>
  );
}
