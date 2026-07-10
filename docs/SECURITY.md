# SECURITY

Current security posture focuses on safe client initialization boundaries and default-deny data access policies.

Important safety decisions:
- Firebase app initialization is centralized in `packages/firebase`.
- Firestore access is centralized through `packages/firebase` and consumed only via shared data-access modules.
- Firebase Auth, Storage, Functions, Messaging, App Check, and Analytics are not initialized.
- No credentials are hardcoded in tracked source files.
- Firestore and Storage rules deny by default.
- Environment examples are placeholders only; local secrets stay in untracked `.env.local` files.
- Development-only actor identifiers (`VITE_DEV_*`) are not treated as authentication and are for local workflow simulation only.
