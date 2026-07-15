# FleetOS Monorepo

Driver Settlement Platform for transport fleet operators.

## Docs

- [Product Requirements](docs/01-PRD.md)
- [System Architecture](docs/03-System-Architecture.md)

## Structure

- `apps/frontend` — Next.js app (TypeScript, Tailwind, Shadcn UI, TanStack Query, RHF + Zod, Zustand)
- `apps/backend` — NestJS API (not yet scaffolded — Phase 1)
- `packages/types` — shared TypeScript types between frontend and backend
- `packages/configs` — shared ESLint / TypeScript / Prettier config
- `packages/ui` — shared UI components (reserved, currently unused)
- `docker/` — reverse proxy / db / deployment assets (not yet populated)

## Getting started

```bash
pnpm install
pnpm dev   # runs apps/frontend on http://localhost:3000
```

Requires Node >= 22.14.0 and pnpm (see `packageManager` in package.json).
