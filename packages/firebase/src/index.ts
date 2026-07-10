export { validateFirebaseConfig } from './config';
export { getOrCreateFirebaseApp } from './firebaseApp';
export {
  __resetOrcaAuthForTests,
  configureOrcaAuthPersistence,
  connectOrcaAuthEmulator,
  getOrcaAuth
} from './auth';
export { getOrcaFirestore } from './firestore';
export { connectOrcaFirestoreEmulator, __resetOrcaFirestoreForTests } from './firestore';
export {
  FIREBASE_ENVIRONMENT_KEYS,
  type FirebaseAppOptions,
  type FirebaseEnvironment,
  type FirebaseEnvironmentKey,
  type OrcaFirebaseConfig
} from './types';
