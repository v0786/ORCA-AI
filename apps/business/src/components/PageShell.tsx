import { Link } from 'react-router-dom';
import { Card } from '@orca/ui';
import { useBusinessSession } from '../auth/session';

interface PageShellProps {
  children: React.ReactNode;
}

export default function PageShell({ children }: PageShellProps) {
  const session = useBusinessSession();

  return (
    <div style={{ minHeight: '100vh', padding: '1.5rem', backgroundColor: '#f1f5f9' }}>
      <Card title="ORCA Business">
        <nav style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem', alignItems: 'center' }}>
          <Link to="/">Landing</Link>
          <Link to="/login">Login</Link>
          <Link to="/onboarding">Onboarding</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/branches">Branches</Link>
          <Link to="/shifts">Shifts</Link>
          <Link to="/partners">Partners</Link>
          <Link to="/reports">Reports</Link>
          <Link to="/settings">Settings</Link>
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
