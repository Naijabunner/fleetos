# Conventions

Naming, style, and reusability rules for FleetOS. Prefer collocating with a feature until reuse is proven — see [folder_structure.md](./folder_structure.md) for where files live.

---

## Naming

### Files & folders

| Kind | Convention | Examples |
|------|------------|----------|
| React components | `kebab-case.tsx` | `driver-form.tsx`, `settlement-status-badge.tsx` |
| Hooks | `use-*.ts` | `use-drivers.ts`, `use-mobile.ts` |
| Utilities / libs | `kebab-case.ts` | `format-currency.ts` |
| Constants | `kebab-case.ts` or `*.constants.ts` | `settlement-status.ts`, `drivers.constants.ts` |
| Zod schemas | `kebab-case.ts` or feature `schemas/` | `create-driver.schema.ts` |
| Nest module files | `<domain>.<layer>.ts` | `drivers.service.ts`, `drivers.repository.ts` |
| Folders | `kebab-case` | `modules/payables/` |

### Symbols

| Kind | Convention | Examples |
|------|------------|----------|
| Components | `PascalCase` | `DriverForm`, `SettlementStatusBadge` |
| Hooks | `camelCase`, `use` prefix | `useDrivers`, `useIsMobile` |
| Functions / vars | `camelCase` | `formatCurrency`, `isPaid` |
| Types / interfaces | `PascalCase` | `Driver`, `CreateSettlementDto` |
| Enums / const maps | `PascalCase` type, `SCREAMING_SNAKE` or `as const` values | `SettlementStatus`, `SETTLEMENT_STATUS` |
| Boolean vars | `is` / `has` / `can` / `should` prefix | `isLoading`, `hasOverlap` |
| Event handlers | `handle` / `on` prefix | `handleSubmit`, `onStatusChange` |

### Prefer

- Descriptive names over abbreviations (`settlementPeriod` not `sp`).
- Match backend domain names (`drivers`, `settlements`, `remittances`) across FE modules and API paths.

---

## Style

- **TypeScript** — strict typing; avoid `any`. Prefer explicit return types on exported functions.
- **Formatting** — Prettier via `packages/configs` (run `pnpm format`). Do not fight the formatter.
- **React** — functional components only; colocate feature UI under `modules/<feature>/`.
- **Forms** — React Hook Form + Zod; schemas live in the feature’s `schemas/`.
- **Data fetching** — TanStack Query in feature hooks; API calls in feature `services/`.
- **UI** — use Shadcn primitives from `components/ui/`; compose feature UI on top, don’t fork primitives lightly.
- **Backend** — keep business logic out of controllers and Prisma out of services (use repositories).
- **Comments** — only for non-obvious intent; no narrating what the next line does.
- **Exports** — prefer named exports; use folder `index.ts` barrels for modules as they grow.

---

## Constants

Magic strings/numbers that encode domain meaning or are reused must not stay inlined.

| Value type | Move to |
|------------|---------|
| Feature-only status, labels, limits, copy keys | `modules/<feature>/constants/` |
| App-wide (routes, query keys shared, UI breakpoints used broadly) | `src/` shared constants or existing shared module |
| Shared FE + BE domain enums / values | `packages/types` |

```ts
// ❌ BAD — magic string scattered in UI
if (settlement.status === "collected") { ... }

// ✅ GOOD — named constant / const object
import { SETTLEMENT_STATUS } from "../constants/settlement-status";
if (settlement.status === SETTLEMENT_STATUS.COLLECTED) { ... }
```

Inline literals are fine when they are truly one-off (e.g. a single `gap-2` class, a throwaway test id) and carry no domain meaning.

---

## When is something reusable?

Extract only when the reuse bar is met. Premature shared folders create coupling.

### Extract (promote to shared) when

1. **Used in 2+ features** (or clearly about to be), **and**
2. The abstraction is stable (same inputs/outputs, not two copy-pastes that will diverge), **and**
3. Moving it improves clarity (name + location make the shared intent obvious).

| Artifact | Keep in feature until… | Then move to… |
|----------|------------------------|---------------|
| Component | Only one module uses it | `src/components/` (composed) or keep in module if still domain-heavy |
| Hook | Only one module uses it | `src/hooks/` |
| Utility function | Only one module uses it | `src/utils/` or `src/lib/` |
| Constant / enum | Only one module uses it | feature `constants/` → shared / `packages/types` if cross-app |
| Type | Only one side or feature | `packages/types` when FE and BE both need it |
| Schema | Feature forms/API only | Shared package only if BE validates the same shape |

### Do not extract when

- It’s used once (or “might be useful later”).
- Two call sites look similar but model different domain rules (share small helpers, not the whole component).
- The only shared piece is a Shadcn primitive — compose from `components/ui/` instead of wrapping prematurely.
- You’d need many feature-specific props/flags to make one “generic” component (`isDriversMode`, `variant="settlements"`). Prefer two feature components or a thin shared presentational piece.

### Rule of thumb

> **Colocate first. Share on the second real consumer.**  
> Constants get their own file as soon as the value has domain meaning or appears more than once in a feature.

### Promotion checklist

Before promoting to shared:

1. Grep for a second real consumer (not a speculative one).
2. Confirm the API doesn’t leak a single feature’s domain names into a “generic” module incorrectly — either keep feature naming or truly generalize.
3. Place it per [folder_structure.md](./folder_structure.md); update imports; avoid circular module imports.
4. If FE + BE both own the value, put it in `packages/types` instead of duplicating.
