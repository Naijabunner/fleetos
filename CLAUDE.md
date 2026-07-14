# FleetOS

Driver Settlement Platform for transport fleet operators.

## Stack

- **Monorepo** — pnpm workspaces
- **Frontend** — Next.js (App Router), TypeScript, Tailwind, Shadcn UI, TanStack Query, React Hook Form + Zod, Zustand
- **Backend** — NestJS, Prisma, PostgreSQL
- **Shared** — `packages/types`, `packages/configs`, `packages/ui`

## Repo layout

| Path | Role |
|------|------|
| `apps/frontend` | Next.js UI — feature modules under `src/modules/` |
| `apps/backend` | NestJS API — domain modules (controller → service → repository → Prisma) |
| `packages/types` | Shared TypeScript types |
| `packages/configs` | Shared ESLint / TS / Prettier |
| `packages/ui` | Shared UI (reserved) |
| `docs/` | PRD, architecture, design notes |

## Commands

```bash
pnpm install
pnpm dev           # frontend → http://localhost:3000
pnpm dev:backend   # NestJS API
pnpm lint
pnpm typecheck
pnpm format
```

Requires Node >= 22.14.0 and pnpm.

## Agent guidance

Read detailed rules before changing code:

- [Folder structure](.claude/rules/folder_structure.md) — where files belong (feature-based frontend, Nest modules)
- [Conventions](.claude/rules/conventions.md) — naming, style, when to extract reusable code

Also see `docs/03-System-Architecture.md` for layering and boundaries.
