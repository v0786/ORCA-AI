import { Link } from 'react-router-dom';
import { Card } from '@orca/ui';
import { useOpsSession } from '../auth/session';

interface PageShellProps {
  children: React.ReactNode;
}

export default function PageShell({ children }: PageShellProps) {
  const session = useOpsSession();

  return (
    <div style={{ minHeight: '100vh', padding: '2rem', backgroundColor: '#e2e8f0' }}>
      <Card title="ORCA Ops">
        <nav style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginBottom: '1rem', alignItems: 'center' }}>
          <Link to="/">Landing</Link>
          <Link to="/login">Login</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/partners">Partners</Link>
          <Link to="/businesses">Businesses</Link>
          <Link to="/shifts">Shifts</Link>
          <Link to="/verifications">Verifications</Link>
          <Link to="/payments">Payments</Link>
          <Link to="/disputes">Disputes</Link>
          <Link to="/support">Support</Link>
          <Link to="/audit-logs">Audit Logs</Link>
          {session.authenticated ? (
            <>
              <span style={{ marginLeft: 'auto' }}>{session.firebaseUser?.email ?? 'Signed in'}</span>
              <button type="button" onClick={() => void session.signOut()}>
                Logout
              </button>
            </>
          ) : null}
        </nav>
        {children}
      </Card>
    </div>
  );
}
