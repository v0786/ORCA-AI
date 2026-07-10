import type { FirebaseOptions } from '@firebase/app';

export const FIREBASE_ENVIRONMENT_KEYS = {
  apiKey: 'VITE_FIREBASE_API_KEY',
  authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  projectId: 'VITE_FIREBASE_PROJECT_ID',
  storageBucket: 'VITE_FIREBASE_STORAGE_BUCKET',
  messagingSenderId: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
  appId: 'VITE_FIREBASE_APP_ID',
  measurementId: 'VITE_FIREBASE_MEASUREMENT_ID'
} as const;

export type FirebaseEnvironmentKey =
  (typeof FIREBASE_ENVIRONMENT_KEYS)[keyof typeof FIREBASE_ENVIRONMENT_KEYS];

export type FirebaseEnvironment = Record<string, unknown>;

export type OrcaFirebaseConfig = Omit<FirebaseOptions, 'measurementId'> & {
  measurementId?: string;
};

export interface FirebaseAppOptions {
  appName?: string;
}
