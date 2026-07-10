import { useCallback, useEffect, useState } from 'react';
import { Button, Card } from '@orca/ui';
import { getOpsInspectionSnapshot } from '@orca/data-access';
import { useOpsSession } from '../auth/session';

interface OpsSnapshot {
  businesses: unknown[];
  locations: unknown[];
  partners: unknown[];
  requests: unknown[];
  shifts: unknown[];
  bookings: unknown[];
  estimates: unknown[];
  profiles: unknown[];
  policies: unknown[];
}

export default function ShiftsPage() {
  const session = useOpsSession();
  const [snapshot, setSnapshot] = useState<OpsSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSnapshot = useCallback(async () => {
    if (!session.identity) {
      setSnapshot(null);
      setError('Ops session is not available.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await getOpsInspectionSnapshot();
      setSnapshot(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load ops snapshot');
    } finally {
      setIsLoading(false);
    }
  }, [session.identity]);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  const counts = snapshot
    ? [
        ['Businesses', snapshot.businesses.length],
        ['Locations', snapshot.locations.length],
        ['Partners', snapshot.partners.length],
        ['Requests', snapshot.requests.length],
        ['Shifts', snapshot.shifts.length],
        ['Bookings', snapshot.bookings.length],
        ['Estimates', snapshot.estimates.length],
        ['Pricing Profiles', snapshot.profiles.length],
        ['Pricing Policies', snapshot.policies.length]
      ]
    : [];

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <Card title="Ops Inspection Snapshot">
        <p>Read-only overview of workflow and pricing collections for operational inspection.</p>
        <Button variant="secondary" onClick={() => void loadSnapshot()}>
          Refresh Snapshot
        </Button>
        {isLoading ? <p>Loading snapshot...</p> : null}
        {error ? <p style={{ color: '#b91c1c' }}>{error}</p> : null}
        {!isLoading && snapshot ? (
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '0.75rem' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left' }}>Collection</th>
                <th style={{ textAlign: 'left' }}>Sample Count</th>
              </tr>
            </thead>
            <tbody>
              {counts.map(([name, count]) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{String(count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </Card>
    </div>
  );
}
