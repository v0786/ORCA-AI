import { getOrCreateFirebaseApp } from '@orca/firebase';

export function initializeBusinessFirebase() {
  return getOrCreateFirebaseApp(import.meta.env, { appName: 'orca-business' });
}
