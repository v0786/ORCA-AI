# WORKFLOWS

Phase 3 supports workflow foundations across all three ORCA applications:

- ORCA Partner: mobile-first partner experience
- ORCA Business: responsive business operations
- ORCA Ops: desktop-first internal operations dashboard

Implemented workflow foundations:
- Business can create manpower requests and publish opportunities.
- Partner can view public opportunities, book shifts, complete bookings, and submit private property sales estimates.
- Ops can inspect read-only cross-collection snapshots.

Limitations:
- Production Storage rules remain deny-by-default.
- Firestore rules are now auth-aware and enforce ownership/access boundaries for implemented flows.
- Ops access cannot be publicly self-created and requires pre-provisioning.
- Legacy `VITE_DEV_*` values are not treated as runtime authentication.
- Full RBAC depth and advanced operations flows are intentionally pending.
