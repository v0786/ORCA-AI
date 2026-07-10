# WORKFLOWS

Phase 2 supports workflow foundations across all three ORCA applications:

- ORCA Partner: mobile-first partner experience
- ORCA Business: responsive business operations
- ORCA Ops: desktop-first internal operations dashboard

Implemented workflow foundations:
- Business can create manpower requests and publish opportunities.
- Partner can view public opportunities, book shifts, complete bookings, and submit private property sales estimates.
- Ops can inspect read-only cross-collection snapshots.

Limitations:
- Development identity values are simulation only and not production authentication.
- Production Firestore and Storage rules remain deny-by-default.
- Full production authorization and advanced operations flows are intentionally pending.
