# Settlements module

The aggregate root of the app (`docs/01-PRD.md` §3): a user never records earnings, expenses, payables, or remittances independently — everything is created inside a `DriverSettlement`, which reconciles one driver's activity over a period.

## Endpoints

| Method | Path | Permission | Description |
|---|---|---|---|
| `GET` | `/settlements` | `settlements.read` | List. Optional `?driverId=`, `?vehicleId=`, `?status=`. |
| `GET` | `/settlements/:id` | `settlements.read` | Detail — includes all line items (with `category`), audit log, and computed `isCompleted`. |
| `POST` | `/settlements` | `settlements.create` | Create (always `DRAFT`). Rejects if `driverId`/`vehicleId` don't exist, if `periodStart > periodEnd`, if the driver already has a non-void settlement whose period overlaps, or if `replacesSettlementId` is set but doesn't point to a settlement with `status: VOID`. |
| `PATCH` | `/settlements/:id` | `settlements.update` | Header edit (`driverId`, `vehicleId`, period, `notes`) — **draft only**. |
| `POST` \| `PATCH` \| `DELETE` | `/settlements/:id/earnings[/:earningId]` | `settlements.update` | Earning line items — **draft only**. `categoryId` must resolve to a `Category` with `type: EARNING`. |
| `POST` \| `PATCH` \| `DELETE` | `/settlements/:id/expenses[/:expenseId]` | `settlements.update` | Same, `type: EXPENSE`. |
| `POST` \| `PATCH` \| `DELETE` | `/settlements/:id/payables[/:payableId]` | `settlements.update` | Same, `type: PAYABLE`, plus a `payeeType` (`DRIVER`/`VENDOR`/`OTHER`). |
| `POST` \| `PATCH` \| `DELETE` | `/settlements/:id/remittances[/:remittanceId]` | `settlements.update` | Not categorized — `amount` is signed (positive = driver → company, negative = company → driver). |
| `POST` | `/settlements/:id/submit` | `settlements.submit` | `DRAFT → SUBMITTED`. Locks every line item. |
| `POST` | `/settlements/:id/collect` | `settlements.collect` | `remittanceStatus: PENDING → COLLECTED`. Independent of `pay`. |
| `POST` | `/settlements/:id/pay` | `settlements.pay` | `payableStatus: PENDING → PAID`. Independent of `collect`. |
| `POST` | `/settlements/:id/void` | `settlements.void` | Requires `voidReason`. Works from any pre-completion status; rejected once `isCompleted`. |

Line-item permissions are folded into `settlements.update` rather than split out per line-item type — they're all just "editing a draft settlement," not independent capabilities.

## Business rules (why the code is shaped this way)

- **No edit-after-submit, anywhere.** Every line-item write method, and the header `PATCH`, checks the parent's `status` **twice**: once in the service (`assertEditable` → friendly `403`) and once again inside `SettlementsRepository`'s `assertDraft`, which runs *inside the same transaction* as the write. This is deliberate defense-in-depth — even a future service-layer bug can't write to a submitted settlement, because the repository refuses on its own.
- **Recompute, never trust a cache.** `grossEarnings`, `totalExpenses`, `totalPayables`, `totalRemittance`, `netBalance` are re-summed from the live line-item tables (via `Prisma.aggregate`) after *every* insert/update/delete, inside the same transaction as the write — see `SettlementsRepository.recompute`. `totalRemittance` is a **signed** sum; `netBalance = gross − expenses − payables − remittance` falls out of that directly (no `Math.abs`).
- **Overlap validation** (`assertNoOverlap` in the service): a driver can't have two non-`VOID` settlements whose `[periodStart, periodEnd]` ranges overlap. Checked on create and on any header update that changes `driverId`/period.
- **Category-type validation** (`assertCategoryType`): an earning/expense/payable's `categoryId` must resolve to a `Category` whose `type` matches the line-item table it's being inserted into (checked via the exported `CategoriesService`, not `CategoriesRepository` — cross-module calls always go through the other module's service, per `docs/03-System-Architecture.md` §3).
- **`isCompleted` is computed, not stored.** `remittanceStatus === 'COLLECTED' && payableStatus === 'PAID'`, calculated in the service (`withComputed`/`isCompleted` helpers) on every read. There's no `COMPLETED` value in `SettlementStatus`.
- **Void is terminal, and only reachable pre-completion.** `void()` rejects an already-`VOID` settlement and rejects a completed one (`isCompleted === true`) — per the spec, completion is the actual terminal state; void is the *correction* path for everything before that. There's no un-void and no un-complete. To correct a mistake, `POST /settlements` with `replacesSettlementId` set to the voided one's id — the service verifies that id actually has `status: VOID` before allowing it (self-relation on `DriverSettlement`, `@relation("SettlementReplacement")`) — there is no other correction mechanism.
- **Audit log is insert-only.** Every one of `submit`/`collect`/`pay`/`void` writes exactly one `AuditLog` row (`action`, `previousStatus`, `newStatus`, `actorId`) in the same transaction as the status change. No endpoint updates or deletes an `AuditLog` row — it isn't exposed anywhere outside `GET /settlements/:id`'s `auditLogs` array.

## Data model notes

- IDs are `cuid()`, not `uuid()`, and enum values are `SCREAMING_SNAKE_CASE` (`DRAFT`/`SUBMITTED`/`VOID`, etc.) — matching every other model in this schema, rather than the lowercase values a pasted spec originally used.
- `Category`/`CategoryType` were **not** redefined — this module adds relations onto the existing lookup table (`earningEntries`/`expenseEntries`/`payableEntries` back-relations) rather than creating a second, conflicting `Category` model.
- `driverId`/`vehicleId` are real foreign keys (`Driver.settlements[]`, `Vehicle.settlements[]`), not bare strings — referential integrity matters for a financial aggregate root.
- `createdBy`/`submittedBy`/`voidedBy`/`remittanceCollectedBy`/`payablePaidBy`/`AuditLog.actorId` are **not** foreign keys to `User` — they're plain `userId` strings. Wiring up five separate named relations back onto `User` for pure audit-trail fields would be pure clutter for what they're used for today.
- Money fields are `Decimal @db.Decimal(12, 2)`, not `Float` — floating point has no place in a ledger.

## Files

| File | Role |
|---|---|
| `settlements.controller.ts` | HTTP surface — 20 routes: settlement CRUD, 4×(create/update/delete) line items, 4 lifecycle actions |
| `settlements.service.ts` | All business rules: overlap/category/period validation, draft-lock pre-checks, lifecycle transitions, `isCompleted` computation |
| `settlements.repository.ts` | Prisma access; every mutating method runs inside `$transaction`; `assertDraft` (repo-layer lock) and `recompute` (totals) are private helpers called from every line-item method |
| `settlements.module.ts` | Imports `DriversModule`, `VehiclesModule`, `CategoriesModule` for cross-module validation calls |
| `dto/create-settlement.dto.ts`, `update-settlement.dto.ts`, `query-settlements.dto.ts`, `void-settlement.dto.ts` | Settlement-header request validation |
| `dto/create-earning.dto.ts`, `update-earning.dto.ts` (and the expense/payable/remittance equivalents) | Line-item request validation — `@IsPositive()` on earning/expense/payable `amount`, unsigned on remittance |

## Not built yet

- Pagination on `GET /settlements` — same call as Drivers/Vehicles/Categories, revisit if volume grows.
- A dedicated endpoint to fetch a settlement's replacement chain (`replacesSettlementId` → `replacedBy[]`) — the relation exists in the schema, nothing queries it yet.
- Any check that a settlement has line items before allowing `submit` — not in the spec, not enforced.
