# @orca/firebase

Shared ORCA Firebase client initialization package.

Phase 1A scope:
- Firebase app initialization only
- Strict environment config validation
- Duplicate initialization protection via `getApps` and `getApp`
- Shared Firestore accessor for reuse by ORCA data-access package

This package intentionally does not expose Auth, Storage, Functions, Messaging, App Check, or Analytics clients.

Architecture notes:
- ORCA Partner, ORCA Business, and ORCA Ops each call this package with app-local environment values.
- Initialization is explicit; importing this package does not initialize Firebase by itself.
- Duplicate initialization is prevented by reusing existing apps via `getApps` and `getApp`.
- Each app should pass a stable app name to avoid accidental app identity overlap.

Required environment variables per app:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

Optional:
- `VITE_FIREBASE_MEASUREMENT_ID`
