import { getFirestore } from 'firebase/firestore';
import { getOrCreateFirebaseApp } from './firebaseApp';
import type { FirebaseEnvironment } from './types';

let firestoreInstance: ReturnType<typeof getFirestore> | null = null;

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
