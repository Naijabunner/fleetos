# Folder structure

FleetOS uses a **feature-based (module) layout** on the frontend and a **domain-module layout** on the backend. Put new code in the matching feature module first; only promote to shared locations when reuse is clear (see [conventions.md](./conventions.md)).

---

## Monorepo

```
fleetos/
├── apps/
│   ├── frontend/          # Next.js App Router
│   └── backend/           # NestJS + Prisma
├── packages/
│   ├── types/             # Shared TS types (FE + BE)
│   ├── configs/           # ESLint / TS / Prettier
│   └── ui/                # Shared UI package (reserved)
├── docs/
├── docker/
└── CLAUDE.md
```

---

## Frontend (`apps/frontend`) — feature-based

```
apps/frontend/src/
├── app/                   # Next.js routes, layouts, providers only
├── modules/               # ★ Feature modules (default home for new UI code)
│   └── <feature>/
│       ├── components/    # Feature-specific UI
│       ├── hooks/         # Feature-specific hooks
│       ├── pages/         # Page-level compositions used by routes
│       ├── schemas/       # Zod schemas for this feature
│       ├── services/      # API clients / data access for this feature
│       ├── types/         # Feature-local types
│       └── constants/     # Feature-local constants (create when needed)
├── components/
│   └── ui/                # Shadcn / design-system primitives
├── hooks/                 # App-wide hooks (used by 2+ features)
├── lib/                   # Low-level helpers (e.g. `cn`)
├── services/              # Cross-feature API/client setup
├── store/                 # Global client state (Zustand)
├── types/                 # Cross-feature app types
└── utils/                 # Cross-feature pure utilities
```

### Current feature modules

`dashboard`, `drivers`, `vehicles`, `settlements`, `earnings`, `expenses`, `payables`, `remittances`, `reports`

### Placement rules

| Kind of code | Put it here |
|--------------|-------------|
| Route / layout / metadata | `src/app/...` |
| Feature page, form, table, dialog | `src/modules/<feature>/...` |
| Shadcn / primitive UI | `src/components/ui/` |
| Shared composed UI (2+ features) | `src/components/` (not under `ui/`) |
| Hook used by one feature | `src/modules/<feature>/hooks/` |
| Hook used by 2+ features | `src/hooks/` |
| Feature Zod schemas | `src/modules/<feature>/schemas/` |
| Shared domain types (FE + BE) | `packages/types` |
| Feature-only types | `src/modules/<feature>/types/` |

### Do / don't

- **Do** keep `app/` thin: routes wire to module pages/components; avoid large business UI in route files.
- **Do** colocate feature code under one `modules/<feature>/` tree.
- **Don't** import from another feature’s internals when a shared abstraction belongs in `components/`, `hooks/`, `utils/`, or `packages/types`.
- **Don't** dump feature UI into top-level `components/` by default.

---

## Backend (`apps/backend`) — domain modules

```
apps/backend/src/
├── main.ts
├── app.module.ts
├── prisma/                # PrismaModule / PrismaService
├── generated/prisma/      # Generated client (do not edit)
└── <domain>/              # e.g. drivers, settlements, auth
    ├── <domain>.module.ts
    ├── <domain>.controller.ts
    ├── <domain>.service.ts
    ├── <domain>.repository.ts
    └── <domain>.doc.md    # Feature doc — every endpoint/guard/decorator the module adds
```

### Module docs (`<domain>.doc.md`)

Every backend domain module carries a `<domain>.doc.md` alongside its module file, documenting the features it owns: endpoints (method, path, guard, what it does), non-obvious mechanics (session handling, state machines, permission checks), and a table of files with their role. Update it in the same change that adds or changes a feature — it should never drift behind the code. See `apps/backend/src/auth/auth.doc.md` for the reference shape.

### Layering (required)

```
Controller → Service → Repository → Prisma
```

- Controllers: HTTP only (parse, validate, respond).
- Services: business rules and orchestration.
- Repositories: Prisma / data access only.
- Cross-module calls go through the other module’s **exported service**, never its repository.

### Prisma

- Schema and migrations live under `apps/backend/prisma/`.
- Generated client is under `src/generated/prisma/` — treat as read-only.

---

## Adding a new frontend feature

1. Create `src/modules/<feature>/` with `components/`, `hooks/`, `pages/`, `schemas/`, `services/`, `types/` (and `constants/` if needed).
2. Export via each folder’s `index.ts` as the module grows.
3. Add route(s) under `src/app/` that render the module’s page/components.
4. Mirror the domain on the backend only if the API surface is new (`apps/backend/src/<domain>/`).
