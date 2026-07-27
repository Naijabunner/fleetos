# Dashboard module

Read-only aggregation over settlement data for the landing screen: KPI totals, a trend chart, and a list of settlements needing attention. Like `reports`, this module never records or recomputes financial facts — every number here is read from (or summed from) fields the `settlements` module already maintains (`grossEarnings`/`totalExpenses`/`totalPayables`/`totalRemittance`). See `../settlements/settlements.doc.md` for how those are computed, and `../reports/reports.doc.md` for the sibling module this one reuses.

## Architecture

```
Query (DashboardRepository, raw Prisma)
  -> Transform (DashboardService, into typed KPI/trend/attention shapes)
  -> HTTP (DashboardController, one route per widget)
```

`DashboardModule` imports `ReportsModule` and injects `ReportsService` directly — the trend endpoint is a thin wrapper around `ReportsService.getTrend()`, not a re-implementation, per the FRD's requirement that the dashboard and the Trend report can never show different numbers.

## Endpoints

All require `dashboard.view`.

| Route | Query params | Returns |
|---|---|---|
| `GET /dashboard/summary` | `from`, `to` (ISO date) | KPI totals for the range — see `DashboardSummary` |
| `GET /dashboard/trend` | `from`, `to` | `TrendRow[]` — identical shape/values to `GET /reports/trend`'s rows, granularity auto-picked server-side |
| `GET /dashboard/attention` | none | `AttentionItem[]`, capped at 10 — always current, ignores the date range |

Unlike `reports`, these return JSON directly for in-page rendering — there's no `format`/file-export concern here.

## Judgment calls (FRD said one thing, existing conventions said another — confirmed with product before building)

- **Money KPIs (`totalEarnings`/`totalExpenses`/`totalPayables`/`totalRemittance`/`netRevenue`) only count `SUBMITTED` settlements**, not "everything except `VOID`" as the FRD's FR-2 literally says. This matches the existing `SUBMITTED`-only convention documented in `reports.doc.md` for Trend/Driver Statement/Expense Breakdown/Vehicle Performance (a `DRAFT`'s totals aren't final), and it's required for internal consistency: the trend chart on this same page is `SUBMITTED`-only (it's literally `ReportsService.getTrend()`), so the KPI cards would contradict their own chart otherwise.
- **`activeDrivers` and `settlementsThisPeriod` use a wider status scope than the money KPIs** — they're counts, not sums, so a `DRAFT` settlement still legitimately reflects driver activity. `activeDrivers` excludes only `VOID`; `settlementsThisPeriod` counts every status including `VOID`, per the FRD's explicit "regardless of status" on that one row (more specific than, and taken to override, the general FR-2 statement — otherwise the FRD contradicts itself).
- **`totalRemittance`'s sign**: summed signed (per `settlements.doc.md`: `netBalance = gross − expenses − payables − remittance`), then reported as `{ amount: absolute value, direction }`. A non-negative sum means `direction: 'to_company'` (drivers owe the company); negative means `'to_driver'`.
- **Trend granularity is server-computed, not client-supplied** — `daily` for ranges ≤31 days, `weekly` for ≤~6 months, `monthly` beyond that, per the FRD. This required adding `'daily'` as a new granularity option to the Reports module's `TrendQueryDto`/`ReportsService.getTrend()` (it previously only supported `weekly`/`monthly`) — see `reports.doc.md`.
- **`hasAnySettlements`** (on the summary response) is a separate, unfiltered `count()` — it's what distinguishes "nothing in this date range" (FR-4's per-widget zero-state) from "no settlements exist anywhere yet" (the FRD §8 full-page empty state), which the date-range-scoped fields alone can't tell apart.
- **Attention list is one row per settlement**, with a combined `'both'` pending type — deliberately different from `ReportsRepository.findPendingSettlements`, which the Outstanding Balances report splits into one row per pending leg. The FRD's own column spec for this list wants a single "Remittance / Payable / Both" value per row.

## Files

| File | Role |
|---|---|
| `dashboard.controller.ts` | HTTP surface — 3 routes, all gated by `dashboard.view` |
| `dashboard.service.ts` | Summary aggregation, trend granularity selection + delegation to `ReportsService`, attention list shaping |
| `dashboard.repository.ts` | Prisma access only — settlements-in-range, active driver lookup, attention items, total settlement count |
| `dto/dashboard-query.dto.ts` | `from`/`to` query DTO shared by the summary and trend routes |

## Not built yet

- Frontend widgets consuming these endpoints (being built alongside this module — see `apps/frontend/src/modules/dashboard/`).
- Role-based widget filtering for the (currently permissionless) Accountant role — deferred per the FRD, §5/§11.
- Caching of KPI aggregates — the FRD flags this as a fallback if live computation becomes a bottleneck (§9); not needed yet at current data volumes.
