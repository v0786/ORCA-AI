import { getOrCreateFirebaseApp } from '@orca/firebase';

export function initializePartnerFirebase() {
  return getOrCreateFirebaseApp(import.meta.env, { appName: 'orca-partner' });
}
