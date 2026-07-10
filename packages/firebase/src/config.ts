import {
  FIREBASE_ENVIRONMENT_KEYS,
  type FirebaseEnvironment,
  type FirebaseEnvironmentKey,
  type OrcaFirebaseConfig
} from './types';

function readEnvValue(env: FirebaseEnvironment, key: FirebaseEnvironmentKey): string {
  const value = env[key];
  return typeof value === 'string' ? value.trim() : '';
}

export function validateFirebaseConfig(env: FirebaseEnvironment): OrcaFirebaseConfig {
  const requiredKeys: FirebaseEnvironmentKey[] = [
    FIREBASE_ENVIRONMENT_KEYS.apiKey,
    FIREBASE_ENVIRONMENT_KEYS.authDomain,
    FIREBASE_ENVIRONMENT_KEYS.projectId,
    FIREBASE_ENVIRONMENT_KEYS.storageBucket,
    FIREBASE_ENVIRONMENT_KEYS.messagingSenderId,
    FIREBASE_ENVIRONMENT_KEYS.appId
  ];

  const missingKeys = requiredKeys.filter((key) => readEnvValue(env, key) === '');
  if (missingKeys.length > 0) {
    throw new Error(`Missing required Firebase environment variables: ${missingKeys.join(', ')}`);
  }

  const config: OrcaFirebaseConfig = {
    apiKey: readEnvValue(env, FIREBASE_ENVIRONMENT_KEYS.apiKey),
    authDomain: readEnvValue(env, FIREBASE_ENVIRONMENT_KEYS.authDomain),
    projectId: readEnvValue(env, FIREBASE_ENVIRONMENT_KEYS.projectId),
    storageBucket: readEnvValue(env, FIREBASE_ENVIRONMENT_KEYS.storageBucket),
    messagingSenderId: readEnvValue(env, FIREBASE_ENVIRONMENT_KEYS.messagingSenderId),
    appId: readEnvValue(env, FIREBASE_ENVIRONMENT_KEYS.appId)
  };

  const measurementId = readEnvValue(env, FIREBASE_ENVIRONMENT_KEYS.measurementId);
  if (measurementId !== '') {
    config.measurementId = measurementId;
  }

  return config;
}
