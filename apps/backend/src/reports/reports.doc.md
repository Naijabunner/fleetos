# Reports module

Read-only views over settlement data, exportable as CSV, XLSX, and PDF. This module never records or recomputes financial facts — every number here is read from (or aggregated from) fields the `settlements` module already maintains (`grossEarnings`/`totalExpenses`/`totalPayables`/`totalRemittance`/`netBalance`). See `../settlements/settlements.doc.md` for how those are computed.

## Architecture

```
Query (ReportsRepository, raw Prisma)
  -> Transform (ReportsService, into typed rows — the only layer that knows
     how to query/shape each report)
  -> Render (ReportExportService, format-agnostic: csv | xlsx | pdf)
```

- **`ReportsService`** — one method per report. Takes a typed filter DTO, returns a typed row array. All business-rule judgment calls (which statuses count, how legs are split, how the running balance accumulates) live here — see "Judgment calls" below.
- **`ReportExportService`** — knows nothing about any specific report. Takes `{ rows, columns, title, filtersSummary, chart? }` and a format flag, returns `{ buffer, mimeType, fileExtension }`. `csv`/`xlsx` both go through the same `exceljs` workbook-building code (`toSpreadsheet`); `pdf` renders a shared HTML template via Puppeteer (`toPdf`/`renderHtml`). Adding an 8th report never touches this file.
- **`ReportsController`** — one route per report. `format` is a query param, not a separate endpoint — every handler ends in the same private `send()` helper that calls `ReportExportService.export()` and sets `Content-Type`/`Content-Disposition`.
- **`report-columns.ts`** — the column definitions (header labels, alignment, per-cell formatting) for all 7 reports, colocated outside `ReportsService` since they're a presentation concern, not a query/shape concern.
- **`trend-chart.ts`** — the one report-specific exception to "format-agnostic": builds the Trend report's bar/line chart as a plain Chart.js config object (`buildTrendChartConfig`), passed to the controller only when `format=pdf`. `csv`/`xlsx` for Trend stay plain rows.

### Chart rendering: no native dependency

The original approach used `chartjs-node-canvas`, which depends on `canvas` — a native addon requiring Cairo/Pango via `pkg-config` to compile. That's an extra system-level install burden on every machine that runs this backend, and it once broke app boot entirely here (`canvas` failing to load crashed the whole Nest app at startup, not just the Trend route, since the old code instantiated `ChartJSNodeCanvas` at module load time).

Instead, `ReportExportService.toPdf()` already launches a full headless Chromium via Puppeteer for every PDF export. Rather than pre-rendering a chart image in Node and embedding it as a `<img>`, the chart is now drawn **client-side**, inside that same browser page: `renderChart()` injects Chart.js's browser UMD bundle via `page.addScriptTag()`, then calls `page.evaluate()` to construct `new Chart(canvas, config)` against a `<canvas id="report-chart">` placeholder already in the HTML. `animation: false` is forced onto the chart's options so it's fully drawn by the time `evaluate()` resolves, before the page is snapshotted to PDF.

One wrinkle: `chart.js`'s `package.json` restricts its `"exports"` map to `.`, `./auto`, and `./helpers` — `require.resolve('chart.js/dist/chart.umd.min.js')` is blocked by Node even though the file exists. The bundle path is resolved by taking the package root from the (exported) main entry and joining the `dist/chart.umd.min.js` filename directly — that's a plain filesystem path, not a module resolution, so the exports restriction doesn't apply.

Net effect: zero native dependencies for chart rendering. `chart.js` (already a dependency) supplies the UMD bundle; `puppeteer` (already required for every PDF export) supplies the renderer.

## Endpoints

All require `reports.view`. `void-audit` additionally requires `reports.audit.view` (see Permissions below) — enforced via `@RequirePermissions(PERMISSIONS.REPORTS_VIEW, PERMISSIONS.REPORTS_AUDIT_VIEW)` on that one route, both permissions checked by `PermissionsGuard`.

