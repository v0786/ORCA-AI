import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User
} from 'firebase/auth';
import {
  bootstrapPartnerAccount,
  resolvePartnerIdentity,
  toPublicAuthErrorMessage,
  touchAccountLastLogin,
  type PartnerIdentityContext
} from '@orca/data-access';
import {
  configureOrcaAuthPersistence,
  connectOrcaAuthEmulator,
  getOrcaAuth
} from '@orca/firebase';

type PartnerSessionStatus =
  | 'loading'
  | 'unauthenticated'
  | 'authenticated'
  | 'profile-missing'
  | 'pending'
  | 'blocked'
  | 'wrong-app'
  | 'error';

interface PartnerSessionValue {
  status: PartnerSessionStatus;
  loading: boolean;
  authenticated: boolean;
  firebaseUser: User | null;
  identity: PartnerIdentityContext | null;
  message: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (displayName: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const PartnerSessionContext = createContext<PartnerSessionValue | null>(null);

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
    if (code === 'auth/email-already-in-use') {
      return 'Email is already in use.';
    }
    if (code === 'auth/weak-password') {
      return 'Password is too weak.';
    }
    if (code === 'auth/network-request-failed') {
      return 'Network error. Please try again.';
    }
  }

  return toPublicAuthErrorMessage(error);
}

function statusFromErrorMessage(message: string): PartnerSessionStatus {
  const value = message.toLowerCase();
  if (value.includes('pending')) {
    return 'pending';
  }
  if (value.includes('blocked') || value.includes('suspended')) {
    return 'blocked';
  }
  if (value.includes('not authorized')) {
    return 'wrong-app';
  }
  if (value.includes('missing')) {
    return 'profile-missing';
  }

  return 'error';
}

export function PartnerSessionProvider({ children }: { children: React.ReactNode }) {
  const auth = useMemo(() => getOrcaAuth(import.meta.env, { appName: 'orca-partner' }), []);
  const [status, setStatus] = useState<PartnerSessionStatus>('loading');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [identity, setIdentity] = useState<PartnerIdentityContext | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const host = import.meta.env.VITE_AUTH_EMULATOR_HOST;
    const port = Number(import.meta.env.VITE_AUTH_EMULATOR_PORT ?? '9099');
    if (import.meta.env.VITE_USE_FIREBASE_AUTH_EMULATOR === 'true' && host && !Number.isNaN(port)) {
      connectOrcaAuthEmulator(host, port, { appName: 'orca-partner' });
    }

    void configureOrcaAuthPersistence(auth, { appName: 'orca-partner' });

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
        const resolved = await resolvePartnerIdentity(user.uid);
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
      await configureOrcaAuthPersistence(auth, { appName: 'orca-partner' });
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  }

  async function signUp(displayName: string, email: string, password: string) {
    setMessage(null);
    try {
      await configureOrcaAuthPersistence(auth, { appName: 'orca-partner' });
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      try {
        await bootstrapPartnerAccount({
          firebaseUid: credential.user.uid,
          email: credential.user.email ?? email,
          displayName: displayName.trim() || 'ORCA Partner'
        });
      } catch (bootstrapError) {
        await credential.user.delete().catch(() => void 0);
        await firebaseSignOut(auth).catch(() => void 0);
        throw bootstrapError;
      }
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  }

  async function signOut() {
    setMessage(null);
    await firebaseSignOut(auth);
  }

  const value: PartnerSessionValue = {
    status,
    loading: status === 'loading',
    authenticated: status === 'authenticated',
    firebaseUser,
    identity,
    message,
    signIn,
    signUp,
    signOut
  };

  return <PartnerSessionContext.Provider value={value}>{children}</PartnerSessionContext.Provider>;
}

export function usePartnerSession() {
  const context = useContext(PartnerSessionContext);
  if (!context) {
    throw new Error('usePartnerSession must be used within PartnerSessionProvider');
  }

  return context;
}
