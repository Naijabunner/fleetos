# 01 — Product Requirements Document (PRD)

**Version:** 1.0 (working draft)
**Last updated:** July 2026
**Status:** Draft — pending resolution of open questions in §9

---

## 1. Problem Statement

Transport operators currently lack a single place to reconcile what a driver earned, spent, owes, and is owed over a given period. Earnings, expenses, and remittances are tracked loosely or manually, making it hard to answer basic questions like "what's this driver's net balance this week" or "which vehicle is actually profitable" without manual reconciliation.

**Product vision:** give fleet operators one dashboard to monitor drivers, vehicles, and — at the center of it — the financial reconciliation of a driver's activity over a period, called a **Driver Settlement**.

---

## 2. Target Users

| Role | Primary need |
|---|---|
| Fleet Owner | High-level visibility into revenue, driver performance, outstanding balances |
| Transport Manager | Day-to-day settlement creation and review |
| Accountant *(future)* | Financial reporting, exports, payables/remittance reconciliation |
| Driver *(future, optional)* | Self-service view of their own settlement history |

MVP is built for **Fleet Owner** and **Transport Manager** roles. Accountant and Driver self-service are explicitly future phases (see §8).

---

## 3. Core Concept

A user does not record earnings or expenses independently. Every financial fact is entered **inside a Driver Settlement**, which represents the reconciliation for one driver over one selected period (typically a week, but any custom date range).

This is the single most important product decision: it trades a small amount of flexibility (can't log a random expense without a settlement context) for a guarantee that every dollar in the system is always attributable to a specific driver and period — which is what makes the analytics and reporting layer possible without extra reconciliation work.

A settlement consolidates:
- **Earnings** — what the driver brought in
- **Expenses** — costs incurred (fuel, maintenance, etc.)
- **Payables** — amounts owed to the driver or third parties
- **Remittances** — amounts the driver hands over to the company (or vice versa — see open question in §9)

---

## 4. Goals

1. Replace manual/ad-hoc driver reconciliation with a structured, auditable settlement record.
2. Give operators real-time visibility into net revenue, outstanding balances, and driver/vehicle performance.
3. Build a data model clean enough to support reporting and future features (payroll integration, multi-company support) without redesign.
4. Keep the day-to-day user experience centered on one workflow — create and manage settlements — rather than exposing raw ledger tables.

## 4.1 Non-Goals (MVP)

- Per-trip tracking or dispatch (settlements are period-level, not trip-level).
- Payroll processing or tax withholding.
- Multi-company/multi-tenant support (kept in mind architecturally, not built now).
- Driver self-service mobile app.
- Automated bank/payment gateway integration for remittances.

---

## 5. Key Features (MVP Scope)

### 5.1 Authentication & Access
- Login, JWT-based sessions
- Roles: Super Admin, Fleet Manager, Accountant, Driver (roles defined now; Accountant/Driver access deferred)
- Permission-based route/action guards (not just role-based)

### 5.2 Master Data
- Driver management (CRUD)
- Vehicle management (CRUD)
- Configurable categories for earnings, expenses, and payables (admin-managed, not hardcoded)

### 5.3 Driver Settlements (core feature)
- Create a settlement: select driver, vehicle, period (start/end date)
- Add earnings, expenses, payables, and remittance line items within the settlement
- Automatic financial summary calculation (gross earnings − expenses − payables − remittance = net balance)
- Settlement lifecycle actions: **submit → collect / pay (independently) → completed**, or **void** at any pre-completion stage
- Line items are editable only in `draft` status; submission locks them
- Overlap prevention: a driver cannot have two active settlements covering the same dates

### 5.4 Dashboard
- Total earnings / expenses / payables / remittances
- Net revenue
- Active drivers, settlements created this week

### 5.5 Reports
- CSV / Excel export of settlement data
- Filterable by driver, vehicle, date range, status

### 5.6 Audit Logs
- Every settlement status transition (submit, collect, pay, void) recorded with actor and timestamp
- Append-only, never edited or deleted

---

## 6. User Flow (Primary)

```
Log in
   │
   ▼
Create Settlement
   │
   ▼
Select Driver → Select Vehicle → Choose Date Range
   │
   ▼
Add Earnings → Add Expenses → Add Payables → Record Remittance
   │
   ▼
Review Summary (auto-calculated)
   │
   ▼
Submit
   │
   ▼
Mark Collected / Mark Paid (independently, as they occur)
   │
   ▼
Settlement reaches Completed once both legs are done
```

If a mistake is found after submission, the settlement is **voided** (with a required reason) and a corrected settlement is created — there is no in-place editing after submission.

---

## 7. Success Metrics

- Time to create and submit a settlement (target: under a few minutes per settlement for a trained user)
- Reduction in reconciliation discrepancies vs. prior manual process
- % of settlements requiring a void/correction (a proxy for data-entry quality — track but expect nonzero)
- Dashboard adoption: % of operators checking the dashboard weekly vs. only exporting reports

---

## 8. Phased Roadmap

| Phase | Scope |
|---|---|
| Phase 1 — Foundation | Auth, Users, Roles & Permissions, Dashboard shell |
| Phase 2 — Master Data | Drivers, Vehicles, Categories |
| Phase 3 — Core Business | Driver Settlements (full lifecycle), automatic calculations |
| Phase 4 — Insights | Dashboard KPIs, Reports, CSV/Excel export |
| Phase 5 — Production Readiness | Audit Logs, Notifications, Backups, Dockerized deployment, CI/CD |

Post-MVP candidates (not scheduled): Accountant role activation, Driver self-service view, payroll integration, multi-company support, automated remittance collection via payment gateway.

---

## 9. Open Questions

These need answers before Phase 3 implementation locks the schema:

1. **Remittance direction** — is a remittance money the driver hands to the company, or a payout the company sends the driver? This determines the sign of the Net Balance formula and needs to be unambiguous in the UI copy as well as the schema.
2. **Voiding a completed settlement** — does this need a formal reversing/adjustment record for accounting purposes (since real money has already moved), distinct from voiding a draft or not-yet-settled record?
3. **Partial settlements** — can a settlement be "Completed" with only one of remittance/payable satisfied (e.g. a period with no payables at all), or must both legs always apply?

---

## 10. Assumptions & Constraints

- Single company/tenant for MVP; architecture should not preclude multi-tenant later.
- Settlement periods are manually chosen per settlement, not auto-generated on a fixed weekly schedule (though weekly is the expected common case).
- No real-time payment gateway integration in MVP — remittance/payable status is manually marked by an operator.
- Deployment target is a single VPS (Docker + Nginx), not a managed cloud platform, for MVP cost reasons.
