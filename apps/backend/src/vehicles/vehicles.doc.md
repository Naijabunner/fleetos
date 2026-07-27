# Vehicles module

Vehicle master data (CRUD) — see `docs/01-PRD.md` §5.2.

## Endpoints

| Method | Path | Permission | Description |
|---|---|---|---|
| `GET` | `/vehicles` | `vehicles.read` | List vehicles. Optional `?search=` (matches `plateNumber`/`make`/`model`/`vin`, case-insensitive), `?status=ACTIVE\|INACTIVE`, `?ownershipType=COMPANY_OWNED\|DRIVER_OWNED\|LEASED`. |
| `GET` | `/vehicles/:id` | `vehicles.read` | Fetch one vehicle. `404` if not found. |
| `POST` | `/vehicles` | `vehicles.create` | Create a vehicle. `409` if `plateNumber` is already taken. Always starts `status: ACTIVE`. |
| `PATCH` | `/vehicles/:id` | `vehicles.update` | Partial update — profile fields and/or `status`. `409` if changing `plateNumber` collides with another vehicle. |

All routes require a valid session (`JwtAuthGuard`) plus the listed permission (`PermissionsGuard`). Both `SUPER_ADMIN` and `FLEET_MANAGER` hold all three vehicle permissions (see `../auth/permissions.ts`) — vehicle management is MVP scope for both active roles per the PRD's target users table.

## Data model

| Field | Notes |
|---|---|
| `plateNumber` | Unique. Uniqueness is enforced at the service layer (clean `409`) before it ever hits the DB constraint. |
| `make`, `model`, `year`, `color` | Required |
| `vin` | Required (chassis number) |
| `ownershipType` | `COMPANY_OWNED \| DRIVER_OWNED \| LEASED` — matters for payables logic later: a driver-owned vehicle changes who owes what for maintenance. Not enforced anywhere yet since payables doesn't exist. |
| `currentOdometer` | Optional. Exists now so maintenance tracking can be built later without a schema change; nothing reads/writes it besides direct updates. |
| `status` | `ACTIVE \| INACTIVE`, defaults to `ACTIVE` |

**No hard delete**, same reasoning as Drivers (see `../drivers/drivers.doc.md`): once a vehicle has settlement history, deleting the row would orphan it. "Removing" a vehicle means setting `status` to `INACTIVE` via `PATCH`.

## Files

| File | Role |
|---|---|
| `vehicles.controller.ts` | HTTP surface — list/get/create/update, permission-gated |
| `vehicles.service.ts` | Orchestration — plate-number conflict checks, `findOne` 404s before `update` |
| `vehicles.repository.ts` | Prisma access; builds the `search`/`status`/`ownershipType` `where` clause |
| `vehicles.module.ts` | Wires controller/service/repository |
| `dto/create-vehicle.dto.ts` | `POST` body validation |
| `dto/update-vehicle.dto.ts` | `PATCH` body validation (all fields optional, includes `status`) |
| `dto/query-vehicles.dto.ts` | `GET` query-param validation (`search`, `status`, `ownershipType`) |

## Not built yet

- Maintenance tracking against `currentOdometer`.
- Any payables logic keyed off `ownershipType`.
- Pagination on `GET /vehicles` — same as Drivers, revisit if fleet size grows large.
