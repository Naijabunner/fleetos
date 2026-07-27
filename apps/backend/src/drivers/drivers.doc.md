# Drivers module

Driver master data (CRUD) — see `docs/01-PRD.md` §5.2. Every field here is identity/profile data; vehicle assignment is intentionally **not** stored on the driver (see Data model below).

## Endpoints

| Method | Path | Permission | Description |
|---|---|---|---|
| `GET` | `/drivers` | `drivers.read` | List drivers. Optional `?search=` (matches `fullName`/`email`/`phone`, case-insensitive) and `?status=ACTIVE\|INACTIVE\|SUSPENDED`. |
| `GET` | `/drivers/:id` | `drivers.read` | Fetch one driver. `404` if not found. |
| `POST` | `/drivers` | `drivers.create` | Create a driver. Always starts `status: ACTIVE` — status isn't settable on create. |
| `PATCH` | `/drivers/:id` | `drivers.update` | Partial update — profile fields and/or `status`. |

All routes require a valid session (`JwtAuthGuard`) plus the listed permission (`PermissionsGuard`). Both `SUPER_ADMIN` and `FLEET_MANAGER` hold all three driver permissions (see `../auth/permissions.ts`) — driver management is MVP scope for both active roles per the PRD's target users table.

## Data model

| Field | Notes |
|---|---|
| `fullName`, `phone`, `email` | Core identity, required |
| `licenseNumber`, `licenseExpiry` | Optional. No expiry-alerting logic yet — the field just exists so it can be built later without a schema change. |
| `dateOfBirth`, `address` | Optional profile fields |
| `status` | `ACTIVE \| INACTIVE \| SUSPENDED`, defaults to `ACTIVE` |
| `emergencyContact` | Optional, free text |

**No hard delete.** There's no `DELETE /drivers/:id` endpoint by design — once a driver has settlement history, removing the row would orphan that history. "Removing" a driver from the UI means setting `status` to `INACTIVE` (or `SUSPENDED`) via `PATCH`, not deleting the record.

**No `vehicleId` on `Driver`.** Vehicle assignment lives on the settlement (per docs/01-PRD.md), because it can change week to week — putting it here would make the driver record lie about a relationship that's actually time-bound.

## Files

| File | Role |
|---|---|
| `drivers.controller.ts` | HTTP surface — list/get/create/update, permission-gated |
| `drivers.service.ts` | Orchestration — `findOne` 404s before `update` proceeds |
| `drivers.repository.ts` | Prisma access; builds the `search`/`status` `where` clause |
| `drivers.module.ts` | Wires controller/service/repository |
| `dto/create-driver.dto.ts` | `POST` body validation |
| `dto/update-driver.dto.ts` | `PATCH` body validation (all fields optional, includes `status`) |
| `dto/query-drivers.dto.ts` | `GET` query-param validation (`search`, `status`) |

## Not built yet

- License-expiry alerts/flagging (the PRD note this field exists specifically so this can be added later).
- Pagination on `GET /drivers` — returns the full filtered list; fine at current expected scale, revisit if driver counts grow large.
