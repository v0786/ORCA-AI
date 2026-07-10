import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card } from '@orca/ui';
import { useOpsSession } from '../auth/session';

export default function LoginPage() {
  const navigate = useNavigate();
  const session = useOpsSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setError(null);
    try {
      await session.signIn(email, password);
      navigate('/dashboard');
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'Sign in failed.');
    }
  }

  return (
    <Card title="Ops Login">
      <div style={{ display: 'grid', gap: '0.75rem', maxWidth: '420px' }}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="ops@example.com"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter password"
          />
        </label>
        <Button onClick={() => void handleSignIn()}>Sign In</Button>
        <p>Ops signup is not available publicly. Access must be pre-provisioned.</p>
        {session.message ? <p>{session.message}</p> : null}
        {error ? <p style={{ color: '#b91c1c' }}>{error}</p> : null}
      </div>
    </Card>
  );
}