| Report | Path | Required filters | Key columns |
|---|---|---|---|
| Settlement Summary | `GET /reports/settlement-summary` | `from`, `to` | driver, vehicle, period, gross/expenses/payables/remittance/net, status |
| Driver Statement | `GET /reports/driver-statement` | `driverId`, `from`, `to` | period, gross/expenses/payables/remittance/net, **cumulative balance** |
| Outstanding Balances | `GET /reports/outstanding-balances` | none | driver, period, pending type, amount pending, days pending |
| Expense Breakdown | `GET /reports/expense-breakdown` | `from`, `to` | category, total amount, % of total, entry count |
| Vehicle Performance | `GET /reports/vehicle-performance` | `from`, `to` | vehicle, earnings, expenses, net contribution, settlements, distinct drivers |
| Trend | `GET /reports/trend` | `granularity` (`daily`\|`weekly`\|`monthly`), `from`, `to` | period bucket, gross earnings, expenses, net revenue |
| Void/Audit | `GET /reports/void-audit` | `from`, `to` | settlement id, driver, void reason, voided by, voided at, replacement id |

Every route also takes `?format=csv\|xlsx\|pdf`.

## Judgment calls (spec didn't fully pin these down — confirmed with product before building)

- **Status scope**: Driver Statement, Expense Breakdown, Vehicle Performance, and Trend only include `SUBMITTED` settlements — a `DRAFT`'s totals can still change, and a `VOID` settlement was corrected/reversed, so counting either would misstate "what actually happened financially." Settlement Summary keeps its explicit `status`/`remittanceStatus`/`payableStatus` filters and shows every status by default (it's the general browse/audit view, not a financial-analysis report). Outstanding Balances and Void/Audit already had explicit status requirements in the spec (`SUBMITTED` and `VOID` respectively).
- **`reports.audit.view` is `SUPER_ADMIN`-only** — not granted to `FLEET_MANAGER`, even though Fleet Manager has every other `reports.*`/`settlements.*` permission. Compliance oversight of corrections is more sensitive than day-to-day reporting, same reasoning as why `users.*` stayed `SUPER_ADMIN`-only.
- **Overdue threshold is hard-coded at 7 days** (`OVERDUE_THRESHOLD_DAYS` in `reports.service.ts`), matching the spec's own example. Not an env var — nobody's asked to tune it yet.
- **Void/Audit's `actor` filter and "voided by" column** match/resolve against `voidedBy` (a `User.id`), read directly off `DriverSettlement` (it's already denormalized there) — no `AuditLog` join needed for the core columns. `voidedByEmail` is resolved via `UsersService.findAll()` (cross-module, via the exported service, not `UsersRepository` directly) rather than showing a raw user id.
- **`filtersSummary` shows raw filter values (including ids), not resolved names.** Building a "Kimmy Lee · Jul 1–7" style summary would mean every report resolving driver/vehicle names just for display text — for now the controller just echoes back what was filtered on (`"Driver ID: cmr... · Period: 2026-07-01 to 2026-07-31"`). Fine to upgrade later if the exported files need to read more human-friendly.

## Files

| File | Role |
|---|---|
| `reports.controller.ts` | HTTP surface — 7 routes, `format` query param, permission guards, assembles `{rows, columns, title, filtersSummary}` per report and hands off to `ReportExportService` |
| `reports.service.ts` | Query + transform for all 7 reports; row-type interfaces; the running-balance and one-row-per-leg logic |
| `reports.repository.ts` | Prisma access only — one method (or two, for Expense Breakdown's groupBy + category lookup) per report |
| `report-export.service.ts` | Format-agnostic csv/xlsx/pdf rendering |
| `report-export.types.ts` | `ReportFormat`, `ReportColumn<T>`, `ReportExportInput<T>`, `ReportExportResult` |
| `report-columns.ts` | Column definitions (header, alignment, formatting) for all 7 reports |
| `trend-chart.ts` | Builds the Trend PDF's Chart.js config object (no rendering — see "Chart rendering" above) |
| `dto/*-query.dto.ts` | One query-param DTO per report |
| `reports.service.spec.ts` | Unit tests per report — Driver Statement's running balance and Outstanding Balances' one-row-per-leg rule get the most scrutiny |

## Not built yet

- Frontend report UI — not built per the "confirm the backend first" instruction this module was built against.
- Pagination on any report — same call as every other list endpoint in this app; revisit if row counts grow large.
- `filtersSummary` resolving ids to names (see judgment calls above).
