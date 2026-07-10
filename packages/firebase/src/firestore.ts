import { connectFirestoreEmulator, getFirestore } from '@firebase/firestore';
import { getOrCreateFirebaseApp } from './firebaseApp';
import type { FirebaseEnvironment } from './types';

let firestoreInstance: ReturnType<typeof getFirestore> | null = null;
let firestoreEmulatorConnected = false;

export function getOrcaFirestore(env?: FirebaseEnvironment) {
  if (firestoreInstance) {
    return firestoreInstance;
  }

  if (env) {
    firestoreInstance = getFirestore(getOrCreateFirebaseApp(env));
    return firestoreInstance;
  }

  firestoreInstance = getFirestore();
  return firestoreInstance;
}

export function connectOrcaFirestoreEmulator(host: string, port: number) {
  const db = getOrcaFirestore();

  if (!firestoreEmulatorConnected) {
    connectFirestoreEmulator(db, host, port);
    firestoreEmulatorConnected = true;
  }

  return db;
}

export function __resetOrcaFirestoreForTests() {
  firestoreInstance = null;
  firestoreEmulatorConnected = false;
}
