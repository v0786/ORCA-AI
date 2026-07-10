import { Navigate, useLocation } from 'react-router-dom';
import { Card } from '@orca/ui';
import { useBusinessSession } from './session';

export default function RequireBusinessAuth({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const session = useBusinessSession();

  if (session.loading) {
    return <p>Resolving session...</p>;
  }

  if (session.status === 'unauthenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!session.authenticated || !session.identity) {
    return (
      <Card title="Access Restricted">
        <p>{session.message ?? 'Business access is unavailable for this account.'}</p>
      </Card>
    );
  }

  return <>{children}</>;
}
