# SECURITY

Current security posture focuses on safe client initialization boundaries and default-deny data access policies.

Important safety decisions:
- Firebase app initialization is centralized in `packages/firebase`.
- Firestore access is centralized through `packages/firebase` and consumed only via shared data-access modules.
- Firebase Auth initialization is centralized and explicitly configured per app identity.
- Storage, Functions, Messaging, App Check, and Analytics are not initialized.
- No credentials are hardcoded in tracked source files.
- Firestore rules are auth-aware with deny-by-default fallback.
- Storage rules deny by default.
- Environment examples are placeholders only; local secrets stay in untracked `.env.local` files.
- Development-only actor identifiers (`VITE_DEV_*`) are not treated as authentication and are retained only as legacy/local scaffolding.
