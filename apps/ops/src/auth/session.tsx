import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User
} from 'firebase/auth';
import {
  resolveOpsIdentity,
  toPublicAuthErrorMessage,
  touchAccountLastLogin,
  type OpsIdentityContext
} from '@orca/data-access';
import {
  configureOrcaAuthPersistence,
  connectOrcaAuthEmulator,
  getOrcaAuth
} from '@orca/firebase';

type OpsSessionStatus =
  | 'loading'
  | 'unauthenticated'
  | 'authenticated'
  | 'denied'
  | 'blocked'
  | 'wrong-app'
  | 'error';

interface OpsSessionValue {
  status: OpsSessionStatus;
  loading: boolean;
  authenticated: boolean;
  firebaseUser: User | null;
  identity: OpsIdentityContext | null;
  message: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const OpsSessionContext = createContext<OpsSessionValue | null>(null);

function mapFirebaseAuthError(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof (error as { code?: unknown }).code === 'string'
  ) {
    const code = (error as { code: string }).code;
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
      return 'Invalid email or password.';
    }
    if (code === 'auth/user-disabled') {
      return 'This account is disabled.';
    }
    if (code === 'auth/network-request-failed') {
      return 'Network error. Please try again.';
    }
  }

  return toPublicAuthErrorMessage(error);
}

function statusFromErrorMessage(message: string): OpsSessionStatus {
  const value = message.toLowerCase();
  if (value.includes('blocked') || value.includes('suspended')) {
    return 'blocked';
  }
  if (value.includes('not authorized')) {
    return 'wrong-app';
  }
  if (value.includes('ops access')) {
    return 'denied';
  }

  return 'error';
}

export function OpsSessionProvider({ children }: { children: React.ReactNode }) {
  const auth = useMemo(() => getOrcaAuth(import.meta.env, { appName: 'orca-ops' }), []);
  const [status, setStatus] = useState<OpsSessionStatus>('loading');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [identity, setIdentity] = useState<OpsIdentityContext | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const host = import.meta.env.VITE_AUTH_EMULATOR_HOST;
    const port = Number(import.meta.env.VITE_AUTH_EMULATOR_PORT ?? '9099');
    if (import.meta.env.VITE_USE_FIREBASE_AUTH_EMULATOR === 'true' && host && !Number.isNaN(port)) {
      connectOrcaAuthEmulator(host, port, { appName: 'orca-ops' });
    }

    void configureOrcaAuthPersistence(auth, { appName: 'orca-ops' });

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setFirebaseUser(null);
        setIdentity(null);
        setMessage(null);
        setStatus('unauthenticated');
        return;
      }

      setFirebaseUser(user);
      setStatus('loading');

      try {
        const resolved = await resolveOpsIdentity(user.uid);
        await touchAccountLastLogin(user.uid);
        setIdentity(resolved);
        setMessage(null);
        setStatus('authenticated');
      } catch (error) {
        const publicMessage = toPublicAuthErrorMessage(error);
        setIdentity(null);
        setMessage(publicMessage);
        setStatus(statusFromErrorMessage(publicMessage));
      }
    });

    return () => unsub();
  }, [auth]);

  async function signIn(email: string, password: string) {
    setMessage(null);
    try {
      await configureOrcaAuthPersistence(auth, { appName: 'orca-ops' });
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  }

  async function signOut() {
    setMessage(null);
    await firebaseSignOut(auth);
  }

  const value: OpsSessionValue = {
    status,
    loading: status === 'loading',
    authenticated: status === 'authenticated',
    firebaseUser,
    identity,
    message,
    signIn,
    signOut
  };

  return <OpsSessionContext.Provider value={value}>{children}</OpsSessionContext.Provider>;
}

export function useOpsSession() {
  const context = useContext(OpsSessionContext);
  if (!context) {
    throw new Error('useOpsSession must be used within OpsSessionProvider');
  }

  return context;
}
