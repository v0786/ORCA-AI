import { Link } from 'react-router-dom';
import { Card } from '@orca/ui';

interface PageShellProps {
  children: React.ReactNode;
}

export default function PageShell({ children }: PageShellProps) {
  return (
    <div style={{ minHeight: '100vh', padding: '1rem', backgroundColor: '#f8fafc' }}>
      <Card title="ORCA Partner">
        <nav style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <Link to="/">Landing</Link>
          <Link to="/login">Login</Link>
          <Link to="/onboarding">Onboarding</Link>
          <Link to="/home">Home</Link>
          <Link to="/shifts">Shifts</Link>
          <Link to="/earnings">Earnings</Link>
          <Link to="/profile">Profile</Link>
        </nav>
        {children}
      </Card>
    </div>
  );
}
