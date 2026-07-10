# DATABASE

Phase 2 uses Firebase Firestore through shared workspace packages.

Current foundations:
- Firestore collection constants and domain records in `packages/domain`.
- Firestore reads/writes and transactions in `packages/data-access`.
- Deny-by-default production rules in `firebase/firestore.rules`.
- Composite indexes defined in `firebase/firestore.indexes.json` for implemented query patterns.

Intentional limitations:
- No production authentication or RBAC yet.
- Development identity is simulation only.
