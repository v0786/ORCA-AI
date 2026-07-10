import { useCallback, useEffect, useState } from 'react';
import { Button, Card } from '@orca/ui';
import { createManpowerRequest, listBusinessRequests } from '@orca/data-access';
import type { ManpowerRequestRecord, PartnerRole } from '@orca/domain';
import { useBusinessSession } from '../auth/session';

const ROLE_OPTIONS: PartnerRole[] = [
  'trainee',
  'busser',
  'runner',
  'steward',
  'host',
  'hostess',
  'bar_helper',
  'kitchen_helper'
];

interface RequestFormState {
  role: PartnerRole;
  requiredCount: number;
  shiftDate: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  partnerPayMinor: number;
  notes: string;
}

const INITIAL_FORM_STATE: RequestFormState = {
  role: 'steward',
  requiredCount: 5,
  shiftDate: '',
  startTime: '09:00',
  endTime: '18:00',
  breakMinutes: 30,
  partnerPayMinor: 100000,
  notes: ''
};

export default function ShiftsPage() {
  const session = useBusinessSession();
  const [formState, setFormState] = useState<RequestFormState>(INITIAL_FORM_STATE);
  const [requests, setRequests] = useState<ManpowerRequestRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    if (!session.identity) {
      setRequests([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await listBusinessRequests(session.identity.businessId);
      setRequests(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load requests');
    } finally {
      setIsLoading(false);
    }
  }, [session.identity]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  async function submit(publish: boolean) {
    if (!session.identity) {
      setError('Business session is not available.');
      return;
    }

    setError(null);
    setMessage(null);

    try {
      const defaultLocationId =
        session.identity.locationIds[0] ?? `location_${session.identity.businessId}`;

      await createManpowerRequest({
        actorId: session.identity.actorId,
        businessId: session.identity.businessId,
        locationId: defaultLocationId,
        role: formState.role,
        requiredCount: formState.requiredCount,
        shiftDate: formState.shiftDate,
        startTime: formState.startTime,
        endTime: formState.endTime,
        timezone: 'Asia/Kolkata',
        breakMinutes: formState.breakMinutes,
        partnerPayMinor: formState.partnerPayMinor,
        notes: formState.notes,
        publish
      });

      setMessage(publish ? 'Request published and shift created.' : 'Draft request saved.');
      setFormState(INITIAL_FORM_STATE);
      await loadRequests();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to save request');
    }
  }

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <Card title="Create Manpower Request">
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <label>
            Role
            <select
              value={formState.role}
              onChange={(event) => setFormState({ ...formState, role: event.target.value as PartnerRole })}
            >
              {ROLE_OPTIONS.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </label>

          <label>
            Required Partner Count
            <input
              type="number"
              min={1}
              value={formState.requiredCount}
              onChange={(event) =>
                setFormState({ ...formState, requiredCount: Number(event.target.value) || 1 })
              }
            />
          </label>

          <label>
            Shift Date
            <input
              type="date"
              value={formState.shiftDate}
              onChange={(event) => setFormState({ ...formState, shiftDate: event.target.value })}
            />
          </label>

          <label>
            Start Time
            <input
              type="time"
              value={formState.startTime}
              onChange={(event) => setFormState({ ...formState, startTime: event.target.value })}
            />
          </label>

          <label>
            End Time
            <input
              type="time"
              value={formState.endTime}
              onChange={(event) => setFormState({ ...formState, endTime: event.target.value })}
            />
          </label>

          <label>
            Break Minutes
            <input
              type="number"
              min={0}
              value={formState.breakMinutes}
              onChange={(event) =>
                setFormState({ ...formState, breakMinutes: Number(event.target.value) || 0 })
              }
            />
          </label>

          <label>
            Partner Pay Minor (INR paise)
            <input
              type="number"
              min={1}
              value={formState.partnerPayMinor}
              onChange={(event) =>
                setFormState({ ...formState, partnerPayMinor: Number(event.target.value) || 1 })
              }
            />
          </label>

          <label>
            Notes (optional)
            <textarea
              value={formState.notes}
              onChange={(event) => setFormState({ ...formState, notes: event.target.value })}
              rows={3}
            />
          </label>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Button onClick={() => void submit(false)} variant="secondary">
              Save Draft
            </Button>
            <Button onClick={() => void submit(true)}>Publish Request</Button>
          </div>

          {message ? <p>{message}</p> : null}
          {error ? <p style={{ color: '#b91c1c' }}>{error}</p> : null}
        </div>
      </Card>

      <Card title="Fulfillment Overview">
        {isLoading ? <p>Loading requests...</p> : null}
        {!isLoading && requests.length === 0 ? <p>No requests found.</p> : null}
        {!isLoading && requests.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>Role</th>
                <th style={{ textAlign: 'left' }}>Required</th>
                <th style={{ textAlign: 'left' }}>Booked</th>
                <th style={{ textAlign: 'left' }}>Remaining</th>
                <th style={{ textAlign: 'left' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((request) => {
                const remaining = Math.max(0, request.requiredCount - request.bookedCount);
                return (
                  <tr key={request.requestId}>
                    <td>{request.role}</td>
                    <td>{request.requiredCount}</td>
                    <td>{request.bookedCount}</td>
                    <td>{remaining}</td>
                    <td>{request.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : null}
      </Card>
    </div>
  );
}
