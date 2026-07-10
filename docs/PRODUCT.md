# PRODUCT

Phase 3 provides foundational ORCA workflow behavior with real authentication and identity boundaries.

Implemented now:
- monorepo architecture
- partner, business, and ops application scaffolds
- shared UI primitives
- shared types and utilities
- shared Firebase initialization and Firestore access foundation
- shared Firebase Auth access foundation
- transaction-based booking workflow foundation
- launch pricing-policy foundation with unresolved cases marked ops review
- private partner sales-estimation workflow
- real authentication and account identity mapping foundation across partner/business/ops apps
- ORCA account model foundation (`accounts`, `businessMemberships`, `opsActors`)
- ops public signup restriction (ops access must be pre-provisioned)
- runtime workflow identity resolved from authenticated account context (no silent dev actor fallback)

Planned later:
- policy/rules hardening with RBAC
- payments and settlement
- verification and review lifecycle depth
