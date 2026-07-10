import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User
} from 'firebase/auth';
import {
  bootstrapBusinessAccount,
  resolveBusinessIdentity,
  toPublicAuthErrorMessage,
  touchAccountLastLogin,
  type BusinessIdentityContext
} from '@orca/data-access';
import {
  configureOrcaAuthPersistence,
  connectOrcaAuthEmulator,
  getOrcaAuth
} from '@orca/firebase';

type BusinessSessionStatus =
  | 'loading'
  | 'unauthenticated'
  | 'authenticated'
  | 'membership-missing'
  | 'pending'
  | 'blocked'
  | 'wrong-app'
  | 'error';

interface BusinessSessionValue {
  status: BusinessSessionStatus;
  loading: boolean;
  authenticated: boolean;
  firebaseUser: User | null;
  identity: BusinessIdentityContext | null;
  message: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (displayName: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const BusinessSessionContext = createContext<BusinessSessionValue | null>(null);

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

function statusFromErrorMessage(message: string): BusinessSessionStatus {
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
  if (value.includes('business access')) {
    return 'membership-missing';
  }

  return 'error';
}

export function BusinessSessionProvider({ children }: { children: React.ReactNode }) {
  const auth = useMemo(() => getOrcaAuth(import.meta.env, { appName: 'orca-business' }), []);
  const [status, setStatus] = useState<BusinessSessionStatus>('loading');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [identity, setIdentity] = useState<BusinessIdentityContext | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const host = import.meta.env.VITE_AUTH_EMULATOR_HOST;
    const port = Number(import.meta.env.VITE_AUTH_EMULATOR_PORT ?? '9099');
    if (import.meta.env.VITE_USE_FIREBASE_AUTH_EMULATOR === 'true' && host && !Number.isNaN(port)) {
      connectOrcaAuthEmulator(host, port, { appName: 'orca-business' });
    }

    void configureOrcaAuthPersistence(auth, { appName: 'orca-business' });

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
        const resolved = await resolveBusinessIdentity(user.uid);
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
      await configureOrcaAuthPersistence(auth, { appName: 'orca-business' });
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  }

  async function signUp(displayName: string, email: string, password: string) {
    setMessage(null);
    try {
      await configureOrcaAuthPersistence(auth, { appName: 'orca-business' });
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      try {
        await bootstrapBusinessAccount({
          firebaseUid: credential.user.uid,
          email: credential.user.email ?? email,
          displayName: displayName.trim() || 'ORCA Business'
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

  const value: BusinessSessionValue = {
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

  return <BusinessSessionContext.Provider value={value}>{children}</BusinessSessionContext.Provider>;
}

export function useBusinessSession() {
  const context = useContext(BusinessSessionContext);
  if (!context) {
    throw new Error('useBusinessSession must be used within BusinessSessionProvider');
  }

  return context;
}
