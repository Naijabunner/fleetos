# Categories module

Admin-managed lookup data for earning/expense/payable categories — see `docs/01-PRD.md` §5.2. Deliberately the simplest module in the codebase: one table, discriminated by `type`, not three separate tables.

## Endpoints

| Method | Path | Permission | Description |
|---|---|---|---|
| `GET` | `/categories` | `categories.read` | List categories, ordered by `sortOrder` then `name`. Optional `?type=EARNING\|EXPENSE\|PAYABLE`, `?search=` (matches `name`, case-insensitive), `?isActive=true\|false`. |
| `GET` | `/categories/:id` | `categories.read` | Fetch one category. `404` if not found. |
| `POST` | `/categories` | `categories.create` | Create a category. `409` if the `(type, name)` pair already exists. Always starts `isActive: true`. |
| `PATCH` | `/categories/:id` | `categories.update` | Partial update — any field, including `isActive`. `409` if the update would collide with another category's `(type, name)`. |

All routes require a valid session (`JwtAuthGuard`) plus the listed permission (`PermissionsGuard`). Both `SUPER_ADMIN` and `FLEET_MANAGER` hold all three category permissions (see `../auth/permissions.ts`).

## Data model

| Field | Notes |
|---|---|
| `type` | `EARNING \| EXPENSE \| PAYABLE` |
| `name` | e.g. "Fuel", "Maintenance", "Trip Commission". Unique per `type` (`@@unique([type, name])`) |
| `description` | Optional, admin clarity only — never read by business logic |
| `isActive` | Defaults to `true`. **No hard delete** — a category already used on past settlement line items can't be removed without breaking history, so "removing" one means `PATCH` with `isActive: false` |
| `sortOrder` | Defaults to `0`. Drives the `ORDER BY` for `GET /categories`, so dropdowns built from this list stay in a consistent, admin-controlled order |

## Files

| File | Role |
|---|---|
| `categories.controller.ts` | HTTP surface — list/get/create/update, permission-gated |
| `categories.service.ts` | Orchestration — `(type, name)` conflict checks on create and update |
| `categories.repository.ts` | Prisma access; builds the `type`/`search`/`isActive` `where` clause and the `sortOrder, name` ordering |
| `categories.module.ts` | Wires controller/service/repository |
| `dto/create-category.dto.ts` | `POST` body validation |
| `dto/update-category.dto.ts` | `PATCH` body validation (all fields optional) |
| `dto/query-categories.dto.ts` | `GET` query-param validation — `isActive` needs an explicit `@Transform` since `Boolean("false")` is `true` in JS |

## Not built yet

- Nothing consumes `Category` yet — Earnings/Expenses/Payables line items will reference it by `id` once those modules exist.
