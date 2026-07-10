import { getOrCreateFirebaseApp } from '@orca/firebase';

export function initializeOpsFirebase() {
  return getOrCreateFirebaseApp(import.meta.env, { appName: 'orca-ops' });
}
