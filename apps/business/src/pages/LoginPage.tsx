import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card } from '@orca/ui';
import { useBusinessSession } from '../auth/session';

export default function LoginPage() {
  const navigate = useNavigate();
  const session = useBusinessSession();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSignIn() {
    setError(null);
    setMessage(null);
    try {
      await session.signIn(email, password);
      navigate('/dashboard');
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'Sign in failed.');
    }
  }

  async function handleSignUp() {
    setError(null);
    setMessage(null);
    try {
      await session.signUp(displayName, email, password);
      setMessage('Business account created. Initial access is now available for your own workspace.');
      navigate('/dashboard');
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'Sign up failed.');
    }
  }

  return (
    <Card title="Business Login">
      <div style={{ display: 'grid', gap: '0.75rem', maxWidth: '420px' }}>
        <label>
          Name (for signup)
          <input
            type="text"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder="Business operator name"
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="business@example.com"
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
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Button onClick={() => void handleSignIn()}>Sign In</Button>
          <Button variant="secondary" onClick={() => void handleSignUp()}>
            Create Business Account
          </Button>
        </div>

        {message ? <p>{message}</p> : null}
        {session.message ? <p>{session.message}</p> : null}
        {error ? <p style={{ color: '#b91c1c' }}>{error}</p> : null}
      </div>
    </Card>
  );
}
