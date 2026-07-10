import {
  browserLocalPersistence,
  connectAuthEmulator,
  getAuth,
  setPersistence,
  type Auth
} from 'firebase/auth';
import { getOrCreateFirebaseApp } from './firebaseApp';
import type { FirebaseAppOptions, FirebaseEnvironment } from './types';

const authByKey = new Map<string, Auth>();
const authEmulatorConnectedByKey = new Set<string>();
const authPersistenceConfiguredByKey = new Set<string>();

function resolveAppKey(options?: FirebaseAppOptions): string {
  return options?.appName && options.appName.trim() !== '' ? options.appName : '[DEFAULT]';
}

export function getOrcaAuth(env?: FirebaseEnvironment, options?: FirebaseAppOptions): Auth {
  const appKey = resolveAppKey(options);
  const existing = authByKey.get(appKey);
  if (existing) {
    return existing;
  }

  const auth = env ? getAuth(getOrCreateFirebaseApp(env, options)) : getAuth();
  authByKey.set(appKey, auth);
  return auth;
}

export async function configureOrcaAuthPersistence(
  auth: Auth,
  options?: FirebaseAppOptions
): Promise<void> {
  const appKey = resolveAppKey(options);
  if (authPersistenceConfiguredByKey.has(appKey)) {
    return;
  }

  await setPersistence(auth, browserLocalPersistence);
  authPersistenceConfiguredByKey.add(appKey);
}

export function connectOrcaAuthEmulator(
  host: string,
  port: number,
  options?: FirebaseAppOptions
): Auth {
  const appKey = resolveAppKey(options);
  const auth = getOrcaAuth(undefined, options);

  if (!authEmulatorConnectedByKey.has(appKey)) {
    connectAuthEmulator(auth, `http://${host}:${port}`, { disableWarnings: true });
    authEmulatorConnectedByKey.add(appKey);
  }

  return auth;
}

export function __resetOrcaAuthForTests() {
  authByKey.clear();
  authEmulatorConnectedByKey.clear();
  authPersistenceConfiguredByKey.clear();
}
