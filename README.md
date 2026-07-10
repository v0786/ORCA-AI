# ORCA Platform

A monorepo foundation for ORCA Partner, ORCA Business, and ORCA Ops.

## Logos

| ORCA Business | ORCA Partner | ORCA Ops |
| --- | --- | --- |
| ![ORCA Business Logo](docs/assets/logos/orca-business.png) | ![ORCA Partner Logo](docs/assets/logos/orca-partner.png) | ![ORCA Ops Logo](docs/assets/logos/orca-ops.png) |

Place the three logo image files in `docs/assets/logos/` using the exact filenames above.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start all applications:
   ```bash
   npm run dev
   ```
3. Build all workspaces:
   ```bash
   npm run build
   ```
4. Run type checks:
   ```bash
   npm run typecheck
   ```
5. Run lint checks:
   ```bash
   npm run lint
   ```

## Workspaces
- `apps/partner`
- `apps/business`
- `apps/ops`
- `packages/shared-types`
- `packages/shared-utils`
- `packages/ui`
- `packages/firebase`
- `packages/domain`
- `packages/data-access`

## Current Phase
Implemented:
- Monorepo workspace config
- React + Vite + TypeScript app scaffolds
- Shared UI and domain packages
- Shared Firebase client initialization package
- Shared Firestore accessor package support
- Shared domain models and pricing policy foundation
- Shared data-access layer for requests, shifts, bookings, completion, and estimates
- Routing foundations and page shells
- Safe environment placeholders
- App-level Firebase environment configuration boundaries

Planned later:
- Firebase Authentication
- Firebase Storage integration
- Payments
- Verification systems
- Backend services
