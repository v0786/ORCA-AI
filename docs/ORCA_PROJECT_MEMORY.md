# ORCA PROJECT MEMORY

## 1. Document Purpose
This file records the current verified state of ORCA so future development sessions can resume without relying on chat history.
Repository state must be verified against this document.

---

## 2. Founder/Product Vision
ORCA is a hospitality workforce infrastructure platform connecting:
- ORCA Partner
- ORCA Business
- ORCA Ops

---

## 3. Core Terminology
Partner is the canonical workforce actor.
Do not casually replace with worker, labourer, employee, crew, or staff.

Key terms:
- Partner
- Business
- Location/Property
- Manpower Request
- Shift/Opportunity
- Booking
- Ops

---

## 4. Current Repository Architecture
Verified architecture and paths:
- Monorepo root: D:/ORCA
- Workspace config: package.json workspaces -> apps/*, packages/*
- Root TypeScript paths/references: tsconfig.json
- Apps:
- apps/partner
- apps/business
- apps/ops
- Shared packages:
- packages/shared-types
- packages/shared-utils
- packages/ui
- packages/firebase
- packages/domain
- packages/data-access
- Firebase config/rules/indexes:
- firebase/firestore.rules
- firebase/storage.rules
- firebase/firestore.indexes.json
- Test framework:
- vitest.config.ts
- Root test scripts in package.json: test, test:run

---

## 5. Completed Phases
### Phase 1
- Name: Firebase Client Foundation
- Status: COMPLETE
- Date: Previously completed (exact date not recorded)
- Major outcomes:
- Shared Firebase app initialization package
- App-specific Firebase env identities
- Initialization validation and duplicate app protection
- Validation evidence:
- typecheck/lint/build previously green

### Phase 2
- Name: Workflow and Pricing Foundation
- Status: COMPLETE
- Date: 2026-07-10
- Major outcomes:
- Business request creation/publish flow
- Partner public opportunity list + atomic booking + completion + private estimate submission
- Ops read-only inspection snapshot
- Domain pricing and booking rule helpers
- Data-access transaction flow using domain helpers
- Automated critical tests added for booking, pricing, and estimate logic
- Validation evidence:
- npm install successful
- npm run typecheck successful
- npm run lint successful
- npm test -- --run successful (30 tests)
- npm run build successful
- npm run build --workspace @orca/partner successful
- npm run build --workspace @orca/business successful
- npm run build --workspace @orca/ops successful

---

### Phase 2.5
- Name: Emulator Concurrency Proof
- Status: COMPLETE
- Date: 2026-07-10
- Major outcomes:
- Firestore emulator configured on deterministic port 8180
- Transaction-level concurrency integration proof added
- Validation evidence:
- npm run test:integration successful (2 tests)

### Phase 3
- Name: Authentication + Real Identity Foundation
- Status: COMPLETE
- Date: 2026-07-10
- Major outcomes:
- Shared Firebase Auth accessor, persistence control, and optional auth emulator connector
- Auth emulator configured on deterministic port 9099
- ORCA identity model added: accounts, businessMemberships, opsActors
- Signup bootstrap and sign-in identity resolution in `packages/data-access`
- Partner/business/ops session providers and protected route guards
- Runtime workflow pages moved off dev identity to resolved session identity
- Firestore rules upgraded to conservative auth-aware ownership/access checks with deny-by-default fallback
- High-value identity policy and guard tests added
- Validation evidence:
- npm run typecheck successful
- npm run lint successful
- npm test -- --run successful (40 tests)
- npm run build successful
- npm run test:integration successful (2 tests)

---

## 6. Current Phase
Phase 3 - Authentication + Real Identity Foundation

---

## 7. Verified Business Rules
- Business creates manpower demand and can publish request.
- Published request creates a public shift opportunity.
- Partner books public opportunity.
- Capacity must not overfill.
- Duplicate partner booking is prevented by deterministic booking id (shiftId_partnerId).
- Partner pay remains separate from Restaurant charge.
- First 2 qualifying completed bookings are free to restaurant/property under launch policy.
- Cancelled/non-completed bookings do not consume completed-booking free allowance.
- Partner earnings are not automatically zero during free launch bookings.
- Partner can submit private property sales estimate after completion.
- Estimate includes optional reason.
- not_sure option exists.
- Estimate is observational and not verified actual revenue.
- Voucher/promo discount fields do not silently reduce Partner pay.

---

## 8. Current Sales Estimate Bands
- below_5_lakh
- 5_to_20_lakh
- 20_to_40_lakh
- 40_to_60_lakh
- 60_to_80_lakh
- 80_lakh_to_1_crore
- above_1_crore
- not_sure

---

## 9. Current Known Pricing Intent
For anchor Partner pay INR 1,000:
- INR 5L to INR 40L -> INR 1,199 Restaurant charge
- INR 40L to INR 60L -> INR 1,399
- INR 60L to INR 80L -> INR 1,449
- Around INR 1Cr+ -> INR 1,599

These are current pricing intentions, not permission to invent missing formulas.

---

## 10. Founder Decision Pending
- pricing below INR 5L
- pricing INR 80L to INR 1Cr
- exact tier boundary ownership
- pricing formula when Partner pay differs from INR 1,000
- promo-code mechanics
- voucher limits
- confidence threshold for automatic pricing
- minimum independent Partner estimates
- exact production completion authority
- tax/GST treatment
- refunds
- wallet
- settlement
- banking
- legal worker/Partner classification

---

## 11. Security State
- Auth status: Implemented foundation with Firebase Auth across partner/business/ops apps.
- RBAC status: Partial foundational role enforcement via account type and membership checks.
- Firestore rules status: auth-aware ownership/access constraints with deny-by-default fallback.
- Storage rules status: deny-by-default (allow read, write: if false).
- Dev identity limitations: legacy VITE_DEV_* config remains optional for local fallback scaffolding only.
- Production blockers: RBAC depth hardening, rule expansion, and end-to-end auth workflow coverage.

---

## 12. Testing State
- Test framework: Vitest.
- Test files:
- packages/domain/src/booking.test.ts
- packages/domain/src/pricing.test.ts
- packages/domain/src/salesEstimation.test.ts
- packages/data-access/src/bookShiftAtomic.integration.test.ts
- packages/data-access/src/identityPolicy.test.ts
- packages/data-access/src/identity.test.ts
- Unit/domain tests passed: 40/40 passing in latest run.
- Emulator integration tests passed: 2/2 passing in latest run.
- Emulator status: Configured with Firestore port 8180 and Auth port 9099.
- Concurrency integration-test status: PROVEN BY EMULATOR INTEGRATION TEST.

---

## 13. Build State
Latest command results:
- npm install: PASS
- npm run typecheck: PASS
- npm run lint: PASS
- npm test -- --run: PASS
- npm run build: PASS
- npm run build --workspace @orca/partner: PASS (bundle size warning >500 kB)
- npm run build --workspace @orca/business: PASS
- npm run build --workspace @orca/ops: PASS

---

## 14. Known Technical Debt
- npm audit vulnerabilities remain (23 total: 18 moderate, 4 high, 1 critical) requiring semver-major upgrades for fixes.
- Partner/business/ops build chunk warnings above 500 kB.
- Production authorization model still needs deeper RBAC and policy hardening.
- No end-to-end workflow tests yet.

---

## 15. Files Added or Modified in Latest Session
- firebase.json
- firebase.emulator.json
- firebase/firestore.rules
- apps/partner/src/auth/session.tsx
- apps/partner/src/auth/RequirePartnerAuth.tsx
- apps/partner/src/App.tsx
- apps/partner/src/components/PageShell.tsx
- apps/partner/src/config/firebase.ts
- apps/partner/src/env.d.ts
- apps/partner/src/pages/LoginPage.tsx
- apps/partner/src/pages/ShiftsPage.tsx
- apps/business/src/auth/session.tsx
- apps/business/src/auth/RequireBusinessAuth.tsx
- apps/business/src/App.tsx
- apps/business/src/components/PageShell.tsx
- apps/business/src/config/firebase.ts
- apps/business/src/env.d.ts
- apps/business/src/pages/LoginPage.tsx
- apps/business/src/pages/ShiftsPage.tsx
- apps/ops/src/auth/session.tsx
- apps/ops/src/auth/RequireOpsAuth.tsx
- apps/ops/src/App.tsx
- apps/ops/src/components/PageShell.tsx
- apps/ops/src/config/firebase.ts
- apps/ops/src/env.d.ts
- apps/ops/src/pages/LoginPage.tsx
- apps/ops/src/pages/ShiftsPage.tsx
- packages/firebase/src/auth.ts
- packages/firebase/src/index.ts
- packages/domain/src/collections.ts
- packages/domain/src/models.ts
- packages/data-access/src/index.ts
- packages/data-access/src/identity.ts
- packages/data-access/src/identityPolicy.ts
- packages/data-access/src/identity.test.ts
- packages/data-access/src/identityPolicy.test.ts
- docs/WORKFLOWS.md
- docs/PRODUCT.md
- docs/DATABASE.md
- docs/ORCA_PROJECT_MEMORY.md
- packages/firebase/README.md

---

## 16. Last Completed Task
Completed Phase 3 by implementing real Firebase Authentication and ORCA identity mapping foundation across partner/business/ops apps, adding conservative auth-aware Firestore rules, preserving concurrency guarantees, and validating typecheck/lint/tests/build/integration.

---

## 17. Current Blockers
None

---

## 18. Next Recommended Task
Begin Phase 4 Roles and Access Control foundation

---

## 19. Resume Instructions for Future Copilot
1. Read this entire document.
2. Read the final ORCA_RESUME_STATE line.
3. Inspect actual repository state.
4. Compare repository with memory.
5. Report discrepancies.
6. Continue from nextTask.
7. Never invent Founder Decision Pending items.
8. Update this document before ending the session.

---

## End-of-Day Quality Gate
- Date/time: 2026-07-10T07:25:00Z
- Phases reviewed: Phase 2.5 and Phase 3
- Audit findings: One critical Firestore privilege-escalation path identified and fixed; no other critical defects found.
- Critical defects found: Business account could create `businessMemberships` for arbitrary `businessId`, enabling potential cross-business access.
- Critical defects fixed: Added canonical business/location ID constraints in `firebase/firestore.rules` for `businesses`, `businessLocations`, and `businessMemberships` create paths.
- Tests: 40/40 passing
- Integration tests: 2/2 passing
- Build status: PASS (partner/business/ops; chunk-size warnings only)
- Security state: Auth foundation verified; deny-by-default fallback retained; Storage deny-by-default retained.
- Dependency audit: 23 total vulnerabilities (1 critical, 4 high, 18 moderate); critical/high fixes currently require semver-major upgrades.
- Secret scan: No high-signal secret patterns found in tracked files.
- Git branch: phase-3-auth-real-identity
- Commit: recorded in git checkpoint for this quality gate
- Push: recorded in git push step for this quality gate
- Main merge state: NOT PERFORMED
- Exact next task: Begin Phase 4 Roles and Access Control foundation

---

## Session History
- 2026-07-10T06:20:00Z
- Task: Phase 2 completion gate audit, defect fixes, tests, and memory creation.
- Files changed: package/test config, domain helpers/tests, data-access refactor, docs alignment, Firestore index names, firebase README alignment.
- Validation: install/typecheck/lint/tests/build all passed; npm audit reported vulnerabilities.
- Decisions preserved: keep deny-by-default production rules; keep unresolved pricing boundaries in ops review; do not start Phase 3.
- Unresolved issues: emulator-level concurrency integration test not yet added.

- 2026-07-10T01:12:00Z
- Task: Phase 2.5 emulator concurrency proof, vulnerability path audit, secret scan, and feature-branch checkpoint.
- GitHub repo: v0786/Orca-workforce
- Official remote: https://github.com/v0786/Orca-workforce.git
- Branch: phase-2-5-emulator-concurrency
- Validation: npm install, typecheck, lint, unit/domain tests (30), emulator integration tests (2), root build, partner/business/ops builds all passed; npm audit reports 23 vulnerabilities.
- Security: production Firestore and Storage rules remain deny-by-default; emulator uses test-only config and rules file.
- Concurrency proof: two concurrent partners competing for one final slot verified via Firestore emulator transaction integration test.
- Next task set: Begin Phase 3 Authentication and Real Identity foundation.

- 2026-07-10T07:00:00Z
- Task: Phase 3 authentication and real identity foundation implementation and validation.
- Branch: phase-3-auth-real-identity
- Validation: typecheck pass; lint pass; unit/domain tests pass (40); emulator integration tests pass (2); root build pass; npm audit reports 23 vulnerabilities.
- Security: Firestore rules upgraded to auth-aware ownership/access checks with deny-by-default fallback; Storage remains deny-by-default.
- Identity: accounts/businessMemberships/opsActors added; partner/business signup bootstrap and all app sign-in identity resolution implemented; ops public signup intentionally forbidden.
- Next task set: Begin Phase 4 Roles and Access Control foundation.

- 2026-07-10T07:25:00Z
- Task: End-of-day quality gate for Phase 2.5 and Phase 3.
- Branch: phase-3-auth-real-identity
- Validation: npm install pass; typecheck pass; lint pass; tests pass (40); emulator integration tests pass (2); build pass.
- Security: Critical cross-business membership creation path fixed in Firestore rules; no additional critical defects found.
- Audit: dependency vulnerabilities unchanged in count (23 total, 1 critical, 4 high, 18 moderate); no high-signal secrets found.
- Main merge: not performed.
- Next task set: Begin Phase 4 Roles and Access Control foundation.

ORCA_RESUME_STATE={"schemaVersion":1,"currentPhase":"Phase 3 - Authentication and Real Identity Foundation","phaseStatus":"COMPLETE","lastCompletedTask":"Closed end-of-day quality gate with Phase 2.5 concurrency regression pass and Phase 3 auth/identity verification","nextTask":"Begin Phase 4 Roles and Access Control foundation","blockers":[],"lastValidation":"npm install pass; typecheck pass; lint pass; tests pass (40); integration tests pass (2); build pass; npm audit reports 23 vulnerabilities (1 critical, 4 high, 18 moderate)","updatedAt":"2026-07-10T07:25:00Z"}