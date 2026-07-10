import { getApp, getApps, initializeApp, type FirebaseApp } from '@firebase/app';
import { validateFirebaseConfig } from './config';
import type { FirebaseAppOptions, FirebaseEnvironment } from './types';

export function getOrCreateFirebaseApp(
  env: FirebaseEnvironment,
  options: FirebaseAppOptions = {}
): FirebaseApp {
  const config = validateFirebaseConfig(env);

  if (options.appName) {
    const existingNamedApp = getApps().find((app) => app.name === options.appName);
    if (existingNamedApp) {
      return existingNamedApp;
    }

    return initializeApp(config, options.appName);
  }

  if (getApps().length > 0) {
    return getApp();
  }

  return initializeApp(config);
}
