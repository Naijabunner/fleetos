# FleetOS Backend

NestJS + Prisma, per docs/03-System-Architecture.md §3. Tooling and module shell scaffolded; business logic lands module by module starting with Phase 1 (Auth, Users, Roles & Permissions).

## Getting started

```bash
docker compose -f ../../docker-compose.dev.yml up -d postgres
pnpm --filter backend dev   # http://localhost:4000
```
