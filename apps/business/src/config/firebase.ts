import {
  configureOrcaAuthPersistence,
  connectOrcaAuthEmulator,
  getOrCreateFirebaseApp,
  getOrcaAuth
} from '@orca/firebase';

export function initializeBusinessFirebase() {
  const options = { appName: 'orca-business' };
  const app = getOrCreateFirebaseApp(import.meta.env, options);
  const auth = getOrcaAuth(import.meta.env, options);

  if (import.meta.env.VITE_USE_FIREBASE_AUTH_EMULATOR === 'true' && import.meta.env.VITE_AUTH_EMULATOR_HOST) {
    const port = Number(import.meta.env.VITE_AUTH_EMULATOR_PORT ?? '9099');
    if (!Number.isNaN(port)) {
      connectOrcaAuthEmulator(import.meta.env.VITE_AUTH_EMULATOR_HOST, port, options);
    }
  }

  void configureOrcaAuthPersistence(auth, options);
  return app;
}
