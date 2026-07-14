# 03 — System Architecture

**Version:** 1.1 (working draft)
**Last updated:** July 2026

---

## 1. Overview

The system is a monorepo web application split into a Next.js frontend and a NestJS backend, backed by PostgreSQL, deployed as Docker containers behind Nginx on a single VPS. The architecture is intentionally simple for MVP scale (single fleet operator, single region) but layered so it can grow into multi-company, multi-region deployment without a rewrite.

---

## 2. High-Level Component Diagram

```
                              Users
                                │
                            Internet
                                │
                             Nginx
                       (Reverse Proxy + SSL)
                    ┌───────────────────────┐
                    │                       │
            Next.js Frontend          NestJS API
                    │                       │
                    └───────────┬───────────┘
                                │
                           PostgreSQL
                                │
                       (Optional Redis cache)
```

- **Nginx** terminates TLS (Let's Encrypt), routes `/` to the frontend and `/api` to the backend, and can serve as a basic rate-limiter/WAF layer.
- **Next.js frontend** — server-rendered pages, calls the NestJS API for all data. No direct database access from the frontend.
- **NestJS backend** — the only service with database access. Owns all business rules, validation, and the settlement state machine.
- **PostgreSQL** — single source of truth. All computed settlement totals are cached on the `driver_settlements` row but always derivable from line-item tables.
- **Redis (optional)** — session/token blacklist cache, rate-limiting counters, and later, background job queue backing (e.g. BullMQ) for report generation or notifications.

---

## 3. Backend Architecture

### 3.1 Layering

```
Controller
    │
    ▼
Service
    │
    ▼
Repository
    │
    ▼
Prisma / PostgreSQL
```

- **Controllers** — HTTP boundary only: request parsing, DTO validation (via Zod/class-validator), response shaping. No business logic.
- **Services** — own all business rules: the settlement lifecycle state machine, overlap validation, financial roll-up calculations, permission checks beyond basic route guards.
- **Repositories** — thin data-access layer wrapping Prisma queries, so services never call Prisma directly. Keeps services testable and swappable.

Example for the settlement module:

```
SettlementController
    │
    ▼
SettlementService        ← submit(), collect(), pay(), void() live here
    │
    ▼
SettlementRepository
    │
    ▼
Prisma
```

### 3.2 Module boundaries

Each backend module (Auth, Users, Drivers, Vehicles, Settlements, Earnings, Expenses, Payables, Remittances, Dashboard, Reports) is a self-contained NestJS module with its own controller/service/repository triad. Cross-module calls go through a module's exported service, never through its repository — this keeps data-access rules enforced at a single layer.

### 3.3 Settlement state machine placement

The lifecycle rules from the product spec (draft → submitted → collected/paid → completed, void from any pre-completion state) live entirely inside `SettlementService`. This is the one place that:
- Validates legal transitions (e.g. rejects `collect()` on a `draft` settlement)
- Locks line-item mutation once `status = submitted`
- Writes the corresponding `audit_logs` entry on every transition

No other service or controller is allowed to mutate settlement status directly.

---

## 4. Frontend Architecture

### 4.1 Structure

Feature-first, not type-first:

```
src/
  app/              # Next.js routing
  modules/
    drivers/
    vehicles/
    settlements/
    earnings/
    expenses/
    payables/
    remittances/
    dashboard/
    reports/
  components/       # shared, cross-module UI only
  hooks/
  services/         # API client wrappers
  types/
  lib/
  store/
  utils/
```

Each module under `modules/` owns its own `components/`, `hooks/`, `services/`, `types/`, `schemas/`, and `pages/`. This keeps a settlement-related change from touching unrelated folders as the app grows.

### 4.2 Data flow

- **TanStack Query** owns all server state — API responses, caching, invalidation. No settlement data is duplicated into global client state.
- **Zustand** is reserved for genuinely client-only state (UI toggles, wizard step position in the settlement creation flow).
- **React Hook Form + Zod** validate settlement forms client-side using the same shape as the backend DTOs, to keep validation rules from drifting between frontend and backend.

### 4.3 Settlement creation wizard

The multi-step settlement flow (select driver → vehicle → dates → earnings → expenses → payables → remittance → review → submit) is implemented as a single stateful wizard component under `modules/settlements/`, with each step as its own sub-component and Zustand holding only the in-progress draft state until submission.

### 4.4 Design system (color)

FleetOS is **dark-first**. Brand and UI color tokens are defined in `apps/frontend/src/app/globals.css` and documented in [Color-Scheme.md](./Color-Scheme.md).

| Token family | Source colors | Notes |
|---|---|---|
| Canvas | Distinctive Lack of Hue `#141413`, Dire Wolf `#272727` | App background and elevated surfaces |
| Accent / CTA | Healing Springs `#E3E2C3` | Primary buttons; always use ink `#141413` text on top |
| Soft panels | Swing Sage `#C1C1A9` | Secondary cards, success fills |
| Chrome | Heavy Rain `#8B8A87`, Iron-ic `#6A6A67` | Muted text and borders |

Rules for UI work:

- Use semantic Tailwind tokens (`bg-background`, `bg-primary`, `text-muted-foreground`, …) — not hardcoded hex — so light/dark and future palette tweaks stay centralized.
- Settlement status badges map onto the same six brand colors (see Color-Scheme).
- Components must not reintroduce the previous orange/green brand accents.

---

## 5. Authentication & Authorization Flow

```
Login request
      │
      ▼
NestJS validates credentials
      │
      ▼
Issues JWT (short-lived) + refresh token (long-lived, httpOnly cookie)
      │
      ▼
Frontend attaches JWT to API requests
      │
      ▼
NestJS guard validates JWT + resolves role/permissions
      │
      ▼
Route-level permission check (e.g. settlements.submit)
      │
      ▼
Controller proceeds or 403
```

Permissions (`drivers.create`, `settlements.submit`, `settlements.collect`, `settlements.pay`, `settlements.void`, etc.) are resolved server-side per request — the frontend only uses permission flags returned at login to conditionally show/hide UI, never as the actual access control mechanism.

---

## 6. Deployment Topology

```
Ubuntu 24.04 VPS
      │
      ▼
   Docker
      │
      ▼
Docker Compose
  ├── frontend   (Next.js container)
  ├── backend    (NestJS container)
  ├── postgres   (data volume mounted)
  ├── redis      (optional, cache/queue)
  └── nginx      (reverse proxy + SSL termination)
```

Two Compose files separate concerns:
- `docker-compose.dev.yml` — local development, hot reload, exposed ports for debugging
- `docker-compose.prod.yml` — production, no exposed internal ports except through Nginx, restart policies, resource limits

### 6.1 CI/CD flow

```
Push to main
      │
      ▼
GitHub Actions
      │
      ▼
Build & test (frontend + backend)
      │
      ▼
SSH into VPS
      │
      ▼
docker compose pull
      │
      ▼
docker compose up -d
```

Migrations run as a separate explicit step (`prisma migrate deploy`) before the backend container is swapped, not automatically on container start, to avoid partially-applied schema changes under concurrent deploys.

---

## 7. Data Integrity & Consistency Rules

These are architectural guarantees the system must enforce, not just application-level conventions:

1. **Single writer per settlement.** Only `SettlementService` methods mutate a settlement's status and locked fields — enforced by never exposing a generic update endpoint for `driver_settlements`.
2. **No overlapping periods.** Enforced at the database level (constraint or unique partial index) in addition to service-level validation, since analytics correctness depends on it.
3. **Immutability after submission.** Line-item tables (`settlement_earnings`, `settlement_expenses`, `settlement_payables`, `settlement_remittances`) reject writes once the parent settlement's `status != draft`, enforced in the repository layer as a defense-in-depth check even though the service layer already blocks it.
4. **Audit trail is append-only.** `audit_logs` rows are never updated or deleted, only inserted — this is what makes the void-and-recreate correction model trustworthy.
5. **Computed totals are cached, not authoritative.** `gross_earnings`, `total_expenses`, `total_payables`, `total_remittance`, and `net_balance` on `driver_settlements` are recalculated from line items on every relevant write, and can always be regenerated from source data if they ever drift.

---

## 8. Scaling Considerations (Post-MVP)

Not required for MVP, but the architecture should not preclude these:

- **Multi-company support** — would require a `company_id` scoping column across nearly all tables and row-level tenancy checks in the repository layer. Kept in mind now so it isn't a full schema rewrite later.
- **Background jobs** — report generation (CSV/Excel/PDF) and notifications should move to a queue (Redis + BullMQ) once volume makes synchronous request-time generation too slow.
- **Read replicas** — dashboard/analytics queries are read-heavy and can be pointed at a PostgreSQL read replica once write load on the primary becomes a concern.
- **Horizontal scaling of the backend** — the NestJS API is stateless (JWT-based auth, no in-memory session state), so it can run as multiple container replicas behind Nginx without additional changes.
