# DATABASE

Phase 3 uses Firebase Firestore through shared workspace packages.

Current foundations:
- Firestore collection constants and domain records in `packages/domain`.
- Identity collections include `accounts`, `businessMemberships`, and `opsActors`.
- Firestore reads/writes and transactions in `packages/data-access`.
- Auth-aware production rules in `firebase/firestore.rules` with deny-by-default fallback.
- Composite indexes defined in `firebase/firestore.indexes.json` for implemented query patterns.

Intentional limitations:
- RBAC depth is still partial and intentionally conservative.
