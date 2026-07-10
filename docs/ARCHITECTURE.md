# ARCHITECTURE

ORCA is organized as an npm workspace monorepo with dedicated application workspaces and shared packages.

Apps:
- `apps/partner` — ORCA Partner React app
- `apps/business` — ORCA Business React app
- `apps/ops` — ORCA Ops React app

Shared packages:
- `packages/shared-types` — shared TypeScript domain models
- `packages/shared-utils` — shared formatting and helper utilities
- `packages/ui` — minimal reusable UI primitives
- `packages/firebase` — shared Firebase client foundation (Phase 1)
- `packages/domain` — workflow collections, records, and pricing policy model
- `packages/data-access` — Firestore repository/service layer with transaction-safe booking

Shared packages expose TypeScript source directly to consuming Vite applications through workspace resolution and path aliases.

Firebase architecture:
- Each app keeps its own Firebase Web App identity through app-level environment files.
- Shared Firebase initialization logic lives in `packages/firebase` and is reused by all apps.
- Duplicate initialization is prevented through `getApps`/`getApp` checks.
- Shared Firestore access is provided through `getOrcaFirestore` in `packages/firebase`.
- Auth, Storage, Functions, Messaging, and Analytics remain intentionally uninitialized.

Phase 2 flow boundaries:
- `apps/business` creates or publishes manpower requests and tracks fulfillment.
- `apps/partner` lists public opportunities, books shifts atomically, completes bookings, and submits private sales estimates.
- `apps/ops` provides read-only inspection over workflow and pricing collections.
- Workflow logic and transaction behavior are implemented in `packages/data-access`.
